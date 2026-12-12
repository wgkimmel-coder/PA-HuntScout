(function(root){
 const minSpeed=1,courseAccuracy=20,anchorAge=30000;
 const angleDifference=(a,b)=>Math.abs((a-b+540)%360-180);

 function initialize({map,bearingTo}){
  const button=document.getElementById('northIndicator');
  const needle=document.getElementById('orientationNeedle');
  const display=document.getElementById('orientationMode');
  const key='keystone-map-orientation:'+new URL('./',location.href).pathname;
  let north=false;
  try{north=localStorage.getItem(key)==='north'}catch{}
  let latest,lastFix,anchor,heading=null,target=null,reliable=false;

  function stopSequence(){
   anchor=lastFix=null;
   heading=target=null;
   reliable=false;
   map.stopHeadingUp();
   if(map.getBearing())map.setBearing(0);
  }

  function estimate(fix){
   reliable=false;
   if(fix.accuracy>courseAccuracy){anchor=null;return}
   if(Number.isFinite(fix.speed)&&fix.speed<minSpeed){anchor=fix;return}
   if(Number.isFinite(fix.speed)&&Number.isFinite(fix.heading)&&fix.heading>=0&&fix.heading<360){
    heading=fix.heading;
    anchor=fix;
    reliable=true;
    return;
   }
   const elapsed=anchor?fix.timestamp-anchor.timestamp:Infinity;
   if(!anchor||elapsed<=0||elapsed>anchorAge){anchor=fix;return}
   const distance=map.distance(anchor.point,fix.point);
   const noise=Math.hypot(anchor.accuracy,fix.accuracy);
   if(elapsed>=1000&&distance>=Math.max(12,noise*1.8)&&distance/(elapsed/1000)>=minSpeed){
    heading=bearingTo(anchor.point,fix.point);
    reliable=true;
    anchor=fix;
   }
  }

  function update(state){
   latest=state;
   if(!state.active)stopSequence();
   else if(state.quality!=='good'){anchor=null;reliable=false}
   else if(state.fix&&state.fix!==lastFix){
    estimate(state.fix);
    lastFix=state.fix;
   }

   if(north){
    map.stopHeadingUp();
    target=null;
    if(map.getBearing())map.setBearing(0);
   }else if(!state.following){
    map.stopHeadingUp();
    target=null;
   }else if(heading!==null&&(target===null||angleDifference(target,heading)>=4)){
    target=heading;
    map.setHeading(heading,{ease:.18,deadzone:.5});
   }

   const status=north?'North up':!state.active?'Heading up · GPS off':!state.following?'Heading up · Follow paused':
    heading===null?'Heading up · Heading unavailable':!reliable?'Heading up · Holding last heading':'Heading up · GPS course';
   button.setAttribute('aria-label',status+'. Switch map orientation');
   button.setAttribute('aria-pressed',String(!north));
   button.title=status;
   display.textContent=north?'North':!state.active?'North':heading===null?'HDG —':!reliable?'HDG hold':'HDG';
  }

  map.on('rotate',()=>{needle.style.transform='rotate('+map.getBearing()+'deg)'});
  function setMode(mode){
   north=mode==='north';
   if(latest)update(latest);
  }
  const getMode=()=>north?'north':'heading';
  button.onclick=()=>setMode(north?'heading':'north');
  return {update,getMode,setMode};
 }
 root.keystoneFieldOrientation={initialize};
})(globalThis);
