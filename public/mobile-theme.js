(() => {
 // Set the document's color policy before styles/body render. Do not rely on
 // pointer/hover: a phone with a pen can also advertise fine pointing/hover.
 const ua=navigator.userAgent||'';
 const mobile=navigator.userAgentData?.mobile===true||/Android|iPhone|iPad|iPod/i.test(ua)||/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1;
 if(!mobile||typeof matchMedia!=='function')return;
 const preference=matchMedia('(prefers-color-scheme: dark)'),root=document.documentElement;
 let meta;
 const apply=()=>{
  if(preference.matches){
   root.dataset.qfsvMobileLight='true';
   if(!meta){meta=document.createElement('meta');meta.name='color-scheme';meta.content='only light';meta.id='qfsv-mobile-color-scheme';document.head.append(meta)}
  }else{
   delete root.dataset.qfsvMobileLight;
   meta?.remove();meta=null;
  }
 };
 apply();
 if(preference.addEventListener)preference.addEventListener('change',apply);else preference.addListener?.(apply);
})();
