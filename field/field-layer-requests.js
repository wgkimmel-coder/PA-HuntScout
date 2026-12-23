(function(root){
 function check(signal){
  if(signal?.aborted)throw signal.reason??new DOMException('Request cancelled','AbortError');
 }
 async function withDeadline(operation,signal,ms){
  check(signal);
  const request=new AbortController();
  const cancel=()=>request.abort(signal.reason);
  const timeout=Object.assign(new Error('Provider request timed out'),{name:'TimeoutError'});
  signal?.addEventListener('abort',cancel,{once:true});
  let timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;request.abort(timeout)},ms);
  try{
   const result=await operation(request.signal);
   check(request.signal);
   return result;
  }catch(error){
   if(timedOut)throw timeout;
   if(request.signal.aborted)check(request.signal);
   throw error;
  }finally{
   clearTimeout(timer);
   signal?.removeEventListener('abort',cancel);
  }
 }
 const api={check,withDeadline};
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.keystoneLayerRequests=api;
})(globalThis);
