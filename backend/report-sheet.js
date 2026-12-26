import {hasPermission} from '../public/access.js';
import {validDate} from '../public/meter.js';
// Isolated report module. Never initializes/migrates storage during a request.
import {deviationSummary,deviations,commentDeviation} from '../public/deviations.js';
import {correctReport,reportVersion,reportFields} from '../public/report-edit.js';
import {projectReports,referenceConflict,reportView} from '../public/recurring.js';
import {reportComments} from '../public/comment-history.js';
const failure=(status,message)=>Object.assign(new Error(message),{status});
export const sheetEnabled=env=>env?.REPORT_SHEET_ENABLED==='true';
export const sheetCapabilities=(user,env)=>({enabled:sheetEnabled(env)&&hasPermission(user,'sheet'),level:sheetEnabled(env)&&hasPermission(user,'sheet')?'admin':'none'});
const unpack=r=>({...JSON.parse(r.data),id:r.id,resolved:!!r.resolved,note:r.note});
const path=(field,tail='')=>`'$.'||json_quote(${field})${tail?`||'.${tail}'`:''}`;
// Mirrors deviations(): only inspection answer keys (never comments) are issues.
const question=`(((lower(j.key) GLOB 'q_*' OR lower(j.key) GLOB 'e_*') AND length(j.key)>2 AND substr(j.key,3) NOT GLOB '*[^a-fA-F0-9-]*') OR ${['daily','week','extra','light'].map(p=>`(j.key GLOB '${p}[0-9]*' AND substr(j.key,${p.length+1}) NOT GLOB '*[^0-9]*')`).join(' OR ')})`;
const isIssue=`((${question} AND j.value IN ('Avvikelse','Skall repareras','Skall bytas','Fel','Åtgärdat')) OR (j.key='alcohol' AND j.value IN ('Service','Annat')) OR (j.key='carStatus' AND j.value='Fel' AND NOT EXISTS(SELECT 1 FROM json_each(c.data) lights WHERE lights.value IN ('Avvikelse','Skall repareras','Skall bytas','Fel','Åtgärdat') AND ((lights.key GLOB 'light[0-9]*' AND substr(lights.key,6) NOT GLOB '*[^0-9]*') OR EXISTS(SELECT 1 FROM json_each(c.data,'$.snapshot.sections') s,json_each(s.value,'$.questions') q WHERE json_extract(s.value,'$.type')='vehicleStatus' AND json_extract(q.value,'$.id')=lights.key)))))`;
const ref=`json_extract(c.data,'$.deviationReferences.'||json_quote(j.key))`;
const sourceField=`coalesce(json_extract(${ref},'$.field'),j.key)`;
const state=`CASE WHEN ${ref} IS NOT NULL THEN CASE WHEN o.id IS NULL THEN coalesce(json_extract(${ref},'$.statusAtReport'),'open') ELSE coalesce(json_extract(o.data,'$.deviationStates.'||json_quote(${sourceField})||'.status'),CASE WHEN o.resolved OR json_extract(o.data,${path(sourceField)})='Åtgärdat' THEN 'resolved' ELSE 'open' END) END ELSE coalesce(json_extract(c.data,'$.deviationStates.'||json_quote(j.key)||'.status'),CASE WHEN c.resolved OR j.value='Åtgärdat' THEN 'resolved' ELSE 'open' END) END`;
const base=`WITH issue AS (SELECT c.id,${state} AS status FROM cards c,json_each(c.data) j LEFT JOIN cards o ON o.id=json_extract(${ref},'$.cardId') WHERE ${isIssue}),counts AS (SELECT id,count(*) AS faults,sum(status='open') AS open,sum(status='in_progress') AS progress,sum(status='resolved') AS fixed FROM issue GROUP BY id),r AS (SELECT c.id,c.created,json_extract(c.data,'$.date') AS date,json_extract(c.data,'$.vehicle') AS vehicle,coalesce(json_extract(c.data,'$.snapshot.vehicle[1]'),json_extract(c.data,'$.vehicle')) AS machine,coalesce(json_extract(c.data,'$.snapshot.name'),CASE WHEN json_extract(c.data,'$.name')='Övrigt' THEN json_extract(c.data,'$.otherName') ELSE json_extract(c.data,'$.name') END,'') AS driver,CASE WHEN json_extract(c.data,'$.meterOnly') THEN 'meter' WHEN json_extract(c.data,'$.service') THEN 'service' WHEN json_extract(c.data,'$.weekly') THEN 'weekly' ELSE 'daily' END AS type,coalesce(n.faults,0) AS faults,coalesce(n.open,0) AS open,coalesce(n.progress,0) AS progress,coalesce(n.fixed,0) AS fixed,json_extract(c.data,'$.reading') AS reading,json_extract(c.data,'$.unit') AS unit FROM cards c LEFT JOIN counts n ON n.id=c.id)`;
const plain=base.slice(base.indexOf('SELECT c.id,c.created')).replace(/coalesce\(n\.faults,0\) AS faults,coalesce\(n\.open,0\) AS open,coalesce\(n\.progress,0\) AS progress,coalesce\(n\.fixed,0\) AS fixed,/, '').replace(' LEFT JOIN counts n ON n.id=c.id)', '');
const sorts=new Set(['created','date','machine','driver','type','faults']);
const groups={machine:'machine',date:'date',week:"strftime('%Y',date(date,'-3 days','weekday 4'))||'-W'||printf('%02d',(cast(strftime('%j',date(date,'-3 days','weekday 4')) AS integer)-1)/7+1)",month:'substr(date,1,7)',driver:'driver'};
function queryOptions(p){
 const params=[],terms=[];const add=(sql,value)=>{terms.push(sql);params.push(value)};
 for(const key of ['from','to'])if(p.get(key)){if(!validDate(p.get(key)))throw failure(400,'Ogiltigt datum.');add(`date ${key==='from'?'>=':'<='} ?`,p.get(key))}
 if(p.get('from')&&p.get('to')&&p.get('from')>p.get('to'))throw failure(400,'Fråndatum ligger efter tilldatum.');
 for(const key of ['vehicle','driver','type'])if(p.get(key)){if(p.get(key).length>150)throw failure(400,'För långt filter.');add(key+' = ?',p.get(key))}
 const status=p.get('status')||'';if(status){const filters={open:'open > 0',in_progress:'progress > 0',resolved:'faults > 0 AND fixed = faults',clear:'faults = 0'};if(!filters[status])throw failure(400,'Ogiltig status.');terms.push('('+filters[status]+')')}
 const search=p.get('q')?.trim();if(search){if(search.length>150)throw failure(400,'Söktexten är för lång.');const like='%'+search.replace(/[\\%_]/g,'\\$&')+'%';terms.push("(machine LIKE ? ESCAPE '\\' OR driver LIKE ? ESCAPE '\\' OR id LIKE ? ESCAPE '\\' OR id IN (SELECT id FROM cards WHERE data LIKE ? ESCAPE '\\'))");params.push(like,like,like,like)}
 const sort=p.get('sort')||'created',direction=p.get('direction')||'desc';if(!sorts.has(sort)||!['asc','desc'].includes(direction))throw failure(400,'Ogiltig sortering.');
 const limit=Number(p.get('limit')||50);if(!Number.isInteger(limit)||limit<1||limit>100)throw failure(400,'Ogiltig sidstorlek.');
 const cursor=p.get('cursor');if(cursor){let c;try{c=JSON.parse(cursor)}catch{throw failure(400,'Ogiltig sidmarkör.')};if(!Array.isArray(c)||c.length!==2||typeof c[1]!=='string'||c[1].length>100||!['string','number'].includes(typeof c[0])||(typeof c[0]==='number'&&!Number.isFinite(c[0]))||(typeof c[0]==='string'&&c[0].length>1000))throw failure(400,'Ogiltig sidmarkör.');terms.push(`(${sort} ${direction==='asc'?'>':'<'} ? OR (${sort} = ? AND id ${direction==='asc'?'>':'<'} ?))`);params.push(c[0],c[0],c[1])}
 return {params,where:terms.length?' WHERE '+terms.join(' AND '):'',sort,direction,limit};
}
async function exportViews(db,raw){
 const ids=raw.map(r=>r.id),roots=[...new Set(raw.flatMap(r=>Object.values(JSON.parse(r.data).deviationReferences||{}).map(x=>x.cardId)))],extra=[];
 for(let i=0;i<roots.length;i+=80){const part=roots.slice(i,i+80);extra.push(...await db.prepare(`SELECT * FROM cards WHERE id IN (${part.map(()=>'?').join(',')})`).all(...part))}
 const related=await db.prepare(`SELECT c.* FROM cards c WHERE EXISTS(SELECT 1 FROM json_each(c.data,'$.deviationReferences') ref WHERE json_extract(ref.value,'$.cardId') IN (${ids.map(()=>'?').join(',')})) LIMIT 501`).all(...ids);
 if(related.length>500)throw failure(400,'Urvalet har för många hänvisande rapporter för en exportbatch. Begränsa urvalet.');
 return projectReports([...new Map([...raw,...extra,...related].map(r=>[r.id,unpack(r)])).values()]);
}
// At most one batch read for visible reports and one aggregate for linked follow-up comments.
async function commentCounts(db,rows){
 if(!rows.length)return;const ids=rows.map(r=>r.id),raw=await db.prepare(`SELECT id,data,resolved,note FROM cards WHERE id IN (${ids.map(()=>'?').join(',')})`).all(...ids),counts=new Map(),targets=[];
 for(const row of raw){const card=unpack(row);counts.set(row.id,reportComments(card).length);for(const issue of deviations(card))if(!issue.reference)targets.push({cardId:row.id,field:issue.id})}
 if(targets.length){const validChild=isIssue.replaceAll('j.key','ref.key').replaceAll('j.value',"json_extract(c.data,'$.'||json_quote(ref.key))");const linked=await db.prepare(`WITH targets AS (SELECT json_extract(value,'$.cardId') AS cardId,json_extract(value,'$.field') AS field FROM json_each(?)) SELECT t.cardId AS id,count(*) AS total FROM cards c JOIN json_each(c.data,'$.deviationReferences') ref JOIN targets t ON t.cardId=json_extract(ref.value,'$.cardId') AND t.field=json_extract(ref.value,'$.field') JOIN json_each(c.data,'$.commentLog') entry ON json_extract(entry.value,'$.deviationId')=ref.key OR json_extract(entry.value,'$.field')='note_'||ref.key WHERE json_type(c.data,'$.commentLog')='array' AND ${validChild} GROUP BY t.cardId`).all(JSON.stringify(targets));for(const row of linked)counts.set(row.id,(counts.get(row.id)||0)+Number(row.total))}
 for(const row of rows)row.comments=counts.get(row.id)||0;
}
function commentRows(card){
 const issues=deviations(card);return reportComments(card).map((entry,index)=>({...entry,index,status:issues.find(d=>d.id===commentDeviation(card,entry))?.status||null})).sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0)||b.index-a.index).map(({index,...entry})=>entry);
}
export async function sheetRoute({db,atomic,user,env,url,method,body,config}){
 if(!sheetEnabled(env))return {status:404,value:{error:'Fliken är avstängd.'}};
 if(!hasPermission(user,'sheet'))return {status:403,value:{error:'Endast Admin och Superadmin har åtkomst.'}};
 try{
 const path=url.pathname.slice('/api/report-sheet'.length),p=url.searchParams;
 if(path===''&&method==='GET'){
  const q=queryOptions(p),fast=!p.get('status')&&q.sort!=='faults';
  let sql,params;
  if(fast){const candidates=`SELECT * FROM cards WHERE id IN (SELECT id FROM (${plain}) r${q.where} ORDER BY ${q.sort} ${q.direction},id ${q.direction} LIMIT ?)`;sql=base.replaceAll('FROM cards c','FROM candidates c').replace('WITH issue AS',`WITH candidates AS (${candidates}),issue AS`)+` SELECT * FROM r ORDER BY ${q.sort} ${q.direction},id ${q.direction}`;params=[...q.params,q.limit+1]}else{sql=`${base} SELECT * FROM r${q.where} ORDER BY ${q.sort} ${q.direction},id ${q.direction} LIMIT ?`;params=[...q.params,q.limit+1]}
  const rows=await db.prepare(sql).all(...params),more=rows.length>q.limit;if(more)rows.pop();const last=rows.at(-1);
  if(p.get('export')==='1'&&rows.length){const placeholders=rows.map(()=>'?').join(',');const raw=await db.prepare(`SELECT * FROM cards WHERE id IN (${placeholders})`).all(...rows.map(r=>r.id));const views=await exportViews(db,raw);const byId=new Map(views.map(c=>[c.id,c]));return {status:200,value:{rows:rows.map(r=>byId.get(r.id)),cursor:more?JSON.stringify([last[q.sort],last.id]):null}}}
  let total;
  if(p.get('total')==='1'){const all=new URLSearchParams(p);all.delete('cursor');const count=queryOptions(all),sql=p.get('status')?`${base} SELECT count(*) AS total FROM r${count.where}`:`SELECT count(*) AS total FROM (${plain}) r${count.where}`;total=Number((await db.prepare(sql).get(...count.params)).total)}
  await commentCounts(db,rows);return {status:200,value:{rows,cursor:more?JSON.stringify([last[q.sort],last.id]):null,...(total===undefined?{}:{total})}};
 }
 if(path==='/summary'&&method==='GET'){
  if(p.has('cursor'))throw failure(400,'Sammanställningen får inte ha sidmarkör.');const q=queryOptions(p),group=p.get('group')||'',expr=groups[group];if(group&&!expr)throw failure(400,'Ogiltig gruppering.');const rows=await db.prepare(`${base} SELECT ${expr?expr+" AS label,":""}count(*) AS reports,sum(faults) AS faults,sum(open) AS open,sum(progress) AS progress,sum(fixed) AS fixed FROM r${q.where}${expr?' GROUP BY '+expr:''} ORDER BY 1 LIMIT 501`).all(...q.params);return {status:200,value:{rows:rows.slice(0,500),truncated:rows.length>500}};
 }
 const match=path.match(/^\/([a-f0-9-]{36})(?:\/(history|restore|comments))?$/i);if(!match)throw failure(404,'Hittades inte.');
 const id=match[1],row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)throw failure(404,'Rapporten finns inte.');
 if(method==='GET'&&match[2]==='comments'){
  const preview=p.get('preview')==='1',offset=Number(p.get('offset')||0);if(!Number.isInteger(offset)||offset<0||offset>100000)throw failure(400,'Ogiltig kommentarsida.');
  const card=await reportView(db,id),entries=commentRows(card),limit=preview?1:100,start=preview?0:offset,items=entries.slice(start,start+limit).map(entry=>({id:entry.id,text:preview?Array.from(entry.text||'').slice(0,240).join(''):entry.text,by:entry.by||'',at:entry.at||null,label:entry.label||'Kommentar',status:entry.status}));
  return {status:200,value:{total:entries.length,rows:items,nextOffset:!preview&&start+limit<entries.length?start+limit:null}};
 }
 if(method==='GET'&&match[2]==='history'){const history=await db.prepare('SELECT id,actor,at,reason,after_data FROM report_sheet_audit WHERE card_id=? ORDER BY at DESC,id DESC LIMIT 101').all(id);return {status:200,value:{rows:history.slice(0,100).map(h=>({...h,before_data:undefined,after_data:undefined,changes:JSON.parse(h.after_data).corrections?.at(-1)?.changes||{}})),more:history.length>100}}}
 if(method==='GET'&&!match[2]){const original=unpack(row);return {status:200,value:{report:await reportView(db,id),fields:reportFields(original,await config()),version:reportVersion(original)}}}
 if(method!=='PUT'||match[2]&&match[2]!=='restore')throw failure(405,'Metoden stöds inte.');
 if(!hasPermission(user,'correct'))throw failure(403,'Behörighet att rätta rapporter saknas.');const original=unpack(row);let input=body;
 if(match[2]==='restore'){
  const audit=await db.prepare('SELECT after_data FROM report_sheet_audit WHERE id=? AND card_id=?').get(body.auditId,id);if(!audit)throw failure(404,'Ändringen finns inte.');const change=JSON.parse(audit.after_data).corrections?.at(-1)?.changes||{};if(typeof body.field!=='string'||!Object.hasOwn(change,body.field))throw failure(400,'Välj ett ändrat fält.');input={fields:{[body.field]:String(change[body.field].from??'')},reason:body.reason,baseVersion:body.baseVersion};
 }
 const result=correctReport(original,input,await config(),user.email);if(result.error)throw failure(result.conflict?409:400,result.error);if(result.unchanged)return {status:200,value:original};if(await referenceConflict(db,id,result.value))throw failure(409,'Rapporten används av senare kontroller.');
 const next=result.value,auditId=crypto.randomUUID(),resolved=+deviationSummary(next).allResolved,data=JSON.stringify(next);
 const statements=[{sql:"INSERT INTO report_sheet_audit(id,card_id,actor,at,reason,before_data,after_data,before_resolved,after_resolved) SELECT ?,?,?,?,?,CASE WHEN EXISTS(SELECT 1 FROM report_sheet_audit WHERE card_id=?) THEN '{}' ELSE ? END,?,?,? FROM cards WHERE id=? AND data=? AND resolved=? AND note=?",params:[auditId,id,user.email,next.editedAt,input.reason,id,row.data,JSON.stringify({corrections:[next.corrections.at(-1)]}),row.resolved,resolved,id,row.data,row.resolved,row.note]},{sql:'UPDATE cards SET data=?,resolved=? WHERE id=? AND data=? AND resolved=? AND note=? AND EXISTS(SELECT 1 FROM report_sheet_audit WHERE id=?)',params:[data,resolved,id,row.data,row.resolved,row.note,auditId]}];
 const saved=await atomic(statements);if(!saved[0]||!saved[1])throw failure(409,'Rapporten ändrades samtidigt. Ladda om.');return {status:200,value:{...next,resolved:!!resolved,note:row.note}};
 }catch(error){if(error.status)return {status:error.status,value:{error:error.message}};throw error}
}
