(() => {
 window.qfsvBrand=(title='QFSV',caption='FORDON & SÄKERHET')=>{const brand=document.querySelector('header .brand');if(!brand)return;brand.classList.add('brand-image');brand.replaceChildren();brand.setAttribute('aria-label',title+' – startsida');const image=document.createElement('img');image.src='./api/images/app-logo?v='+Date.now();image.alt=title;image.width=148;image.height=72;image.onerror=()=>{image.onerror=null;image.src='./brand-logo.webp'};brand.append(image);if(caption){const small=document.createElement('small');small.textContent=caption;brand.append(small)}};
 window.qfsvBrand();
})();
