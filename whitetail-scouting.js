(function(root){
 const seasons={
  early:{
   use:'Travel between current feed and possible security cover',
   check:'Verify mast, forage or crop condition and look for repeated travel evidence at the terrain feature.',
  },
  preRut:{
   use:'Travel between use areas',
   check:'Check for current rubs, scrapes and tracks near several connections. Sign alone gives no time of use.',
  },
  rut:{
   use:'Travel between areas used by does',
   check:'Compare more than one terrain connection. Verify repeated doe use and the direction of tracks.',
  },
  postRut:{
   use:'Cover-to-feed travel after nearby pressure or weather changes',
   check:'Check fresh tracks around available cover and food. Compare observations across visits.',
  },
  firearms:{
   use:'Potential security terrain or an alternate travel line',
   check:'Verify current access and hunter activity. Check fresh deer sign on more than one approach.',
  },
  late:{
   use:'Lower-effort travel between verified food and shelter',
   check:'Check fresh tracks, exposure, snow and actual forage. An easy walking line gives no evidence of deer use.',
  },
 };
 const landscapes={
  ridgeValley:'Compare this feature with adjacent saddles, side slopes and parallel ridges.',
  plateau:'Check how branching drainages and their steep sides affect nearby alternatives.',
  rolling:'Compare smaller slope breaks and verify continuity on the ground.',
  agriculture:'Check actual cover and crop edges, and confirm access before scouting any transition.',
 };
 function profile(season,landscape){
  const entry=seasons[season];
  return {use:entry?.use,check:entry?.check,landscape:landscapes[landscape]};
 }
 function nearest([x,y],features){
  let closest;
  for(const feature of features)for(const line of feature)for(let i=0;i<line.length;i++){
   const a=line[i],b=line[i+1]||a;
   const dx=b[0]-a[0],dy=b[1]-a[1],length=dx*dx+dy*dy;
   const t=length?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/length)):0;
   const point=[a[0]+t*dx,a[1]+t*dy];
   const distance=Math.hypot(x-point[0],y-point[1]);
   if(Number.isFinite(distance)&&(!closest||distance<closest.distance))closest={point,distance};
  }
  return closest;
 }
 root.keystoneWhitetail={profile,nearest};
})(globalThis);
