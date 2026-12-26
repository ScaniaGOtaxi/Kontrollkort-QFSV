import {textLinks} from './text-links.js';
import {deviations,deviationStatuses} from './deviations.js';
import {reportComments,commentTime} from './comment-history.js';
import {daily,weekly,equipment} from './data.js';
export function cardLines(card,vehicles,{includeCommentHistory=true,includeDeviationStatus=true}={}){const v=card.snapshot?.vehicle||vehicles.find(v=>v[0]===card.vehicle)||[card.vehicle,card.vehicle,'','loader'],lines=['KONTROLLKORT QFSV',`${card.date} · ${card.snapshot?.name||(card.name==='Övrigt'?card.otherName:card.name)}`,`${v[1]} · ${v[2]}`];
 const add=(label,value)=>{if(value!==undefined&&value!=='')lines.push(`${label}: ${value}`)};
 const answer=(label,id)=>{add(label,card[id]||'Ej besvarat');if(card['note_'+id]||card[id+'_comment'])add('  Kommentar',card['note_'+id]||card[id+'_comment'])};
 const questions=items=>items.filter(q=>q.visible).forEach(q=>answer(q.text,q.id));
 const extra=()=>{const e=card.snapshot?.extraVehicle||vehicles.find(v=>v[0]===card.extra);if(e&&card.extra){lines.push(e[1]);if(card.snapshot?.equipmentQuestions)card.snapshot.equipmentQuestions.forEach(q=>answer(q.text,q.id));else (card.snapshot?.checks?.extra||equipment[e[0]]||equipment[e[3]]||[]).forEach((label,i)=>answer(label,'extra'+i));add('Kommentar',card.extraComment)}};
 if(card.meterPeriod)lines.push('Rapporteringsmånad: '+card.meterPeriod);
 const section=s=>{if(!s.visible||s.type==='weekly'&&!card.weekly||s.type==='equipment'&&!card.extra||s.type==='service'&&!card.service||s.type==='meter'&&!card.meter)return;
 lines.push('\n'+s.title);
 if(['daily','weekly','custom'].includes(s.type))questions(s.questions);
 if(s.type==='equipment')extra();
 if(s.type==='alcohol'){add('Status',card.alcohol);add('Kommentar',card.alcoholComment)}
 if(s.type==='vehicleStatus'){add('Status',card.carStatus);if(card.carStatus==='Fel')questions(s.questions);add('Beskrivning',card.carComment)}
 if(s.type==='service'){add('Typ',card.serviceType);add('Information',card.serviceComment)}
 if(s.type==='meter')add('Mätarställning',card.reading+' '+card.unit);
 };
 if(card.snapshot?.sections)card.snapshot.sections.forEach(section);else{
 (card.snapshot?.checks?.daily||daily(v)).forEach((label,i)=>answer(label,'daily'+i));
 if(card.weekly)(card.snapshot?.checks?.weekly||weekly(v)).forEach((label,i)=>answer(label,'week'+i));
 extra();add('Alkolås',card.alcohol);add('Kommentar alkolås',card.alcoholComment);add('Fordonsstatus',card.carStatus);
 if(card.carStatus==='Fel')['Lampor höger/vänster','Blinkers höger/vänster','Bromslampor','Reg.skyltsbelysning'].forEach((label,i)=>answer(label,'light'+i));
 add('Fordonsfel',card.carComment);if(card.service){add('Typ av arbete',card.serviceType);add('Information',card.serviceComment)}if(card.meter)add('Mätarställning',card.reading+' '+card.unit);
 }
 add('Övrigt',card.comment);const issues=includeDeviationStatus?deviations(card):[];if(issues.length){lines.push('\nAvvikelser – uppföljning');for(const issue of issues)add(issue.label,deviationStatuses[issue.status]+(issue.reference?' · Samma fel kvarstår från '+issue.reference.date+' · Ärende '+issue.reference.cardId:''))}const log=includeCommentHistory&&(card.savedAt||Array.isArray(card.commentLog))?reportComments(card):[];if(log.length){lines.push('\nKommentarshistorik');for(const entry of log){lines.push(commentTime(entry.at)+' · '+entry.by+' · '+entry.label);add('Kommentar',entry.text)}}return lines;
}

export function reportHtml(text){
 const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return String(text).split('\n').map(line=>{
 const match=line.match(/^(.*: )(Avvikelse|Skall repareras|Skall bytas|Fel|Åtgärdat|Service|Annat)$/);
 if(match&&(!['Service','Annat'].includes(match[2])||/^(Status|Alkolås|Fordonsstatus): /.test(line)))return `<span class="${match[2]==='Åtgärdat'?'report-resolved-line':'report-fault-line'}">${escape(match[1])}<strong class="report-fault-value">${escape(match[2])}</strong></span>`;
 const comment=line.match(/^(\s*(?:Kommentar(?: alkolås)?|Beskrivning|Fordonsfel|Information|Övrigt): )(.+)$/);
 if(comment&&comment[2].trim())return `<span class="report-comment-line"><span class="report-comment-marker" title="En kommentar finns. Avvikelsen är inte automatiskt åtgärdad.">${escape(comment[1].trim().replace(/:$/,''))}</span> ${textLinks(comment[2])}</span>`;
 return textLinks(line);
 }).join('\n');
}
