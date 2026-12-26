// Render untrusted plain text. Only explicit HTTP(S) URLs become links.
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function textLinks(value){
 const text=String(value??'');let html='',start=0;
 for(const match of text.matchAll(/https?:\/\/[^\s<>"']+/gi)){
  const index=match.index;if(index&&/[\w@:/]/.test(text[index-1]))continue;
  let raw=match[0].replace(/[.,;!?:]+$/,'');
  for(const [open,close]of [['(',')'],['[',']'],['{','}']])while(raw.endsWith(close)&&raw.split(close).length>raw.split(open).length)raw=raw.slice(0,-1);
  let url;try{url=new URL(raw)}catch{continue}if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)continue;
  html+=escape(text.slice(start,index))+`<a class="comment-web-link" href="${escape(url.href)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${escape(raw)}</a>`;start=index+raw.length;
 }
 return html+escape(text.slice(start));
}
