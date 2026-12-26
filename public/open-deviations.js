import {deviations} from './deviations.js';
import {projectReports} from './recurring.js';

// Identity is the original report + control point + vehicle, never the label.
// This keeps two genuinely separate faults on the same control point separate.
export function openDeviationGroups(reports,{vehicle='',status='all'}={}){
 const cards=projectReports(reports),byId=new Map(cards.map(c=>[c.id,c])),issues=new Map();
 const newest=[...cards].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.savedAt||'').localeCompare(String(a.savedAt||''))||String(a.id).localeCompare(String(b.id)));
 for(const card of newest){
  if(card.meterOnly)continue;
  for(const item of deviations(card)){
   const ref=item.reference,origin=ref?byId.get(ref.cardId):card;
   const original=origin?.vehicle===card.vehicle?deviations(origin).find(d=>d.id===(ref?.field||item.id)&&!d.reference):null;
   const report=original?origin:card,deviation=original||item;
   const key=JSON.stringify([card.vehicle,ref?.cardId||card.id,ref?.field||item.id]);
   if(issues.has(key))continue;
   // Store resolved identities too, so no stale repeat can reopen an original.
   issues.set(key,{key,vehicle:card.vehicle,report,deviation,originAvailable:!!original,originDate:origin?.date||ref?.date||card.date,originCardId:ref?.cardId||card.id});
  }
 }
 const groups=new Map();
 for(const issue of issues.values()){
  if(!['open','in_progress'].includes(issue.deviation.status)||vehicle&&issue.vehicle!==vehicle||status!=='all'&&issue.deviation.status!==status)continue;
  if(!groups.has(issue.vehicle))groups.set(issue.vehicle,{vehicle:issue.vehicle,issues:[]});
  groups.get(issue.vehicle).issues.push(issue);
 }
 for(const group of groups.values())group.issues.sort((a,b)=>String(a.originDate||'').localeCompare(String(b.originDate||''))||a.deviation.label.localeCompare(b.deviation.label,'sv')||a.key.localeCompare(b.key));
 return [...groups.values()];
}
