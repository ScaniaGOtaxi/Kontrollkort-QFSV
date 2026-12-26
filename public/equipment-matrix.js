const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const same=(a,b)=>!a&&!b||JSON.stringify(a&&{id:a.id,text:a.text,visible:a.visible,vehicleIds:[...a.vehicleIds].sort()})===JSON.stringify(b&&{id:b.id,text:b.text,visible:b.visible,vehicleIds:[...b.vehicleIds].sort()});
export function mountEquipmentMatrix({host,config,state,load,save,onSaved}){
 let busy=false;const messages=new Map();
 const value=id=>state.drafts.get(id)?.value||state.saved.find(q=>q.id===id);
 const draft=id=>{if(!state.drafts.has(id)){const q=state.saved.find(q=>q.id===id);state.drafts.set(id,{base:structuredClone(q),value:structuredClone(q)})}return state.drafts.get(id)};
 const dirty=id=>{const d=state.drafts.get(id);return !!d&&!same(d.base,d.value)};
 const rows=()=>[...state.saved.map(q=>value(q.id)),...[...state.drafts.values()].filter(d=>!d.base).map(d=>d.value)];
 const update=id=>{const row=[...host.querySelectorAll('[data-equipment-row]')].find(r=>r.dataset.equipmentRow===id);if(!row)return;row.classList.toggle('equipment-row-dirty',dirty(id));row.querySelector('[data-equipment-save]').disabled=busy||!dirty(id);row.querySelector('[data-equipment-undo]').disabled=busy||!state.drafts.has(id)&&!state.editing.has(id);row.querySelector('[data-equipment-status]').textContent=messages.get(id)||(dirty(id)?'Osparade ändringar':'')};
 const draw=()=>{
  const items=rows();host.innerHTML=`<div class="actions equipment-matrix-toolbar"><button type="button" class="primary" data-create-equipment ${busy||items.length>=1000?'disabled':''}>+ Skapa utrustning</button><span class="sub">${items.length} utrustningar · ${config.vehicles.length} fordon</span></div><p class="sub">Markera vilka fordon som får använda utrustningen. Spara gäller bara den raden.</p><div class="equipment-matrix-scroll" role="region" aria-label="Utrustning och fordonskopplingar" tabindex="0"><table class="equipment-matrix" style="min-width:${440+config.vehicles.length*140}px"><caption class="sr-only">En utrustning per rad. Kryssa i fordon för att koppla utrustningen.</caption><thead><tr><th scope="col">Utrustning</th><th scope="col">Åtgärder</th><th scope="col">Visa för förare</th>${config.vehicles.map(v=>`<th scope="col"><span>${esc(v[1])}</span><small>${esc(v[2])}</small>${(config.hiddenVehicles||[]).includes(v[0])?'<small>Inaktivt fordon</small>':''}</th>`).join('')}</tr></thead><tbody>${items.map(q=>`<tr data-equipment-row="${esc(q.id)}"><th scope="row">${state.editing.has(q.id)?`<label class="field">Namn<input data-equipment-name value="${esc(q.text)}" maxlength="500" required></label>`:`<strong>${esc(q.text)}</strong>`}${!state.saved.some(s=>s.id===q.id)?'<small>Ny utrustning · inte sparad</small>':''}</th><td class="equipment-matrix-actions"><div><button type="button" data-equipment-edit>${state.editing.has(q.id)?'Klar':'Redigera'}</button><button type="button" class="primary" data-equipment-save>Spara</button><button type="button" data-equipment-undo>Ångra</button><button type="button" data-equipment-remove>Radera utrustning</button></div><p data-equipment-status role="status"></p></td><td><label class="equipment-matrix-check"><input type="checkbox" data-equipment-visible ${q.visible?'checked':''} aria-label="Visa ${esc(q.text)} för förare"></label></td>${config.vehicles.map(v=>`<td><label class="equipment-matrix-check"><input type="checkbox" data-equipment-link value="${esc(v[0])}" ${q.vehicleIds.includes(v[0])?'checked':''} aria-label="${esc(q.text)} – ${esc(v[1])}"></label></td>`).join('')}</tr>`).join('')||`<tr><td colspan="${3+config.vehicles.length}">Ingen extrautrustning registrerad. Välj Skapa utrustning för att börja.</td></tr>`}</tbody></table></div>`;
  host.querySelectorAll('[data-equipment-row]').forEach(row=>update(row.dataset.equipmentRow));if(busy)host.querySelectorAll('button,input').forEach(el=>el.disabled=true);
 };
 const commit=async(id,remove=false)=>{
  if(busy)return;const q=value(id),d=state.drafts.get(id),base=d?d.base:state.saved.find(q=>q.id===id);
  if(!remove&&(!q.text.trim()||q.text.length>500)){messages.set(id,'Ange ett namn på 1–500 tecken.');update(id);return}
  busy=true;messages.delete(id);draw();
  try{
   const fresh=await load();let catalog;
   if(Array.isArray(fresh.equipmentCatalog)){
    catalog=structuredClone(fresh.equipmentCatalog);const current=catalog.find(q=>q.id===id);
    if(!same(current,base))throw Error('Utrustningen har ändrats av någon annan. Ladda om sidan innan du sparar.');
   }else{
    if(!state.legacy||JSON.stringify(fresh.equipmentLists||{})!==state.legacy.lists||JSON.stringify(fresh.vehicles)!==state.legacy.vehicles)throw Error('Utrustningslistan har ändrats. Ladda om sidan innan du sparar.');
    catalog=structuredClone(state.saved);
   }
   if(remove)catalog=catalog.filter(q=>q.id!==id);
   else{const next={...structuredClone(q),text:q.text.trim()},index=catalog.findIndex(q=>q.id===id);if(index<0)catalog.push(next);else catalog[index]=next}
   await save(catalog);state.saved=structuredClone(catalog);state.legacy=null;state.drafts.delete(id);state.editing.delete(id);onSaved(catalog);
   messages.set(id,'Sparat.');host.closest('.equipment-catalog-editor').querySelector('[data-equipment-result]').textContent=remove?'Utrustningen har raderats. Tidigare kontrollrapporter finns kvar.':'Utrustning och fordonskopplingar har sparats.';
  }catch(error){messages.set(id,error.message)}finally{busy=false;draw()}
 };
 host.oninput=e=>{if(busy)return;const el=e.target,row=el.closest('[data-equipment-row]');if(!row)return;const id=row.dataset.equipmentRow,d=draft(id);messages.delete(id);if(el.matches('[data-equipment-name]'))d.value.text=el.value;else if(el.matches('[data-equipment-visible]'))d.value.visible=el.checked;else if(el.matches('[data-equipment-link]'))d.value.vehicleIds=el.checked?[...new Set([...d.value.vehicleIds,el.value])]:d.value.vehicleIds.filter(id=>id!==el.value);update(id)};
 host.onclick=e=>{const button=e.target.closest('button');if(!button||busy)return;
  if(button.matches('[data-create-equipment]')){const q={id:'e_'+crypto.randomUUID(),text:'Ny utrustning',visible:true,vehicleIds:[]};state.drafts.set(q.id,{base:null,value:q});state.editing.add(q.id);draw();host.querySelector('[data-equipment-row="'+q.id+'"] input[data-equipment-name]').focus();return}
  const row=button.closest('[data-equipment-row]');if(!row)return;const id=row.dataset.equipmentRow;
  if(button.matches('[data-equipment-edit]')){if(state.editing.has(id))state.editing.delete(id);else state.editing.add(id);draw();const next=host.querySelector('[data-equipment-row="'+id+'"]');(next.querySelector('[data-equipment-name]')||next.querySelector('[data-equipment-edit]')).focus({preventScroll:true})}
  if(button.matches('[data-equipment-undo]')){state.drafts.delete(id);state.editing.delete(id);messages.delete(id);draw()}
  if(button.matches('[data-equipment-save]'))void commit(id);
  if(button.matches('[data-equipment-remove]')){if(!state.saved.some(q=>q.id===id)){state.drafts.delete(id);state.editing.delete(id);draw();return}if(confirm('Radera utrustningen ”'+value(id).text+'” och alla dess fordonskopplingar? Tidigare kontrollrapporter påverkas inte. För att bara ta bort en koppling, avmarkera fordonet och välj Spara.'))void commit(id,true)}
 };
 draw();
}
