(() => {
 if(new URLSearchParams(location.search).get('preview')==='1')return;
 const header=document.querySelector('body > header'),root=document.documentElement;
 if(!header)return;
 const syncHeaderHeight=()=>root.style.setProperty('--qfsv-header-height',header.getBoundingClientRect().height+'px');syncHeaderHeight();
 if(typeof ResizeObserver==='function')new ResizeObserver(syncHeaderHeight).observe(header);else window.addEventListener('resize',syncHeaderHeight);

 let actions=header.querySelector('.header-app-actions');if(!actions){actions=document.createElement('div');actions.className='header-app-actions';header.append(actions)}
 const refresh=document.createElement('button');refresh.type='button';refresh.className='page-refresh';refresh.title='Uppdatera sidan';refresh.setAttribute('aria-label','Uppdatera sidan');refresh.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 11a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 7"/><path d="M21 3v4h-4"/><path d="M21 13a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 17"/><path d="M3 21v-4h4"/></svg>';refresh.onclick=()=>{refresh.disabled=true;location.reload()};actions.append(refresh);
 function mobileHeaderMenu(){
  const nav=header.querySelector(':scope > nav');if(!nav)return;
  const media=matchMedia('(max-width:800px)'),moved=new Map(),generated=new Set(),labels=new Map();
  const toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-menu-toggle';toggle.hidden=true;toggle.setAttribute('aria-label','Öppna meny');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','qfsv-header-menu');toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  const menu=document.createElement('div');menu.id='qfsv-header-menu';menu.className='mobile-header-menu';menu.hidden=true;menu.setAttribute('role','navigation');menu.setAttribute('aria-label','Fler val');header.append(toggle,menu);
  const close=(focus=false)=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Öppna meny');if(focus||menu.contains(document.activeElement))toggle.focus({preventScroll:true})};
  toggle.onclick=()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Stäng meny':'Öppna meny')};
  menu.addEventListener('click',event=>{if(event.target.closest('a,button'))close()});nav.addEventListener('click',event=>{if(event.target.closest('a,button'))close()});
  document.addEventListener('click',event=>{if(!menu.hidden&&!header.contains(event.target))close()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!menu.hidden){event.preventDefault();close(true)}});
  const move=node=>{if(moved.has(node))return;const slot=document.createComment('mobile menu position');node.before(slot);moved.set(node,slot);menu.append(node)};
  const observer=new MutationObserver(()=>sync());
  const sync=()=>{observer.disconnect();
   if(media.matches){header.classList.add('qfsv-mobile-header');toggle.hidden=false;
    for(const node of [...nav.children])if(node.id!=='new'&&!node.matches('.admin-link,.mobile-primary-link'))move(node);
    for(const node of [...actions.children])if(node.matches('button:not(.page-refresh):not(.install-dismiss)'))move(node);
    if(!nav.querySelector('#new,.mobile-new-control')){const link=document.createElement('a');link.href='./';link.className='mobile-primary-link mobile-new-control';link.textContent='Ny kontroll';nav.prepend(link);generated.add(link)}
    if(!nav.querySelector('.admin-link')){const link=document.createElement('a');link.href='./admin.html';link.className='mobile-primary-link admin-link';link.textContent='Administration';if(location.pathname.endsWith('/admin.html'))link.setAttribute('aria-current','page');nav.append(link);generated.add(link)}
    for(const link of nav.querySelectorAll('.admin-link'))if(!generated.has(link)){if(!labels.has(link))labels.set(link,link.textContent);link.textContent='Administration'}
    if(menu.hidden&&menu.contains(document.activeElement))toggle.focus({preventScroll:true});
   }else{close();for(const [node,slot]of moved){slot.replaceWith(node)}moved.clear();for(const node of generated)node.remove();generated.clear();for(const [node,label]of labels)node.textContent=label;labels.clear();header.classList.remove('qfsv-mobile-header');toggle.hidden=true}
   observer.observe(header,{childList:true,subtree:true});
  };
  if(media.addEventListener)media.addEventListener('change',sync);else media.addListener(sync);sync();
 }
 mobileHeaderMenu();
 const enter=root.requestFullscreen||root.webkitRequestFullscreen,leave=document.exitFullscreen||document.webkitExitFullscreen;
 if(!header||!enter||!leave||document.fullscreenEnabled===false)return;
 const button=document.createElement('button');button.type='button';button.className='fullscreen-toggle';
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/></svg><span>Helskärm</span>';
 const status=document.createElement('span');status.className='fullscreen-status';status.setAttribute('role','status');
 const active=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 const update=()=>{const full=active();button.querySelector('span').textContent=full?'Lämna helskärm':'Helskärm';button.setAttribute('aria-pressed',String(full));button.setAttribute('aria-label',full?'Lämna helskärm':'Visa appen i helskärm');button.title=full?'Lämna helskärm (Esc)':'Visa appen i helskärm'};
 button.onclick=async()=>{button.disabled=true;status.textContent='';try{if(active())await leave.call(document);else await enter.call(root)}catch{status.textContent='Webbläsaren kunde inte växla helskärmsläge.'}finally{button.disabled=false;update()}};
 document.addEventListener('fullscreenchange',update);document.addEventListener('webkitfullscreenchange',update);
 actions.append(button,status);update();
})();
