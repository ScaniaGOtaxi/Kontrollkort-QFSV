import {googleExport} from './google-export.js';
import {reportWorkbook} from './report-xlsx.js';
import {deviationSummary} from './deviations.js';
import {cardLines,reportHtml} from './card-report.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const faultCount=c=>deviationSummary(c).total;
const safeCsv=value=>{let text=String(value??'');if(/^[=+@\-\t\r\n]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"'};
export function reportText(card,vehicles){return [...cardLines(card,vehicles),'','Arbetsledningens uppföljning','Åtgärdsmarkerad: '+(deviationSummary(card).allResolved?'Ja':'Nej'),...(card.note?['Åtgärdsanteckning: '+card.note]:[])].join('\n')}
export function reportExport(cards,vehicles,format){
 if(format==='google')return {data:JSON.stringify(googleExport(cards)),type:'application/json;charset=utf-8',extension:'json',filenamePrefix:'qfsv-google'};
 if(format==='xlsx')return {data:reportWorkbook(cards,vehicles),type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',extension:'xlsx'};
 if(format==='json')return {data:JSON.stringify(cards,null,2),type:'application/json;charset=utf-8',extension:'json'};
 if(format==='text')return {data:cards.map(c=>reportText(c,vehicles)).join('\n\n'+'—'.repeat(40)+'\n\n'),type:'text/plain;charset=utf-8',extension:'txt'};
 if(format==='csv'){const rows=[['Datum','Förare','Fordon','Felantal','Åtgärdat','Åtgärdsanteckning','Registrering / maskinnummer','Mätarställning','Enhet','Fullständig rapport'],...cards.map(c=>{const v=c.snapshot?.vehicle||vehicles.find(v=>v[0]===c.vehicle)||[];return [c.date,c.snapshot?.name||(c.name==='Övrigt'?c.otherName:c.name),v[1]||c.vehicle,faultCount(c),deviationSummary(c).allResolved?'Ja':'Nej',c.note,v[2],c.meter?c.reading:'',c.meter?c.unit:'',reportText(c,vehicles)]})];return {data:'\uFEFF'+rows.map(row=>row.map(safeCsv).join(';')).join('\r\n'),type:'text/csv;charset=utf-8',extension:'csv'}};
 throw new Error('Välj ett giltigt exportformat.');
}
export function reportPrintHtml(cards,vehicles,stylesheet){return '<!doctype html><html lang="sv"><head><meta charset="utf-8"><title>QFSV – exporterade kontrollkort</title><link rel="stylesheet" href="'+escape(stylesheet)+'"></head><body><main><h1>QFSV – kontrollkort</h1><p>'+cards.length+' rapporter i urvalet</p>'+cards.map(c=>'<section class="panel history-print-card"><div class="summary">'+reportHtml(reportText(c,vehicles))+'</div></section>').join('')+'</main></body></html>'}
