(function(root){
  const source='https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/export';
  const resolutions={standard:{size:1440,cap:4},detail:{size:2560,cap:8}};
  const limit=6;
  const hydroSource='https://hydro.nationalmap.gov/arcgis/rest/services/3DHP_all/MapServer/50/query';
  const hydroLimit=512*1024;
  const hydroCredit='USGS 3DHP (downloaded)';
  const boundaryTypes={sgl:'State Game Lands',forest:'State Forest'};
  const boundaryLimit=2*1024*1024;
  const accessTypes={
    parking:{label:'PGC parking',color:'#91e67b'},
    gates:{label:'PGC gates',color:'#ffa882'},
    gameTrails:{label:'PGC trails',color:'#efbc83',line:true},
    forestTrails:{label:'DCNR hiking trails',color:'#a5dc9f',line:true},
  };
  const accessLimit=256*1024;
  const accessCredit='Pennsylvania Game Commission via PASDA (downloaded)';
  const trailCredit='Pennsylvania DCNR (downloaded)';
  const roadCredit='PennDOT, PGC, DCNR, USFS (downloaded roads)';
  function validBounds(bounds){
    return Array.isArray(bounds)&&bounds.length===4&&bounds.every(Number.isFinite)&&
      bounds[0]<bounds[2]&&bounds[1]<bounds[3];
  }

  function coveringSnapshots(snapshots,requested){
    if(!validBounds(requested))return [];
    const [west,south,east,north]=requested;
    const intersecting=snapshots.filter(({bounds:b})=>validBounds(b)&&
      b[0]<east&&b[2]>west&&b[1]<north&&b[3]>south);
    const edges=[west,...new Set(intersecting.flatMap(({bounds:b})=>
      [b[0],b[2]].filter(x=>x>west&&x<east))),east].sort((a,b)=>a-b);
    // Between successive vertical edges the set of covering rectangles is constant.
    for(let i=1;i<edges.length;i++){
      const intervals=intersecting.map(({bounds})=>bounds)
        .filter(b=>b[0]<=edges[i-1]&&b[2]>=edges[i]).sort((a,b)=>a[1]-b[1]);
      let covered=south;
      for(const b of intervals){
        if(b[1]>covered)break;
        covered=Math.max(covered,b[3]);
        if(covered>=north)break;
      }
      if(covered<north)return [];
    }
    return intersecting;
  }

  function newestSnapshots(maps,read,field){
    return maps.flatMap(area=>{
      const snapshot=read(area);
      return snapshot&&Array.isArray(snapshot[field])?[{snapshot,created:area.created||0}]:[];
    }).sort((a,b)=>String(b.snapshot.downloadedAt||'').localeCompare(String(a.snapshot.downloadedAt||''))||
      (b.snapshot.capturedAt||b.created)-(a.snapshot.capturedAt||a.created)).map(entry=>entry.snapshot);
  }

  async function boundedJson(response,limit){
    if(!response.ok||!response.body)throw Error('Map data unavailable');
    const reader=response.body.getReader(),chunks=[];
    let bytes=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      bytes+=value.byteLength;
      if(bytes>limit){
        await reader.cancel();
        throw Object.assign(Error('Map data exceeds the area size limit.'),{code:'INCOMPLETE_COVERAGE'});
      }
      chunks.push(value);
    }
    return JSON.parse(await new Blob(chunks).text());
  }

  function openDatabase(scope){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open('keystone-field-preview-maps:'+scope.pathname,1);
      request.onupgradeneeded=()=>request.result.createObjectStore('maps',{keyPath:'id'});
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
  }

  function store(db,mode,operation){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('maps',mode);
      const request=operation(tx.objectStore('maps'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=()=>reject(tx.error||new Error('Storage transaction aborted'));
    });
  }

  function sameDownload(left,right){
    return (left.pixels||1440)===right.pixels&&[...left.min,...left.max]
      .every((value,i)=>Math.abs(value-(i<2?right.min[i]:right.max[i-2]))<2);
  }

  function saveArea(db,area){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('maps','readwrite'), maps=tx.objectStore('maps');
      let full=false, duplicate=false;
      const saved=maps.getAll();
      saved.onsuccess=()=>{
        const previous=saved.result.find(item=>sameDownload(item,area));
        duplicate=Boolean(previous);
        if(previous){
          const updates={};
          if(area.elevation&&!previous.elevation)updates.elevation=area.elevation;
          if(area.hydrography&&!previous.hydrography)updates.hydrography=area.hydrography;
          const boundaries={...previous.boundaries};
          for(const [key,snapshot] of Object.entries(area.boundaries||{})){
            if(!boundaries[key])boundaries[key]=snapshot;
          }
          if(Object.keys(boundaries).length>Object.keys(previous.boundaries||{}).length)updates.boundaries=boundaries;
          const access={...previous.access};
          for(const [key,snapshot] of Object.entries(area.access||{})){
            if(!access[key])access[key]=snapshot;
          }
          if(Object.keys(access).length>Object.keys(previous.access||{}).length)updates.access=access;
          if(Object.keys(updates).length){
            maps.put({...previous,...updates});
            duplicate=false;
          }
          return;
        }
        full=saved.result.length>=limit;
        if(full)tx.abort();
        else maps.add(area);
      };
      tx.oncomplete=()=>resolve(!duplicate);
      tx.onabort=()=>reject(full?new Error('Delete an area before saving another (six-area limit).'):tx.error);
    });
  }

  function elevationCoverage(areas,request){
    const {spacing,n,bbox:requested}=request;
    const tiles=areas.filter(tile=>tile?.spacing===spacing&&tile.samples?.length===tile.n*tile.n);
    const span=n*spacing;
    for(const anchor of tiles){
      const west=anchor.bbox[0]+Math.round((requested[0]-anchor.bbox[0])/spacing)*spacing;
      const north=anchor.bbox[3]-Math.round((anchor.bbox[3]-requested[3])/spacing)*spacing;
      const pieces=tiles.flatMap(tile=>{
        const eastOffset=tile.bbox[0]-west,southOffset=north-tile.bbox[3];
        const x=Math.round(eastOffset/spacing),y=Math.round(southOffset/spacing);
        if(Math.abs(eastOffset-x*spacing)>.01||Math.abs(southOffset-y*spacing)>.01)return [];
        if(x>=n||y>=n||x+tile.n<=0||y+tile.n<=0)return [];
        return [{...tile,x,y}];
      });
      const single=pieces.find(part=>part.x<=0&&part.y<=0&&part.x+part.n>=n&&part.y+part.n>=n);
      const using=single?[single]:pieces;
      const used=new Set(),grid=[];
      for(let row=0;row<n;row++){
        const line=[];
        for(let column=0;column<n;){
          const part=using.find(piece=>column>=piece.x&&column<piece.x+piece.n&&row>=piece.y&&row<piece.y+piece.n);
          if(!part)break;
          const offset=(row-part.y)*part.n+column-part.x;
          const width=Math.min(n,part.x+part.n)-column;
          line.push(...part.samples.subarray(offset,offset+width));
          used.add(part);
          column+=width;
        }
        if(line.length!==n||line.some(value=>!Number.isFinite(value)))break;
        grid.push(line);
      }
      if(grid.length===n)return {...request,bbox:[west,north-span,west+span,north],grid,offline:true,coverageAreas:used.size};
    }
    return null;
  }

  async function imageDownload(url,{size,cap},signal,onProgress){
    const blob=await keystoneLayerRequests.withDeadline(async deadline=>{
      const response=await fetch(url,{signal:deadline});
      if(!response.ok||!/^image\/jpeg\b/i.test(response.headers.get('content-type')||'')||!response.body)
        throw new Error('USGS map export unavailable');
      const reader=response.body.getReader(), chunks=[];
      const total=Number(response.headers.get('content-length'));
      let bytes=0;
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        bytes+=value.length;
        if(bytes>cap*1024*1024){
          await reader.cancel();
          throw new Error('Map image exceeds '+cap+' MiB');
        }
        chunks.push(value);
        onProgress(bytes,total);
      }
      return new Blob(chunks,{type:'image/jpeg'});
    },signal,45000);
    const image=await createImageBitmap(blob);
    const valid=image.width===size&&image.height===size;
    image.close();
    if(!valid)throw new Error('USGS returned an unexpected map size');
    return blob;
  }

  function clipLines(L,bounds,features){
    const clip=L.bounds([bounds.getWest(),bounds.getSouth()],[bounds.getEast(),bounds.getNorth()]);
    const lines=[];
    for(const {geometry:g} of features){
      if(!['LineString','MultiLineString'].includes(g?.type))throw Error('Invalid downloaded line geometry');
      for(const line of g.type==='LineString'?[g.coordinates]:g.coordinates){
        let current=null;
        const points=line.map(([lon,lat])=>{
          if(!Number.isFinite(lon)||!Number.isFinite(lat))throw Error('Invalid downloaded line coordinate');
          return L.point(lon,lat);
        });
        for(let i=1;i<points.length;i++){
          const segment=L.LineUtil.clipSegment(points[i-1],points[i],clip);
          if(!segment){current=null;continue}
          const [start,end]=segment;
          if(!current||!clip.contains(points[i-1])){
            current=[[start.y,start.x]];
            lines.push(current);
          }
          current.push([end.y,end.x]);
        }
      }
    }
    return lines;
  }

  async function hydroDownload(L,bounds,signal){
    const query=new URLSearchParams({
      f:'geojson',geometry:[bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth()].join(','),
      geometryType:'esriGeometryEnvelope',spatialRel:'esriSpatialRelIntersects',
      inSR:'4326',outSR:'4326',where:'1=1',returnGeometry:'true',outFields:'OBJECTID',
    });
    const data=await keystoneLayerRequests.withDeadline(async deadline=>{
      const response=await fetch(hydroSource+'?'+query,{signal:deadline});
      return boundedJson(response,hydroLimit);
    },signal,12000);
    if(data.type!=='FeatureCollection'||!Array.isArray(data.features)||
       data.exceededTransferLimit||data.properties?.exceededTransferLimit)throw Error('Incomplete USGS hydrography');
    const lines=clipLines(L,bounds,data.features);
    const storedBytes=new Blob([JSON.stringify(lines)]).size;
    if(storedBytes>hydroLimit)throw Error('USGS hydrography exceeds the area storage limit.');
    return {lines,bytes:storedBytes,downloadedAt:new Date().toISOString().slice(0,10)};
  }

  function initialize({map,L,gps,refreshLayerControls,navigate,captureElevation,captureBoundaries,captureAccess,roadSources,captureRoads}){
    if(!document.documentElement.hasAttribute('data-isolated-preview')||
      !navigator.serviceWorker||!root.indexedDB||!root.isSecureContext)return;
    const scope=new URL('./',location.href);
    const roads=new Map(roadSources.map(source=>[source[3],source]));
    const componentTypes={...accessTypes,...Object.fromEntries(roadSources.map(([, ,label,key])=>
      [key,{label,color:'#f4dc9a',line:true}]))};
    const get=id=>document.getElementById(id);
    const elevationLabel=document.documentElement.hasAttribute('data-scout-retired')?'elevation':'scouting elevation';
    const launcher=get('offlineOpen'), panel=get('offlineMaps'), status=get('offlineStatus');
    const list=get('offlineList'), radius=get('offlineRadius'), quality=get('offlineQuality'), save=get('offlineDownload');
    const lastAreaKey='keystone-field-preview-last-offline:'+scope.pathname;
    const remember=id=>{try{if(id)localStorage.setItem(lastAreaKey,id);else localStorage.removeItem(lastAreaKey)}catch{}};
    const lastArea=()=>{try{return localStorage.getItem(lastAreaKey)}catch{return null}};
    const estimate=get('offlineEstimate'),includeElevation=get('offlineElevation'),includeHydro=get('offlineHydrography');
    const includeBoundaries=get('offlineBoundaries'),includeAccess=get('offlineAccess'),includeTrails=get('offlineTrails');
    const includeRoads=get('offlineRoads');
    const updateEstimate=()=>{
      const {size,cap}=resolutions[quality.value];
      estimate.textContent=size+' × '+size+' pixels. Allow up to '+cap+' MiB for the map, up to 512 KiB for optional hydrography, up to 4 MiB for optional boundaries, up to 512 KiB each for optional parking and gates and for trails, up to 1.25 MiB for roads, and about 8 MiB for the app and guides.';
      includeElevation.disabled=radius.value!=='1';
      if(includeElevation.disabled)includeElevation.checked=false;
    };
    quality.onchange=radius.onchange=updateEstimate;
    updateEstimate();
    const cancel=get('offlineCancel'), coverage=get('offlineCoverage'), reset=get('offlineOnlineMap');
    let database;
    const db=()=>database??=openDatabase(scope).catch(error=>{database=null;throw error});
    const grid=L.CRS.EPSG3857;
    let active=null, image=null, rectangle=null, hydroLayer=null, objectUrl=null, controller=null;
    let layersBefore=[],areas=[];
    const accessLayer=L.layerGroup();
    let accessCredits={};
    const boundsFor=area=>L.latLngBounds(grid.unproject(L.point(...area.min)),grid.unproject(L.point(...area.max)));
    const boundaryBounds=bounds=>[bounds.getWest(),bounds.getSouth(),bounds.getEast(),bounds.getNorth()];
    function coverageStatus(){
      if(active&&!navigator.onLine&&!boundsFor(active).contains(map.getCenter())){
        const replacement=areas.find(area=>area.id!==active.id&&boundsFor(area).contains(map.getCenter()));
        if(replacement)show(replacement,false);
      }
      coverage.hidden=!active&&navigator.onLine;
      if(coverage.hidden)return;
      coverage.textContent=active&&boundsFor(active).contains(map.getCenter()) ?
        'Downloaded USGS map' : 'No downloaded coverage here';
    }
    function removeImage(){
      if(image){map.removeLayer(image);map.attributionControl.removeAttribution('USGS National Map')}
      if(rectangle)map.removeLayer(rectangle);
      if(hydroLayer){map.removeLayer(hydroLayer);map.attributionControl.removeAttribution(hydroCredit)}
      hydroLayer=null;
      if(map.hasLayer(accessLayer)){
        map.removeLayer(accessLayer);
        if(accessCredits.pgc)map.attributionControl.removeAttribution(accessCredit);
        if(accessCredits.dcnr)map.attributionControl.removeAttribution(trailCredit);
        if(accessCredits.roads)map.attributionControl.removeAttribution(roadCredit);
      }
      accessLayer.clearLayers();
      accessCredits={};
      if(objectUrl)URL.revokeObjectURL(objectUrl);
      image=rectangle=objectUrl=null;
      active=null;
    }
    function clearMap(){
      removeImage();
      remember(null);
      for(const layer of layersBefore)map.addLayer(layer);
      layersBefore=[];
      reset.hidden=true;
      refreshLayerControls();
      coverageStatus();
    }
    function show(area,fit=true){
      const hadImage=Boolean(active);
      removeImage();
      const bounds=boundsFor(area);
      if(!hadImage){
        map.eachLayer(layer=>{if(layer instanceof L.TileLayer&&!layer.options.basemapCompanion)layersBefore.push(layer)});
        for(const layer of layersBefore)map.removeLayer(layer);
      }
      active=area;
      remember(area.id);
      objectUrl=URL.createObjectURL(area.blob);
      image=L.imageOverlay(objectUrl,bounds,{pane:'tilePane',alt:'Downloaded USGS topographic map'}).addTo(map);
      rectangle=L.rectangle(bounds,{fill:false,color:'#ffc86b',weight:2,interactive:false}).addTo(map);
      if(area.hydrography?.lines.length){
        hydroLayer=L.polyline(area.hydrography.lines,{color:'#52cbef',weight:2,interactive:false}).addTo(map);
        map.attributionControl.addAttribution(hydroCredit);
      }
      for(const [key,{label,color,line}] of Object.entries(componentTypes)){
        const snapshot=area.access?.[key];
        if(!snapshot)continue;
        const popup=land=>{
          const description=document.createElement('p');
          description.textContent=label+' · downloaded '+snapshot.downloadedAt+
            (land?' · Game Lands '+land:'')+'. Verify current access and restrictions on site.';
          return description;
        };
        if(line&&snapshot.lines?.length){
          const isRoad=roads.has(key);
          const layer=L.polyline(snapshot.lines,{className:'offline-'+key,color,weight:3,
            dashArray:isRoad?null:'6 4',interactive:!isRoad});
          if(!isRoad)layer.bindPopup(()=>popup());
          layer.addTo(accessLayer);
          accessCredits[isRoad?'roads':key==='forestTrails'?'dcnr':'pgc']=true;
        }
        for(const feature of snapshot.features||[]){
          const [lon,lat]=feature.geometry.coordinates;
          L.circleMarker([lat,lon],{className:'offline-'+key,radius:7,weight:2,color:'#233027',
            fillColor:color,fillOpacity:1}).bindPopup(()=>popup(feature.properties?.SGL)).addTo(accessLayer);
          accessCredits.pgc=true;
        }
      }
      if(accessLayer.getLayers().length){
        accessLayer.addTo(map);
        if(accessCredits.pgc)map.attributionControl.addAttribution(accessCredit);
        if(accessCredits.dcnr)map.attributionControl.addAttribution(trailCredit);
        if(accessCredits.roads)map.attributionControl.addAttribution(roadCredit);
      }
      if(fit){
        gps.suspend();
        map.fitBounds(bounds,{animate:false});
      }
      map.attributionControl.addAttribution('USGS National Map');
      reset.hidden=false;
      refreshLayerControls();
      coverageStatus();
    }
    async function refresh(){
      areas=await store(await db(),'readonly',os=>os.getAll());
      areas.sort((a,b)=>b.created-a.created);
      const stored=areas.reduce((bytes,area)=>bytes+area.blob.size+(area.elevation?.samples.byteLength||0)+(area.hydrography?.bytes||0)+
        Object.values(area.boundaries||{}).concat(Object.values(area.access||{})).reduce((sum,item)=>sum+item.bytes,0),0);
      get('offlineStorage').textContent=areas.length+' of '+limit+' areas saved · '+Math.ceil(stored/1024)+' KiB';
      list.replaceChildren();
      for(const area of areas){
        const item=document.createElement('li');
        const title=document.createElement('span');
        title.textContent=area.label+' · '+(area.pixels||1440)+' px wide · '+Math.ceil(area.blob.size/1024)+' KiB'+(area.elevation?' · '+elevationLabel:'')+
          (area.hydrography?' · USGS water downloaded '+area.hydrography.downloadedAt+(area.hydrography.lines.length?'':' (no flowlines returned)'):'');
        for(const [key,label] of Object.entries(boundaryTypes)){
          const snapshot=area.boundaries?.[key];
          if(snapshot)title.textContent+=' · '+label+' boundaries downloaded '+snapshot.downloadedAt+
            (snapshot.features.length?'':' (no mapped parcels returned)');
        }
        for(const [key,{label}] of Object.entries(componentTypes)){
          const snapshot=area.access?.[key];
          if(snapshot)title.textContent+=' · '+label+' downloaded '+snapshot.downloadedAt+
            ' ('+(snapshot.lines?snapshot.lines.length+' mapped segments':snapshot.features.length+' mapped')+')';
        }
        const open=document.createElement('button'), remove=document.createElement('button'), guide=document.createElement('button');
        open.textContent='Show area'; remove.textContent='Delete'; guide.textContent='Navigate to center';
        open.onclick=()=>{show(area);keystoneFieldLayout.exitScreens()};
        guide.onclick=()=>{show(area);keystoneFieldLayout.exitScreens();navigate(area.label,boundsFor(area).getCenter())};
        remove.onclick=async()=>{
          try{
            await store(await db(),'readwrite',os=>os.delete(area.id));
            if(active?.id===area.id)clearMap();
            await refresh();
            status.textContent='Deleted '+area.label+'.';
          }catch{status.textContent='Could not delete this map.'}
        };
        item.append(title,open,guide,remove);
        list.append(item);
      }
      return areas;
    }
    launcher.hidden=false;
    launcher.onclick=()=>{
      const point=map.getCenter();
      get('offlineCenter').textContent=point.lat.toFixed(4)+', '+point.lng.toFixed(4);
      keystoneFieldLayout.openScreen(panel.id);
      refresh().catch(()=>{status.textContent='Browser map storage unavailable.'});
    };
    cancel.onclick=()=>controller?.abort();
    panel.addEventListener('close',()=>controller?.abort());
    reset.onclick=()=>{clearMap();keystoneFieldLayout.exitScreens()};
    save.onclick=async()=>{
      if(controller)return;
      const longitude=map.getCenter().lng, latitude=map.getCenter().lat;
      if(latitude<39.5||latitude>42.5||longitude< -80.6||longitude> -74.6){
        status.textContent='Center the map in the Pennsylvania field-test region.';
        return;
      }
      const point=L.latLng(latitude,longitude);
      const half=Number(radius.value)*1000/Math.cos(latitude*Math.PI/180);
      const resolution=resolutions[quality.value];
      const xy=grid.project(point);
      const min=[xy.x-half,xy.y-half],max=[xy.x+half,xy.y+half];
      const coverage={min,max,pixels:resolution.size};
      const wantsElevation=includeElevation.checked&&!includeElevation.disabled;
      const wantsHydro=includeHydro.checked;
      const wantedBoundaries=includeBoundaries.checked?Object.keys(boundaryTypes):[];
      const wantsAccess=includeAccess.checked,wantsTrails=includeTrails.checked;
      const wantsRoads=includeRoads.checked;
      const wantedAccess=[
        ...(wantsAccess?['parking','gates']:[]),
        ...(wantsTrails?['gameTrails','forestTrails']:[]),
        ...(wantsRoads?roads.keys():[]),
      ];
      const width=2*Number(radius.value);
      const query=new URLSearchParams({f:'image',bbox:[...min,...max].join(','),bboxSR:'3857',
        imageSR:'3857',size:resolution.size+','+resolution.size,format:'jpg',dpi:'96'});
      const signal=(controller=new AbortController()).signal;
      cancel.hidden=false;
      save.disabled=true;
      status.textContent='Preparing offline app…';
      try{
        const saved=await refresh();
        keystoneLayerRequests.check(signal);
        const previous=saved.find(area=>sameDownload(area,coverage));
        if(previous&&(!wantsElevation||previous.elevation)&&(!wantsHydro||previous.hydrography)&&
          wantedBoundaries.every(key=>previous.boundaries?.[key])&&wantedAccess.every(key=>previous.access?.[key])){
          status.textContent='This area and detail level are already saved.';
          return;
        }
        if(!previous&&saved.length>=limit)throw new Error('Delete an area before saving another (six-area limit).');
        const workerUrl=new URL('preview-offline-worker.js',scope);
        const version=document.documentElement.dataset.shellVersion;
        if(version)workerUrl.searchParams.set('v',version);
        const registration=await navigator.serviceWorker.register(workerUrl,{scope:scope.pathname});
        const deadline=Date.now()+45000;
        while(registration.active?.state!=='activated'||registration.active.scriptURL!==workerUrl.href){
          keystoneLayerRequests.check(signal);
          if(Date.now()>deadline)throw new Error('Offline app could not be prepared.');
          await new Promise(resolve=>setTimeout(resolve,100));
        }
        keystoneLayerRequests.check(signal);
        status.textContent='Downloading USGS topographic image…';
        const blob=previous?.blob||await imageDownload(source+'?'+query,resolution,signal,(bytes,total)=>{
          status.textContent='Downloading '+Math.ceil(bytes/1024)+' KiB'+(total?' of '+Math.ceil(total/1024)+' KiB':'')+'…';
        });
        keystoneLayerRequests.check(signal);
        let elevation=previous?.elevation,hydrography=previous?.hydrography;
        if(wantsElevation&&!elevation){
          status.textContent='Downloading USGS '+elevationLabel+'…';
          try{elevation=await captureElevation(point,signal)}catch{keystoneLayerRequests.check(signal)}
        }
        if(wantsHydro&&!hydrography){
          status.textContent='Downloading USGS hydrography…';
          try{hydrography=await hydroDownload(L,boundsFor(coverage),signal)}catch{keystoneLayerRequests.check(signal)}
        }
        const boundaries={...previous?.boundaries};
        const requested=boundaryBounds(boundsFor(coverage));
        for(const key of wantedBoundaries){
          if(boundaries[key])continue;
          status.textContent='Downloading '+boundaryTypes[key]+' boundaries…';
          try{
            const features=await captureBoundaries(key,requested,signal,boundaryLimit);
            const bytes=new Blob([JSON.stringify(features)]).size;
            if(bytes>boundaryLimit)throw Error('Boundaries exceed the area storage limit.');
            const captured=new Date();
            boundaries[key]={features,bytes,bounds:requested,capturedAt:+captured,downloadedAt:captured.toISOString().slice(0,10)};
          }catch{keystoneLayerRequests.check(signal)}
        }
        const access={...previous?.access};
        for(const key of wantedAccess){
          if(access[key])continue;
          status.textContent='Downloading '+componentTypes[key].label+'…';
          try{
            const features=roads.has(key)?await captureRoads(roads.get(key),requested,signal,accessLimit):
              await captureAccess(key,requested,signal,accessLimit);
            const data=componentTypes[key].line?{lines:clipLines(L,boundsFor(coverage),features)}:{features};
            const bytes=new Blob([JSON.stringify(data)]).size;
            if(bytes>accessLimit)throw Error('Access data exceed the area storage limit.');
            const captured=new Date();
            access[key]={...data,bytes,bounds:requested,capturedAt:+captured,downloadedAt:captured.toISOString().slice(0,10)};
          }catch{keystoneLayerRequests.check(signal)}
        }
        keystoneLayerRequests.check(signal);
        const label=point.lat.toFixed(4)+', '+point.lng.toFixed(4)+' · '+width+' km';
        const savedNew=await saveArea(await db(),{id:crypto.randomUUID(),created:Date.now(),label,...coverage,blob,elevation,hydrography,boundaries,access});
        await refresh();
        const missing=[wantsElevation&&!elevation?'USGS '+elevationLabel:null,
          wantsHydro&&!hydrography?'USGS hydrography':null,
          ...wantedBoundaries.filter(key=>!boundaries[key]).map(key=>boundaryTypes[key]+' boundaries'),
          ...wantedAccess.filter(key=>!access[key]).map(key=>componentTypes[key].label)].filter(Boolean);
        if(missing.length)status.textContent='Topo map saved. '+missing.join(' and ')+
          (missing.length>1||/(boundaries|gates|trails|roads)$/.test(missing[0])?' were':' was')+' unavailable. Retry to add the missing data.';
        else if(savedNew)status.textContent='Downloaded '+Math.ceil(blob.size/1024)+' KiB'+(elevation?' plus '+elevationLabel:'')+
          (hydrography?' plus USGS hydrography':'')+(wantedBoundaries.length?' plus public-land boundaries':'')+
          (wantsAccess?' plus PGC parking and gates':'')+
          (wantsTrails?' plus agency trails':'')+(wantsRoads?' plus mapped roads':'')+'. Use Show area to view it.';
        else status.textContent='This area and detail level are already saved.';
      }catch(error){
        status.textContent=signal.aborted?'Download cancelled.':error?.message||'Map storage unavailable.';
      }finally{
        controller=null;
        cancel.hidden=true;
        save.disabled=false;
      }
    };
    map.on('moveend',coverageStatus);
    root.addEventListener('online',coverageStatus);
    root.addEventListener('offline',coverageStatus);
    coverageStatus();
    let startupZoom;
    if(!navigator.onLine)refresh().then(saved=>{
      const area=saved.find(item=>item.id===lastArea())||saved[0];
      if(area){
        show(area,!gps.hasOpeningView);
        if(startupZoom!==undefined)map.setZoom(startupZoom,{animate:false});
      }
    }).catch(()=>{});
    return {
      async elevationTiles(){
        const maps=await store(await db(),'readonly',os=>os.getAll());
        return maps.sort((a,b)=>b.created-a.created).map(area=>area.elevation).filter(tile=>
          tile?.spacing===10&&tile.bbox?.length===4&&tile.bbox.every(Number.isFinite)&&tile.samples?.length===tile.n*tile.n);
      },
      async findElevation(request){
        const maps=await store(await db(),'readonly',os=>os.getAll());
        maps.sort((a,b)=>b.created-a.created);
        return elevationCoverage(maps.map(area=>area.elevation),request);
      },
      async findBoundaries(key,requested){
        const maps=await store(await db(),'readonly',os=>os.getAll());
        return coveringSnapshots(newestSnapshots(maps,area=>area.boundaries?.[key],'features'),requested);
      },
      async findRoads(requested){
        const maps=await store(await db(),'readonly',os=>os.getAll());
        const lines=[],missing=[],seen=new Set();
        for(const [key,[,,label]] of roads){
          const snapshots=newestSnapshots(maps,area=>area.access?.[key],'lines');
          // Use the newest snapshot alone when it already covers the request.
          const covering=coveringSnapshots(snapshots.slice(0,1),requested).length?
            snapshots.slice(0,1):coveringSnapshots(snapshots,requested);
          if(!covering.length)missing.push(label);
          for(const snapshot of covering){
            for(const line of snapshot.lines){
              const forward=JSON.stringify(line),reverse=JSON.stringify(line.slice().reverse());
              const signature=forward<reverse?forward:reverse;
              if(seen.has(signature))continue;
              seen.add(signature);
              lines.push(line);
            }
          }
        }
        return {lines,missing};
      },
      showingDownloadedMap:()=>Boolean(active),
      hasOnlineLayer:layer=>map.hasLayer(layer)||layersBefore.includes(layer),
      setOnlineLayer(layer,enabled){
        if(active&&layer instanceof L.TileLayer){
          if(layersBefore.includes(layer)===enabled)return;
          layersBefore=layersBefore.filter(item=>item!==layer);
          if(enabled)layersBefore.push(layer);
          refreshLayerControls();
        }else if(enabled)map.addLayer(layer);
        else map.removeLayer(layer);
      },
      setStartupZoom:zoom=>{startupZoom=zoom},
    };
  }
  root.keystoneOffline={initialize,elevationCoverage,boundedJson,coveringSnapshots};
})(globalThis);
