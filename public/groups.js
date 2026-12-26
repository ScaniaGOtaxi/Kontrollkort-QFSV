import {activeEquipment} from './equipment.js';
import {sectionsFor,questionsFor} from './forms.js';
import {daily,weekly,base,equipment} from './data.js';
export const menuOptions={daily:'Daglig tillsyn',weekly:'Veckokontroll',equipment:'Extrautrustning',alcohol:'Alkolås',vehicleStatus:'Fordonsstatus / belysning',service:'Service, reparation och inspektion',meter:'Mätarställning'};
const machine={equipmentRequired:false,daily:true,weekly:true,equipment:true,alcohol:false,vehicleStatus:false,service:true,meter:true};
const road={equipmentRequired:false,daily:false,weekly:false,equipment:true,alcohol:true,vehicleStatus:true,service:true,meter:true};
export const defaultGroups={hako:{name:'Sopmaskiner',...machine},tractor:{name:'Traktorer',...machine},loader:{name:'Hjullastare',...machine},forklift:{name:'Truckar',...machine},car:{name:'Bilar',...road},truck:{name:'Lastbilar',...road}};
export const groupsFor=config=>Object.fromEntries(Object.entries(defaultGroups).map(([id,rules])=>[id,{...rules,...config?.groups?.[id]}]));
export function rulesFor(vehicle,config){const rules={...(groupsFor(config)[vehicle?.[3]]||defaultGroups.loader)};if(vehicle)for(const section of sectionsFor(vehicle,config))if(section.type!=='custom'&&!section.visible)rules[section.type]=false;return rules}
export function validGroups(groups){return groups&&typeof groups==='object'&&!Array.isArray(groups)&&Object.keys(groups).length===Object.keys(defaultGroups).length&&Object.keys(groups).every(id=>{const g=groups[id];return Object.hasOwn(defaultGroups,id)&&g&&typeof g.name==='string'&&g.name.trim().length>0&&g.name.length<=100&&Object.keys(g).every(key=>key==='name'||key==='equipmentRequired'||Object.hasOwn(menuOptions,key))&&Object.keys(menuOptions).every(key=>typeof g[key]==='boolean')&&(!Object.hasOwn(g,'equipmentRequired')||typeof g.equipmentRequired==='boolean')&&(!g.equipmentRequired||g.equipment)})}
export function equipmentSelectionError(card,vehicle,config){if(card.meterOnly||!vehicle||!groupsFor(config)[vehicle[3]]?.equipmentRequired)return null;if(!rulesFor(vehicle,config).equipment)return 'Extrautrustning är dold för fordonsgruppen. Kontakta arbetsledningen.';const available=activeEquipment(vehicle,config);if(!available.length)return 'Ingen extrautrustning är tillgänglig för fordonet. Kontakta arbetsledningen.';return card.extra===vehicle[0]&&available.some(q=>['Utan anmärkning','Avvikelse','Skall repareras'].includes(card[q.id]))?null:'Kontrollera minst en extrautrustning innan du går vidare.'}

export const dailyFor=(vehicle,config)=>rulesFor(vehicle,config).daily?questionsFor(vehicle,config,'daily').map(q=>q.text):[];
export const weeklyFor=(vehicle,config)=>rulesFor(vehicle,config).weekly?questionsFor(vehicle,config,'weekly').map(q=>q.text):[];
export function cleanCard(input,vehicle,config){const card={...input},rules=rulesFor(vehicle,config);if(Array.isArray(config.equipmentCatalog))card.extra=vehicle[0];const drop=pattern=>Object.keys(card).filter(k=>pattern.test(k)).forEach(k=>delete card[k]);
 if(!rules.daily)drop(/^daily\d+$/);
 if(!rules.weekly){delete card.weekly;drop(/^week\d+$/)}
 if(!card.weekly)drop(/^week\d+$/);
 if(!rules.equipment){drop(/^extra(?:\d+|Comment)?$/);drop(/^e_/)}
 if(!rules.alcohol){delete card.alcohol;delete card.alcoholComment}
 if(!rules.vehicleStatus){delete card.carStatus;delete card.carComment;drop(/^light\d+$/)}
 if(card.carStatus!=='Fel'){delete card.carComment;drop(/^light\d+$/)}
 if(!rules.service){delete card.service;delete card.serviceType;delete card.serviceComment}
 if(!card.service){delete card.serviceType;delete card.serviceComment}
 if(!rules.meter){delete card.meter;delete card.reading;delete card.unit}
 if(!card.meter){delete card.reading;delete card.unit;delete card.meterPeriod}
 const sections=sectionsFor(vehicle,config);const allowed=new Set(sections.filter(s=>s.visible&&(s.type==='custom'||rules[s.type])&&(s.type!=='weekly'||card.weekly)&&(s.type!=='vehicleStatus'||card.carStatus==='Fel')).flatMap(s=>s.questions.filter(q=>q.visible).map(q=>q.id)));
 Object.keys(card).filter(k=>/^(?:daily|week|light)\d+$/.test(k)||k.startsWith('q_')).filter(k=>!k.endsWith('_comment')).forEach(k=>{if(!allowed.has(k))delete card[k]});
 const selected=config.vehicles.find(v=>v[0]===card.extra),equipmentIds=new Set(rules.equipment?activeEquipment(selected,config).map(q=>q.id):[]);
 Object.keys(card).filter(k=>/^extra\d+$/.test(k)||k.startsWith('e_')).filter(k=>!k.endsWith('_comment')).forEach(k=>{if(!equipmentIds.has(k)||card[k]==='')delete card[k]});
 if(![...equipmentIds].some(id=>Object.hasOwn(card,id))){delete card.extra;delete card.extraComment}
 Object.keys(card).filter(k=>k.startsWith('note_')||k.endsWith('_comment')).forEach(k=>{const id=k.startsWith('note_')?k.slice(5):k.slice(0,-8);if(!Object.hasOwn(card,id)||!allowed.has(id)&&!equipmentIds.has(id)||typeof card[k]!=='string'||!card[k].trim())delete card[k]});
 Object.keys(card).filter(key=>key.startsWith('repeat_')&&!['Avvikelse','Fel','Service','Annat'].includes(card[key.slice(7)])).forEach(key=>delete card[key]);
 return card;
}
export function snapshotFor(card,vehicle,config){const extra=config.vehicles.find(v=>v[0]===card.extra);return {vehicle:[...vehicle],name:card.name==='Övrigt'?card.otherName:card.name,group:{...rulesFor(vehicle,config)},sections:sectionsFor(vehicle,config).map(s=>({...s,visible:s.visible&&(s.type==='custom'||rulesFor(vehicle,config)[s.type]),questions:s.questions.map(q=>({...q}))})),equipmentQuestions:extra?activeEquipment(extra,config).filter(q=>Object.hasOwn(card,q.id)).map(q=>({...q})):[],checks:{daily:dailyFor(vehicle,config),weekly:weeklyFor(vehicle,config),extra:extra?activeEquipment(extra,config).filter(q=>Object.hasOwn(card,q.id)).map(q=>q.text):[]},extraVehicle:extra?[...extra]:null}}
