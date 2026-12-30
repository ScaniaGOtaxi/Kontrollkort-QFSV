import {hasPermission,canAct,canEditComment} from './access.js';
import {deviations,commentDeviation,setDeviationStates,deviationSummary} from './deviations.js';
const common={alcoholComment:'Alkolås',carComment:'Fordonsstatus',serviceComment:'Service / reparation',extraComment:'Extrautrustning',comment:'Övrig kommentar'};
export const isCommentField=key=>Object.hasOwn(common,key)||key.startsWith('note_')||key.endsWith('_comment');
export function initialComments(card,at=null,by=card.snapshot?.name||(card.name==='Övrigt'?card.otherName:card.name)||'Förare'){
 const labels=new Map();for(const section of card.snapshot?.sections||[])for(const q of section.questions||[])labels.set(q.id,q.text);for(const q of card.snapshot?.equipmentQuestions||[])labels.set(q.id,q.text);
 return Object.entries(card).filter(([key,value])=>isCommentField(key)&&typeof value==='string'&&value.trim()).map(([key,text])=>({id:'initial:'+key,field:key,label:common[key]||labels.get(key.startsWith('note_')?key.slice(5):key.slice(0,-8))||'Kontrollpunkt',text,by,at,source:at?'report':'legacy',...(commentDeviation(card,{field:key})?{deviationId:commentDeviation(card,{field:key})}:{})}));
}
export function reportComments(card){const entries=Array.isArray(card.commentLog)?card.commentLog:initialComments(card);const combined=[...entries,...(card.relatedComments||[])];return typeof card.note==='string'&&card.note.trim()&&!entries.some(e=>(e.label==='Åtgärdsanteckning'||e.kind==='resolution')&&e.text.trim()===card.note.trim())?[...combined,{id:'initial:work-note',label:'Åtgärdsanteckning',text:card.note,by:'Arbetsledning (äldre uppgift)',at:null,source:'legacy'}]:combined}
export function commentTime(value){try{return value?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',dateStyle:'short',timeStyle:'short'}).format(new Date(value)):'Exakt skrivtid saknas (äldre kommentar)'}catch{return 'Datum saknas'}}
export async function addReportComment(db,id,body,by,at=new Date().toISOString(),actorId=null,actor=null){
 if(typeof body.id!=='string'||!/^[a-f0-9-]{36}$/i.test(body.id)||typeof body.text!=='string'||!body.text.trim()||body.text.length>5000)return {status:400,error:'Skriv en kommentar på högst 5 000 tecken.'};
 const row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)return {status:404,error:'Rapporten finns inte längre.'};const original=JSON.parse(row.data),log=reportComments({...original,note:row.note}),duplicate=log.find(c=>c.id===body.id),version=original.editRevision?'revision:'+original.editRevision:original.savedAt||'';
 if(actor&&!canAct(actor,'comment',original))return {status:403,error:'Du får bara kommentera egna rapporter.'};
 const target=body.deviationId||null;if(target&&original.deviationReferences?.[target])return {status:409,error:'Skriv kommentaren i det ursprungliga ärendet.'};if(target&&(typeof target!=='string'||!deviations({...original,resolved:!!row.resolved}).some(d=>d.id===target)))return {status:400,error:'Välj en giltig avvikelse för kommentaren.'};
 if(duplicate){if((duplicate.deviationId||null)!==target||duplicate.text!==body.text.trim()||duplicate.by!==by)return {status:409,error:'Kommentaren har redan sparats. Ladda om rapporten innan du skriver en ny.'};return {status:200,value:{...original,resolved:!!row.resolved,note:row.note}}}
 if(body.baseVersion!==version)return {status:409,error:'Rapporten har ändrats. Ladda om den innan du lägger till kommentaren.'};
 const next={...original,commentLog:[...log,{id:body.id,text:body.text.trim(),by,at,...(actorId?{authorId:actorId}:{}),source:'followup',label:target?deviations({...original,resolved:!!row.resolved}).find(d=>d.id===target).label:'Allmän uppföljning',...(target?{deviationId:target}:{})}],editRevision:(original.editRevision||0)+1};
 const result=await db.prepare('UPDATE cards SET data=? WHERE id=? AND data=?').run(JSON.stringify(next),id,row.data);if(!result.changes)return {status:409,error:'Rapporten ändrades samtidigt. Ladda om och försök igen.'};
 const current=await db.prepare('SELECT resolved,note FROM cards WHERE id=?').get(id);return {status:201,value:{...next,resolved:!!current.resolved,note:current.note}};
}

export async function saveReportFollowup(db,id,body,by,at=new Date().toISOString()){
 if(typeof body.resolved!=='boolean'||body.note!==undefined&&(typeof body.note!=='string'||body.note.length>5000))return {status:400,error:'Ogiltig åtgärd.'};
 const row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)return {status:404,error:'Rapporten finns inte längre.'};
 const original={...JSON.parse(row.data),resolved:!!row.resolved},items=deviations(original),closing=body.resolved&&(!original.resolved||items.some(d=>d.status!=='resolved'));
 if(closing&&(typeof body.note!=='string'||!body.note.trim()))return {status:400,error:'Beskriv utförd åtgärd i en ny kommentar innan du markerar rapporten som Åtgärdad.'};
 if(closing&&items.some(d=>d.reference&&d.status!=='resolved'))return {status:409,error:'Ändra status i det ursprungliga ärendet.'};
 let next=original;if(original.inspectionVersion===2||original.deviationStates)next=setDeviationStates(original,Object.fromEntries(items.map(d=>[d.id,body.resolved?'resolved':'open'])),by,at);
 const note=body.note===undefined?row.note:body.note;
 if(closing){const targets=items.filter(d=>d.status!=='resolved'),entries=(targets.length?targets:[null]).map(d=>({id:crypto.randomUUID(),...(d?{deviationId:d.id}:{}),label:d?'Åtgärdskommentar · '+d.label:'Åtgärdsanteckning',text:note.trim(),by,at,source:'followup',kind:'resolution'}));next={...next,commentLog:[...reportComments({...original,note:row.note}),...entries],deviationEvents:(next.deviationEvents||[]).map((event,index)=>{const entry=entries.find(e=>e.deviationId===event.deviationId);return entry&&index>=(original.deviationEvents||[]).length&&event.to==='resolved'?{...event,commentId:entry.id}:event}),editRevision:(original.editRevision||0)+1};}
 else if(note.trim()!==row.note.trim()){const log=reportComments({...next,note:row.note});next={...next,commentLog:note.trim()?[...log,{id:crypto.randomUUID(),label:'Åtgärdsanteckning',text:note.trim(),by,at,source:'followup'}]:log,editRevision:Math.max(original.editRevision||0,next.editRevision||0)+1}}
 next.resolved=body.resolved;const result=await db.prepare('UPDATE cards SET resolved=?,note=?,data=? WHERE id=? AND data=? AND resolved=? AND note=?').run(+body.resolved,note,JSON.stringify(next),id,row.data,row.resolved,row.note);if(!result.changes)return {status:409,error:'Rapporten ändrades samtidigt. Ladda om och försök igen.'};return {status:200,value:{...next,resolved:body.resolved,note}};
}


export async function editReportComment(db,id,commentId,body,actor,at=new Date().toISOString()){
 if(typeof body.text!=='string'||!body.text.trim()||body.text.length>5000)return {status:400,error:'Skriv en kommentar på högst 5 000 tecken.'};
 const row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)return {status:404,error:'Rapporten finns inte längre.'};const original=JSON.parse(row.data),log=reportComments({...original,note:row.note}),entry=log.find(e=>e.id===commentId);
 if(!entry)return {status:404,error:'Kommentaren finns inte.'};if(!canEditComment(actor,original,entry))return {status:403,error:'Du får bara redigera egna kommentarer på egna rapporter.'};
 if(body.baseVersion!==(original.editRevision?'revision:'+original.editRevision:original.savedAt||''))return {status:409,error:'Rapporten har ändrats. Ladda om och försök igen.'};
 const text=body.text.trim();if(text===entry.text)return {status:200,value:{...original,resolved:!!row.resolved,note:row.note}};
 const updated={...entry,text,editedAt:at,editedBy:actor.email,edits:[...(entry.edits||[]),{at,by:actor.email,actorId:actor.id,from:entry.text,to:text}]};
 const next={...original,commentLog:log.map(e=>e.id===commentId?updated:e),editRevision:(original.editRevision||0)+1};let note=row.note;
 if(entry.field&&isCommentField(entry.field)&&Object.hasOwn(original,entry.field))next[entry.field]=text;
 if(commentId==='initial:work-note')note=text;
 const changed=await db.prepare('UPDATE cards SET data=?,note=? WHERE id=? AND data=? AND note=?').run(JSON.stringify(next),note,id,row.data,row.note);if(!changed.changes)return {status:409,error:'Rapporten ändrades samtidigt. Ladda om och försök igen.'};return {status:200,value:{...next,resolved:!!row.resolved,note}};
}
export async function assignReportOwner(db,id,body,actor,at=new Date().toISOString()){
 if(!hasPermission(actor,'assign'))return {status:403,error:'Åtkomst saknas.'};if(typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>1000||body.ownerId!==null&&(typeof body.ownerId!=='string'||!await db.prepare("SELECT id FROM admins WHERE id=?").get(body.ownerId)))return {status:400,error:'Välj ett konto och ange orsak.'};
 const row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)return {status:404,error:'Rapporten finns inte längre.'};const original=JSON.parse(row.data);if(body.baseVersion!==(original.editRevision?'revision:'+original.editRevision:original.savedAt||''))return {status:409,error:'Rapporten har ändrats. Ladda om och försök igen.'};
 const next={...original,ownerId:body.ownerId,editRevision:(original.editRevision||0)+1,ownershipHistory:[...(original.ownershipHistory||[]),{from:original.ownerId||null,to:body.ownerId,by:actor.email,actorId:actor.id,at,reason:body.reason.trim()}]};
 const changed=await db.prepare('UPDATE cards SET data=? WHERE id=? AND data=?').run(JSON.stringify(next),id,row.data);return changed.changes?{status:200,value:{...next,resolved:!!row.resolved,note:row.note}}:{status:409,error:'Rapporten ändrades samtidigt.'};
}

export function reportReceivedTime(value){if(typeof value!=='string'||!value.trim())return null;try{return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(new Date(value))}catch{return null}}
