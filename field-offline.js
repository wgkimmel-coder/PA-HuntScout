(function(root){
  const source='https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/export';
  const size=1440;
  const limit=6;
  const maxBytes=4*1024*1024;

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

  function saveArea(db,area){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('maps','readwrite'), maps=tx.objectStore('maps');
      let full=false;
      const count=maps.count();
      count.onsuccess=()=>{
        full=count.result>=limit;
        if(full)tx.abort();
        else maps.add(area);
      };
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(full?new Error('Delete an area before saving another (six-area limit).'):tx.error);
    });
  }

  async function imageDownload(url,signal,onProgress){
    const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(45000)])});
    if(!response.ok||!/^image\/jpeg\b/i.test(response.headers.get('content-type')||'')||!response.body)
      throw new Error('USGS map export unavailable');
    const reader=response.body.getReader(), chunks=[];
    const total=Number(response.headers.get('content-length'));
    let bytes=0;
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      bytes+=value.length;
      if(bytes>maxBytes){
        await reader.cancel();
        throw new Error('Map image exceeds 4 MiB');
      }
      chunks.push(value);
      onProgress(bytes,total);
    }
    const blob=new Blob(chunks,{type:'image/jpeg'});
    const image=await createImageBitmap(blob);
    const valid=image.width===size&&image.height===size;
    image.close();
    if(!valid)throw new Error('USGS returned an unexpected map size');
    return blob;
  }

  function initialize({map,L,gps,navigate}){
    if(!document.documentElement.hasAttribute('data-isolated-preview')||
      !navigator.serviceWorker||!root.indexedDB||!root.isSecureContext)return;
    const scope=new URL('./',location.href);
    const get=id=>document.getElementById(id);
    const launcher=get('offlineOpen'), panel=get('offlineMaps'), status=get('offlineStatus');
    const list=get('offlineList'), radius=get('offlineRadius'), save=get('offlineDownload');
    const cancel=get('offlineCancel'), coverage=get('offlineCoverage'), reset=get('offlineOnlineMap');
    let database;
    const db=()=>database??=openDatabase(scope).catch(error=>{database=null;throw error});
    const grid=L.CRS.EPSG3857;
    let active=null, image=null, rectangle=null, objectUrl=null, controller=null;
    let layersBefore=[];
    const boundsFor=area=>L.latLngBounds(grid.unproject(L.point(...area.min)),grid.unproject(L.point(...area.max)));
    function coverageStatus(){
      coverage.hidden=!active&&navigator.onLine;
      if(coverage.hidden)return;
      coverage.textContent=active&&boundsFor(active).contains(map.getCenter()) ?
        'Downloaded USGS map' : 'No downloaded coverage here';
    }
    function clearMap(){
      if(image){map.removeLayer(image);map.attributionControl.removeAttribution('USGS National Map')}
      if(rectangle)map.removeLayer(rectangle);
      if(objectUrl)URL.revokeObjectURL(objectUrl);
      image=rectangle=objectUrl=null;
      active=null;
      for(const layer of layersBefore)map.addLayer(layer);
      layersBefore=[];
      reset.hidden=true;
      coverageStatus();
    }
    function show(area){
      clearMap();
      const bounds=boundsFor(area);
      map.eachLayer(layer=>{if(layer instanceof L.TileLayer)layersBefore.push(layer)});
      for(const layer of layersBefore)map.removeLayer(layer);
      active=area;
      objectUrl=URL.createObjectURL(area.blob);
      image=L.imageOverlay(objectUrl,bounds,{pane:'tilePane',alt:'Downloaded USGS topographic map'}).addTo(map);
      rectangle=L.rectangle(bounds,{fill:false,color:'#ffc86b',weight:2,interactive:false}).addTo(map);
      gps.suspend();
      map.fitBounds(bounds,{animate:false});
      map.attributionControl.addAttribution('USGS National Map');
      reset.hidden=false;
      coverageStatus();
    }
    async function refresh(){
      const areas=await store(await db(),'readonly',os=>os.getAll());
      list.replaceChildren();
      for(const area of areas){
        const item=document.createElement('li');
        const title=document.createElement('span');
        title.textContent=area.label+' · '+Math.ceil(area.blob.size/1024)+' KiB';
        const open=document.createElement('button'), remove=document.createElement('button'), guide=document.createElement('button');
        open.textContent='Show area'; remove.textContent='Delete'; guide.textContent='Navigate to center';
        open.onclick=()=>{show(area);panel.close()};
        guide.onclick=()=>{show(area);panel.close();navigate(area.label,boundsFor(area).getCenter())};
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
      get('toolsDialog').close();
      const point=map.getCenter();
      get('offlineCenter').textContent=point.lat.toFixed(4)+', '+point.lng.toFixed(4);
      panel.showModal();
      refresh().catch(()=>{status.textContent='Browser map storage unavailable.'});
    };
    cancel.onclick=()=>controller?.abort();
    panel.addEventListener('close',()=>controller?.abort());
    reset.onclick=()=>{clearMap();panel.close()};
    save.onclick=async()=>{
      if(controller)return;
      const longitude=map.getCenter().lng, latitude=map.getCenter().lat;
      if(latitude<39.5||latitude>42.5||longitude< -80.6||longitude> -74.6){
        status.textContent='Center the map in the Pennsylvania field-test region.';
        return;
      }
      const point=L.latLng(latitude,longitude);
      const half=Number(radius.value)*1000/Math.cos(latitude*Math.PI/180);
      const xy=grid.project(point);
      const min=[xy.x-half,xy.y-half],max=[xy.x+half,xy.y+half];
      const query=new URLSearchParams({f:'image',bbox:[...min,...max].join(','),bboxSR:'3857',
        imageSR:'3857',size:size+','+size,format:'jpg',dpi:'96'});
      const signal=(controller=new AbortController()).signal;
      cancel.hidden=false;
      save.disabled=true;
      status.textContent='Preparing offline app…';
      try{
        if((await refresh()).length>=limit)throw new Error('Delete an area before saving another (six-area limit).');
        const registration=await navigator.serviceWorker.register(new URL('preview-offline-worker.js',scope),{scope:scope.pathname});
        const deadline=Date.now()+45000;
        while(registration.active?.state!=='activated'){
          signal.throwIfAborted();
          if(Date.now()>deadline)throw new Error('Offline app could not be prepared.');
          await new Promise(resolve=>setTimeout(resolve,100));
        }
        signal.throwIfAborted();
        status.textContent='Downloading USGS topographic image…';
        const blob=await imageDownload(source+'?'+query,signal,(bytes,total)=>{
          status.textContent='Downloading '+Math.ceil(bytes/1024)+' KiB'+(total?' of '+Math.ceil(total/1024)+' KiB':'')+'…';
        });
        signal.throwIfAborted();
        const label=point.lat.toFixed(4)+', '+point.lng.toFixed(4)+' · '+(2*Number(radius.value))+' km';
        await saveArea(await db(),{id:crypto.randomUUID(),created:Date.now(),label,min,max,blob});
        await refresh();
        status.textContent='Downloaded '+Math.ceil(blob.size/1024)+' KiB. Use Show area to view it.';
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
    if(!navigator.onLine)refresh().then(areas=>{if(areas.length)show(areas.sort((a,b)=>b.created-a.created)[0])}).catch(()=>{});
  }
  root.keystoneOffline={initialize};
})(globalThis);
