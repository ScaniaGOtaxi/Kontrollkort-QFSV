import {infoPage,bindInfo} from './info.js';
const root=document.querySelector('#info');root.innerHTML=infoPage({standalone:true});bindInfo(root);
const id=location.hash.slice(1);if(id){const section=document.getElementById('guide-'+id);if(section){section.open=true;section.scrollIntoView()}}
