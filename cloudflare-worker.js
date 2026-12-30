import {deleteLinkedReport} from './backend/report-deletion.js';
import {adminFluidProfile,saveFluidProfile,loadFluidProfile} from './backend/fluids.js';
import {fluidEntity,publicFluidProfile,equipmentFluidImages} from './public/fluids.js';
import {saveAccountAccess} from './backend/account-access.js';
import {validMenuLayout} from './public/menu-layout.js';
import {openIssues,resolveRepeatInputs,projectReports,reportView,referenceConflict} from './public/recurring.js';
import {initializeDeviations,saveDeviationStatus,deviationSummary,deviations} from './public/deviations.js';
import {initialComments,addReportComment,editReportComment,assignReportOwner,saveReportFollowup} from './public/comment-history.js';
import {supabaseEnabled,supabaseAuth,sbIdentity,supabaseCookies,clearSupabaseCookies,authCookies,authRoute} from './supabase-auth.js';
import {accountRoles,canEdit,canFollowup,hasPermission,canAct} from './public/access.js';
import {correctReport} from './public/report-edit.js';
import {meterStatus,meterReportError,validSchedule,validReading,stockholmDate} from './public/meter.js';
import {modelImages,defaultModelImage,validImageLabels} from './public/vehicle-images.js';
import {normalizeFleet,vehicleUnit} from './public/fleet.js';
import {activeEquipment,validEquipment,validCatalog,equipmentFor,validEquipmentOrder} from './public/equipment.js';
import {sectionsFor,questionsFor,validSections,visibleQuestions} from './public/forms.js';
import {validGroups,rulesFor,dailyFor,weeklyFor,cleanCard,snapshotFor,equipmentSelectionError} from './public/groups.js';
import {daily,weekly,equipment,statuses} from './public/data.js';
import {hashPassword,verifyPassword,digest,randomToken,equalToken} from './cloudflare-auth.js';
import assets from './cloudflare-assets.js';
import {validContent,validateImage} from './public/content.js';
export function adaptD1(binding){return {prepare(sql){return {get:(...args)=>binding.prepare(sql).bind(...args).first(),all:async(...args)=>(await binding.prepare(sql).bind(...args).all()).results,run:async(...args)=>{const r=await binding.prepare(sql).bind(...args).run();return {changes:r.meta.changes}}}}}}
export async function handleApi(request,env){
 const db=adaptD1(env.DB),url=new URL(request.url),path=url.pathname;
 const headers=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
 const json=(status,data)=>new Response(JSON.stringify(data),{status,headers});
 const config=async()=>normalizeFleet(JSON.parse((await db.prepare('SELECT data FROM settings WHERE id=1').get()).data));
 try{

 if(!['GET','HEAD'].includes(request.method)&&request.headers.get('Origin')){const expected=url.origin;if(request.headers.get('Origin')!==expected)return json(403,{error:'Otillåtet ursprung.'})}
 let body={};if(!['GET','HEAD'].includes(request.method)){const reader=request.body?.getReader();let size=0,chunks=[];if(reader){while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>((path.startsWith('/api/images/')||path.startsWith('/api/fluid-images/')||path==='/api/equipment-catalog')?720000:65536)){await reader.cancel();return json(413,{error:'För stor begäran.'})}chunks.push(value)}}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}try{body=JSON.parse(new TextDecoder().decode(bytes)||'{}')}catch{return json(400,{error:'Ogiltig JSON.'})}if(!body||typeof body!=='object'||(Array.isArray(body)&&!path.startsWith('/api/forms/')&&!path.startsWith('/api/equipment/')&&path!=='/api/meter-schedule'&&path!=='/api/equipment-catalog'))return json(400,{error:'Ogiltig JSON.'})}

 const now=Date.now();(await db.prepare('DELETE FROM sessions WHERE expires<?').run(now));(await db.prepare('DELETE FROM attempts WHERE expires<?').run(now));
 const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)qfsv_session=([^;]+)/)?.[1];
 let admin=token?(await db.prepare('SELECT admins.id,admins.email,admins.role,sessions.expires FROM sessions JOIN admins ON admins.id=sessions.admin WHERE sessions.token=?').get(await digest(token))):null;

 if(admin){const access=await db.prepare('SELECT overrides FROM account_access WHERE admin_id=?').get(admin.id);admin.permissions=access?JSON.parse(access.overrides):null}
 const atomic=async statements=>(await env.DB.batch(statements.map(s=>env.DB.prepare(s.sql).bind(...s.params)))).map(r=>r.meta.changes);
 const sessionExpires=admin?.expires;if(admin)delete admin.expires;
 const authEnv=env,secure=true,cookie=request.headers.get('Cookie')||'',setCookies=values=>values.forEach(value=>headers.append('Set-Cookie',value));
 const authResult=await authRoute({path,method:request.method,body,db,env:authEnv,cookie,secure,json,setCookies,digest,now,ip:request.headers.get('CF-Connecting-IP')||'unknown',origin:url.origin});if(authResult)return authResult;
 if(path==='/api/setup'&&request.method==='POST'){
  if(!env.BOOTSTRAP_TOKEN||!await equalToken(String(body.token||''),env.BOOTSTRAP_TOKEN))return json(403,{error:'Ogiltig installationslänk.'});
  const email=String(body.email||'').trim().toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof body.password!=='string'||body.password.length<12||body.password.length>200)return json(400,{error:'Ange e-post och minst 12 tecken i lösenordet.'});
  const hash=await hashPassword(body.password);
  const result=await db.prepare('INSERT INTO admins(id,email,password,role) SELECT ?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM admins)').run(crypto.randomUUID(),email,hash,'superadmin');
  return json(result.changes?201:409,{ok:!!result.changes,error:result.changes?undefined:'Administratör finns redan. Logga in istället.'});
 }
 if(path.startsWith('/api/images/')&&request.method==='GET'){
  const id=path.split('/').pop();if(id!=='app-logo'&&!(await config()).vehicles.some(v=>v[0]===id))return json(404,{error:'Fordonet finns inte.'});
  const image=await db.prepare('SELECT type,data FROM images WHERE id=?').get(id),model=id==='app-logo'?null:defaultModelImage(id,await config()),asset=assets[model]||assets['/'+(id==='app-logo'?'brand-logo.webp':id+'.webp')];
  if(id!=='app-logo'&&!image&&model&&!assets[model]){try{const illustration=await fetch(model,{cf:{cacheTtl:86400,cacheEverything:true}});if(illustration.ok){return new Response(illustration.body,{headers:{'Content-Type':'image/png','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})}}catch(err){console.error(JSON.stringify({event:'model_image_fetch_failed',vehicle:id}))}}
  if(!image&&!asset)return json(404,{error:'Ingen bild ännu.'});
  return new Response(Uint8Array.from(atob(image?.data||asset.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':image?.type||asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
 }
 if(path==='/api/meter-status'&&request.method==='GET')return json(200,{today:stockholmDate(),rows:meterStatus(await config(),(await db.prepare("SELECT data FROM cards WHERE json_extract(data,'$.meter')=1").all()).map(r=>JSON.parse(r.data)))});
 if(path==='/api/open-deviations'&&request.method==='GET'){const cfg=await config(),id=url.searchParams.get('vehicle');if(!cfg.vehicles.some(v=>v[0]===id)||(cfg.hiddenVehicles||[]).includes(id))return json(400,{error:'Välj ett aktivt fordon.'});return json(200,await openIssues(db,id))}
 if(path==='/api/config'&&request.method==='GET')return json(200,await config());

 if(path==='/api/login'&&request.method==='POST'){
 if(typeof body.password!=='string'||body.password.length>200)return json(400,{error:'Ogiltiga inloggningsuppgifter.'});
 const email=String(body.email||'').toLowerCase().trim(),ip=request.headers.get('CF-Connecting-IP')||'unknown',keys=['ip:'+ip,'email:'+email];
 if((await Promise.all(keys.map(async k=>(await db.prepare('SELECT count FROM attempts WHERE key=?').get(k))?.count||0))).some(n=>n>=10))return json(429,{error:'För många försök. Vänta 15 minuter.'});
 for(const k of keys)(await db.prepare('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(k,now+900000));
 const user=(await db.prepare('SELECT * FROM admins WHERE email=?').get(email));
 let sbSession;if(supabaseEnabled(authEnv)){try{sbSession=await supabaseAuth(authEnv).login(user,body.password,verifyPassword);if(user.password!==sbIdentity(sbSession.user)){await db.prepare('UPDATE admins SET password=? WHERE id=?').run(sbIdentity(sbSession.user),user.id);await db.prepare('DELETE FROM sessions WHERE admin=?').run(user.id)}}catch(err){return json(err.status||503,{error:err.message})}}else if(user?.password.startsWith('supabase:')||!await verifyPassword(body.password,user?.password||'dummy:'+ '00'.repeat(32)))return json(401,{error:'Fel e-post eller lösenord.'});
 const sessionSeconds=body.remember===true?30*24*3600:8*3600;const value=randomToken();(await db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(await digest(value),user.id,now+sessionSeconds*1000));
 setCookies([`qfsv_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionSeconds}; Secure`,...(sbSession?supabaseCookies(sbSession,secure,sessionSeconds):clearSupabaseCookies(secure))]);return json(200,{email:user.email});
 }
 if(admin){const identity=await db.prepare('SELECT password,email FROM admins WHERE id=?').get(admin.id);if(identity?.password.startsWith('supabase:')){if(!supabaseEnabled(authEnv))return json(503,{error:'Inloggningstjänsten saknar konfiguration.'});try{const verified=await supabaseAuth(authEnv).verify(cookie,identity);if(verified.session)setCookies(supabaseCookies(verified.session,secure,(sessionExpires-now)/1000));admin.authProvider='supabase'}catch(err){return json(err.status||503,{error:err.message})}}else admin.authProvider='local'}
 if(path==='/api/cards'&&request.method==='POST'){
 if(body.requireAccount===true&&!admin)return json(401,{error:'Logga in igen innan du skickar din rapport.'});
 const cfg=await config(),v=cfg.vehicles.find(v=>v[0]===body.vehicle),c=v?cleanCard(body,v,cfg):body,name=c.name==='Övrigt'?c.otherName:c.name;
 for(const key of ['ownerId','requireAccount','ownershipHistory','commentLog','commentEdits','deviationStates','deviationEvents','editRevision','corrections','linkedDeviationStates','authorId'])delete c[key];
 if(Object.hasOwn(body,'meterOnly')&&typeof body.meterOnly!=='boolean')return json(400,{error:'Ogiltig rapporttyp.'});
 if(body.meterOnly===true){for(const k of Object.keys(c))if(!['id','vehicle','date','name','otherName','meterOnly','meter','meterPeriod','reading','unit'].includes(k))delete c[k]}
 if(!v||!cfg.names.includes(c.name)||(cfg.hiddenNames||[]).includes(c.name)||typeof name!=='string'||!name.trim()||name.length>100||!/^\d{4}-\d{2}-\d{2}$/.test(c.date)||!Number.isFinite(Date.parse(c.date)))return json(400,{error:'Kontrollera fordon, förare och datum.'});
 if((cfg.hiddenVehicles||[]).includes(c.vehicle)||(c.extra&&(cfg.hiddenVehicles||[]).includes(c.extra)))return json(400,{error:'Fordonet är dolt och kan inte användas för nya kontroller. Välj ett aktivt fordon.'});
 if(c.meter){const unit=vehicleUnit(v,cfg);if(c.unit!==undefined&&c.unit!==unit)return json(400,{error:'Fordonets mätarställning ska rapporteras i '+unit+'.'});c.unit=unit}
 const rules=rulesFor(v,cfg);
 const checks=[...(rules.daily?questionsFor(v,cfg,'daily'):[]).map(q=>[q.id,[...statuses,'Avvikelse']]),...(c.weekly?questionsFor(v,cfg,'weekly').map(q=>[q.id,[...statuses,'Avvikelse']]):[])];
 const extra=cfg.vehicles.find(v=>v[0]===c.extra);if(c.extra&&!extra)return json(400,{error:'Okänd extrautrustning.'});
 if(extra)checks.push(...activeEquipment(extra,cfg).filter(q=>Object.hasOwn(c,q.id)).map(q=>[q.id,[...statuses.slice(0,2),'Avvikelse']]));
 if(rules.alcohol)checks.push(['alcohol',['OK','Service','Ej monterad','Annat']]);
 if(rules.vehicleStatus){checks.push(['carStatus',['OK','Fel']]);if(c.carStatus==='Fel')checks.push(...questionsFor(v,cfg,'vehicleStatus').filter(q=>Object.hasOwn(c,q.id)).map(q=>[q.id,['OK','Fel','Utan anmärkning','Avvikelse']]))}
 if(c.meterOnly)checks.length=0;
 const sections=sectionsFor(v,cfg);for(const section of sections)if(!c.meterOnly&&section.type==='custom'&&section.visible)checks.push(...visibleQuestions(section).map(q=>[q.id,[...statuses,'Avvikelse']]));
 if(checks.some(([k,values])=>!values.includes(c[k])))return json(400,{error:'Alla kontrollpunkter måste besvaras.'});
 const equipmentError=equipmentSelectionError(c,v,cfg);if(equipmentError)return json(400,{error:equipmentError});
 if(typeof c.id==='string'&&/^[a-f0-9-]{36}$/i.test(c.id)&&Object.keys(c).some(k=>k.startsWith('repeat_'))){const previous=await db.prepare('SELECT data FROM cards WHERE id=?').get(c.id);if(previous){const saved=JSON.parse(previous.data);if(saved.ownerId&&saved.ownerId!==admin?.id)return json(409,{error:'Rapport-ID används redan av ett annat konto.'});return json(200,{id:saved.id,savedAt:saved.savedAt,commentLog:saved.commentLog,deviationStates:saved.deviationStates,inspectionVersion:saved.inspectionVersion,deviationReferences:saved.deviationReferences,resolved:saved.resolved})}}
 const repeated=await resolveRepeatInputs(db,c);if(repeated.error)return json(409,{error:repeated.error});
 const required=[...(checks.some(([k])=>(k.startsWith('extra')||k.startsWith('e_'))&&c[k]==='Skall repareras')?['extraComment']:[]),...(['Service','Annat'].includes(c.alcohol)?['alcoholComment']:[]),...(c.carStatus==='Fel'&&!questionsFor(v,cfg,'vehicleStatus').some(q=>['Fel','Avvikelse'].includes(c[q.id]))?['carComment']:[]),...(c.service?['serviceComment']:[])];
 for(const [key] of checks)if(c[key]==='Avvikelse')required.push('note_'+key);
 if(required.some(k=>typeof c[k]!=='string'||!c[k].trim())||(c.service&&!['Service','Inspektion','Reparation'].includes(c.serviceType))||(c.meter&&!validReading(c)))return json(400,{error:'Kommentar, service eller mätarställning saknas.'});
 if(Object.values(c).some(v=>!['string','boolean'].includes(typeof v))||Object.values(c).some(v=>typeof v==='string'&&v.length>5000))return json(400,{error:'Ogiltigt kontrollkort.'});
 const id=c.id;if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id))return json(400,{error:'Ogiltigt kortnummer.'});
 const meterError=meterReportError(c,cfg,(await db.prepare("SELECT data FROM cards WHERE json_extract(data,'$.meter')=1").all()).map(r=>JSON.parse(r.data)));if(meterError)return json(400,{error:meterError});
 const snapshot={...snapshotFor(c,v,cfg),name:name.trim()};if(c.meterOnly)snapshot.sections=snapshot.sections.filter(s=>s.type==='meter');const card={...c,snapshot,savedAt:new Date().toISOString(),...(admin?{ownerId:admin.id}:{})};initializeDeviations(card);card.deviationReferences=repeated.references;if(Object.keys(repeated.references).some(field=>!deviations(card).some(d=>d.id===field)))return json(400,{error:'Hänvisningen måste höra till en avvikelse i dagens kontroll.'});card.commentLog=initialComments(card,card.savedAt,snapshot.name).map(entry=>({...entry,...(admin?{authorId:admin.id}:{})}));
 const prev=(await db.prepare('SELECT data FROM cards WHERE id=?').get(id));if(prev){const saved=JSON.parse(prev.data);if(saved.ownerId&&saved.ownerId!==admin?.id)return json(409,{error:'Rapport-ID används redan av ett annat konto.'});return json(200,{id,savedAt:saved.savedAt,commentLog:saved.commentLog,deviationStates:saved.deviationStates,inspectionVersion:saved.inspectionVersion,deviationReferences:saved.deviationReferences,resolved:saved.resolved})}
 const throttle='submit:'+(request.headers.get('CF-Connecting-IP')||'unknown');if(((await db.prepare('SELECT count FROM attempts WHERE key=?').get(throttle))?.count||0)>=60)return json(429,{error:'För många inskick. Försök igen senare.'});
 (await db.prepare('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(throttle,now+600000));
 (await db.prepare('INSERT INTO cards(id,data,created) VALUES(?,?,?)').run(id,JSON.stringify(card),card.savedAt));return json(201,{id,savedAt:card.savedAt,commentLog:card.commentLog,deviationStates:card.deviationStates,inspectionVersion:card.inspectionVersion,deviationReferences:card.deviationReferences,resolved:false});
 }
 if(!admin)return json(401,{error:'Logga in som administratör.'});
 if(path.startsWith('/api/fluids/')&&request.method==='GET'){if(!hasPermission(admin,'fluids'))return json(403,{error:'Behörighet för Oljor & vätskor saknas.'});const id=decodeURIComponent(path.split('/').pop()),cfg=await config(),entity=fluidEntity(cfg,id);if(!entity||entity.hidden)return json(404,{error:'Fordonet eller utrustningen visas inte för nya kontroller.'});const profile=publicFluidProfile(cfg,id,await loadFluidProfile(db,id));return json(200,profile)}
 if(path.startsWith('/api/fluid-images/')&&request.method==='GET'){if(!hasPermission(admin,'fluids'))return json(403,{error:'Behörighet för Oljor & vätskor saknas.'});const id=decodeURIComponent(path.split('/').pop()),entity=fluidEntity(await config(),id);if(!entity)return json(404,{error:'Fordonet eller utrustningen finns inte.'});if(entity.type==='vehicle')return handleApi(new Request(new URL('/api/images/'+encodeURIComponent(id),url),request),env);const image=await db.prepare('SELECT type,data FROM qfsv_fluid_images WHERE id=?').get(id),asset=assets[equipmentFluidImages[id]];if(!image&&!asset)return json(404,{error:'Ingen utrustningsbild ännu.'});return new Response(Uint8Array.from(atob(image?.data||asset.data),c=>c.charCodeAt(0)),{headers:{'Content-Type':image?.type||asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})}
 if(path==='/api/report-sheet'||path.startsWith('/api/report-sheet/')){
  if(env.REPORT_SHEET_ENABLED!=='true')return json(404,{error:'Fliken är avstängd.'});
  if(!hasPermission(admin,'sheet'))return json(403,{error:'Åtkomst till rapportkalkylark saknas.'});
  const {sheetRoute}=await import('./backend/report-sheet.js');
  const atomic=async statements=>(await env.DB.batch(statements.map(s=>env.DB.prepare(s.sql).bind(...s.params)))).map(r=>r.meta.changes);
  const result=await sheetRoute({db,atomic,user:admin,env,url,method:request.method,body,config});return json(result.status,result.value);
 }


 if(path.startsWith('/api/fluid-profiles/')){if(!hasPermission(admin,'fluids'))return json(403,{error:'Behörighet för Oljor & vätskor saknas.'});if(request.method!=='GET'&&!hasPermission(admin,'settings'))return json(403,{error:'Behörighet för inställningar saknas.'});const id=decodeURIComponent(path.split('/').pop()),cfg=await config();if(request.method==='GET'){const profile=adminFluidProfile(cfg,id,await loadFluidProfile(db,id));return profile?json(200,profile):json(404,{error:'Fordonet eller utrustningen finns inte.'})}if(request.method==='PUT'){const result=await saveFluidProfile(db,cfg,id,body,admin);return json(result.status,result.error?{error:result.error}:result.value)}return json(405,{error:'Metoden stöds inte.'})}
 if(path.startsWith('/api/fluid-images/')&&request.method==='PUT'){if(!hasPermission(admin,'fluids'))return json(403,{error:'Behörighet för Oljor & vätskor saknas.'});if(!hasPermission(admin,'settings'))return json(403,{error:'Behörighet för inställningar saknas.'});const id=decodeURIComponent(path.split('/').pop()),entity=fluidEntity(await config(),id);if(entity?.type!=='equipment')return json(400,{error:'Befintliga fordonsbilder hanteras under Fordon & bilder.'});if(!validateImage(body))return json(400,{error:'Välj PNG, JPEG eller WebP på högst 500 kB.'});await db.prepare('INSERT INTO qfsv_fluid_images(id,type,data) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET type=excluded.type,data=excluded.data').run(id,body.type,body.data);return json(200,{ok:true})}
 if(path==='/api/auth/password'&&request.method==='POST'){
 if(!supabaseEnabled(authEnv)||admin.authProvider!=='supabase')return json(400,{error:'Logga ut och logga in med nuvarande lösenord för att aktivera Supabase först.'});if(typeof body.password!=='string'||body.password.length<12||body.password.length>200||typeof body.currentPassword!=='string'||body.currentPassword.length>200)return json(400,{error:'Ange nuvarande lösenord och ett nytt på 12–200 tecken.'});const attemptKey='password:'+admin.id;if(((await db.prepare('SELECT count FROM attempts WHERE key=?').get(attemptKey))?.count||0)>=10)return json(429,{error:'För många försök. Vänta 15 minuter.'});await db.prepare('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(attemptKey,now+900000);try{const identity=await db.prepare('SELECT * FROM admins WHERE id=?').get(admin.id),sb=supabaseAuth(authEnv),access=await sb.change(identity,body.currentPassword,body.password);await db.prepare('DELETE FROM sessions WHERE admin=?').run(admin.id);await sb.logout(access,'global');setCookies(['qfsv_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+(secure?'; Secure':''),...clearSupabaseCookies(secure)]);return json(200,{ok:true})}catch(err){return json(err.status||503,{error:err.message})}}
 if(path==='/api/menu-layout'&&request.method==='PUT'){
 if(!hasPermission(admin,'menu'))return json(403,{error:'Behörighet att ändra menyn saknas.'});
 if(!validMenuLayout(body))return json(400,{error:'Ogiltig menyordning.'});
 await db.prepare("UPDATE settings SET data=json_set(data,'$.menuLayout',json(?)) WHERE id=1").run(JSON.stringify(body));return json(200,{ok:true});
 }
 if(path.startsWith('/api/admins')&&admin.role!=='superadmin')return json(403,{error:'Endast Superadmin får hantera konton och roller.'});
 const ownAction=/^\/api\/cards\/[a-f0-9-]{36}\/(?:comments(?:\/[^/]+)?|deviations\/[a-z0-9_-]+)$/i.test(path)&&((request.method==='POST'&&path.endsWith('/comments'))||(request.method==='PUT'&&path.includes('/comments/'))||(request.method==='PATCH'&&path.includes('/deviations/')));
 if(ownAction){const row=await db.prepare('SELECT data FROM cards WHERE id=?').get(path.split('/')[3]);if(!row||!canAct(admin,path.includes('/deviations/')?'status':request.method==='PUT'?'edit-comment':'comment',JSON.parse(row.data)))return json(403,{error:'Du får bara följa upp dina egna rapporter.'})}
 if(path==='/api/report-owners'&&request.method==='GET'){if(!hasPermission(admin,'assign'))return json(403,{error:'Åtkomst saknas.'});return json(200,await db.prepare("SELECT id,email FROM admins ORDER BY email").all())}
 if(/^\/api\/cards\/[a-f0-9-]{36}\/owner$/i.test(path)&&request.method==='PATCH'){if(!hasPermission(admin,'assign'))return json(403,{error:'Behörighet att tilldela rapporter saknas.'});const result=await assignReportOwner(db,path.split('/')[3],body,admin);return json(result.status,result.error?{error:result.error}:result.value)}
 if(/^\/api\/cards\/[a-f0-9-]{36}\/comments\/[^/]+$/i.test(path)&&request.method==='PUT'){const result=await editReportComment(db,path.split('/')[3],decodeURIComponent(path.split('/')[5]),body,admin);return json(result.status,result.error?{error:result.error}:result.value)}
 const cardPath=/^\/api\/cards\/[a-f0-9-]{36}$/i.test(path);
 if((path==='/api/cards'||cardPath)&&request.method==='GET'&&!hasPermission(admin,'read'))return json(403,{error:'Läsbehörighet saknas.'});
 if(cardPath&&['PUT','DELETE','PATCH'].includes(request.method)){const key=request.method==='DELETE'?'delete':request.method==='PUT'?'correct':null;if(key?!hasPermission(admin,key):!canAct(admin,'status',{})||!canAct(admin,'comment',{}))return json(403,{error:'Behörighet för åtgärden saknas.'});}
 if(!['GET','HEAD'].includes(request.method)&&!cardPath&&!ownAction&&!path.startsWith('/api/admins')&&!['/api/logout','/api/auth/password'].includes(path)&&!hasPermission(admin,'settings'))return json(403,{error:'Behörighet för inställningar saknas.'});
 if(path.startsWith('/api/meter-schedule/')&&request.method==='PATCH'){
  const date=path.split('/').pop();if(typeof body.comment!=='string'||body.comment.length>1000)return json(400,{error:'Kommentaren får vara högst 1000 tecken.'});
  const cfg=await config();if(!(cfg.meterSchedule||[]).some(row=>row.date===date))return json(404,{error:'Datumet finns inte. Spara datumlistan först.'});
  cfg.meterSchedule=cfg.meterSchedule.map(row=>row.date===date?{...row,comment:body.comment.trim()}:row);await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path==='/api/meter-schedule'&&request.method==='PUT'){
  if(!validSchedule(body))return json(400,{error:'Ange giltiga datum och högst en sista arbetsdag per månad. Kommentar får vara högst 1000 tecken.'});
  const cfg=await config();cfg.meterSchedule=body.map(r=>({date:r.date,comment:r.comment.trim()})).sort((a,b)=>a.date.localeCompare(b.date));await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path==='/api/image-labels'&&request.method==='PUT'){
  if(!validImageLabels(body.labels))return json(400,{error:'Ange giltiga bildnamn med högst 150 tecken.'});
  const patch=Object.fromEntries(Object.entries(body.labels).map(([id,value])=>[id,value.trim()||null]));
  await db.prepare("UPDATE settings SET data=json_set(data,'$.imageLabels',json_patch(coalesce(json_extract(data,'$.imageLabels'),'{}'),json(?))) WHERE id=1").run(JSON.stringify(patch));return json(200,{ok:true});
 }
 if(path.startsWith('/api/image-defaults/')&&request.method==='PUT'){
  const cfg=await config(),id=path.split('/').pop();if(!cfg.vehicles.some(v=>v[0]===id))return json(404,{error:'Fordonet finns inte.'});
  if(typeof body.model!=='string'||body.model!==''&&!Object.hasOwn(modelImages,body.model))return json(400,{error:'Välj en tillgänglig standardbild.'});
  cfg.imageDefaults={...cfg.imageDefaults};if(body.model)cfg.imageDefaults[id]=body.model;else delete cfg.imageDefaults[id];await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path.startsWith('/api/equipment-order/')&&request.method==='PUT'){
  const id=path.split('/').pop(),row=await db.prepare('SELECT data FROM settings WHERE id=1').get(),cfg=normalizeFleet(JSON.parse(row.data)),vehicle=cfg.vehicles.find(v=>v[0]===id);if(!vehicle)return json(404,{error:'Fordonet finns inte.'});
  if(!validEquipmentOrder(body.ids,vehicle,cfg))return json(400,{error:'Ordningen måste innehålla fordonets utrustning exakt en gång.'});
  const current=equipmentFor(vehicle,cfg).map(q=>q.id);if(JSON.stringify(body.baseOrder)!==JSON.stringify(current))return json(409,{error:'Utrustningen eller ordningen har ändrats. Ladda om innan du ordnar på nytt.'});
  const saved=await db.prepare("UPDATE settings SET data=json_set(data,'$.equipmentOrder.'||json_quote(?),json(?)) WHERE id=1 AND data=?").run(id,JSON.stringify(body.ids),row.data);if(!saved.changes)return json(409,{error:'Inställningarna ändrades samtidigt. Ladda om och försök igen.'});return json(200,{ok:true});
 }
 if(path==='/api/equipment-catalog'&&request.method==='PUT'){
  const cfg=await config();if(!validCatalog(body,cfg.vehicles))return json(400,{error:'Kontrollera utrustning och fordonskopplingar. Högst 100 poster per fordon.'});
  cfg.equipmentCatalog=body;await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path.startsWith('/api/equipment/')&&request.method==='PUT'){
  const cfg=await config(),id=path.split('/').pop();if(!cfg.vehicles.some(v=>v[0]===id))return json(404,{error:'Fordonet finns inte.'});
  if(!validEquipment(body))return json(400,{error:'Kontrollera utrustningsnamnen. Högst 100 poster och 500 tecken per namn.'});
  cfg.equipmentLists={...cfg.equipmentLists,[id]:body};await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path.startsWith('/api/forms/')&&request.method==='PUT'){
  const group=path.split('/').pop();if(!['hako','tractor','loader','forklift','car','truck'].includes(group)||!validSections(body))return json(400,{error:'Kontrollera sektioner och frågor. Namn får inte vara tomma.'});
  const cfg=await config();cfg.forms={...cfg.forms,[group]:body};await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path==='/api/groups'&&request.method==='PUT'){
  if(!validGroups(body))return json(400,{error:'Kontrollera gruppernas namn och menyval.'});
  const cfg=await config();cfg.groups=Object.fromEntries(Object.entries(body).map(([id,g])=>[id,{...g,equipmentRequired:g.equipmentRequired??(g.equipment?!!cfg.groups?.[id]?.equipmentRequired:false)}]));await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path==='/api/content'&&request.method==='PUT'){
  if(!validContent(body))return json(400,{error:'Kontrollera sidtexterna. Varje text får vara högst 1000 tecken.'});
  const cfg=await config();cfg.content={...cfg.content,...body};await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify(cfg));return json(200,{ok:true});
 }
 if(path.startsWith('/api/images/')&&['PUT','DELETE'].includes(request.method)){
  const id=path.split('/').pop();if(id!=='app-logo'&&!(await config()).vehicles.some(v=>v[0]===id))return json(404,{error:'Fordonet finns inte.'});
  if(request.method==='DELETE'){await db.prepare('DELETE FROM images WHERE id=?').run(id);return json(200,{ok:true})}
  if(!validateImage(body))return json(400,{error:'Välj en PNG-, JPEG- eller WebP-bild på högst 500 kB.'});
  await db.prepare('INSERT INTO images VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET type=excluded.type,data=excluded.data').run(id,body.type,body.data);return json(200,{ok:true});
 }
 if(path==='/api/me'&&request.method==='GET')return json(200,env.REPORT_SHEET_ENABLED==='true'&&hasPermission(admin,'sheet')?{...admin,reportSheet:{enabled:true,level:'admin'}}:admin);
 if(/^\/api\/cards\/[a-f0-9-]{36}$/i.test(path)&&request.method==='GET'){const card=await reportView(db,path.split('/').pop());return card?json(200,card):json(404,{error:'Rapporten finns inte längre.'})}
 if(path==='/api/cards'&&request.method==='GET')return json(200,projectReports((await db.prepare('SELECT * FROM cards ORDER BY created DESC').all()).map(r=>({...JSON.parse(r.data),resolved:!!r.resolved,note:r.note}))));
 if(/^\/api\/cards\/[a-f0-9-]{36}\/deviations\/[a-z0-9_-]+$/i.test(path)&&request.method==='PATCH'){const result=await saveDeviationStatus(db,path.split('/')[3],path.split('/')[5],body,admin.email,new Date().toISOString(),admin);return json(result.status,result.error?{error:result.error}:result.value)}
 if(/^\/api\/cards\/[a-f0-9-]{36}\/comments$/i.test(path)&&request.method==='POST'){const result=await addReportComment(db,path.split('/')[3],body,admin.email,new Date().toISOString(),admin.id,admin);return json(result.status,result.error?{error:result.error}:result.value)}
 if(/^\/api\/cards\/[a-f0-9-]{36}$/i.test(path)&&request.method==='PUT'){const id=path.split('/').pop(),row=await db.prepare('SELECT * FROM cards WHERE id=?').get(id);if(!row)return json(404,{error:'Rapporten finns inte längre.'});const result=correctReport({...JSON.parse(row.data),resolved:!!row.resolved},body,await config(),admin.email);if(result.error)return json(result.conflict?409:400,{error:result.error});if(!result.unchanged&&await referenceConflict(db,id,result.value))return json(409,{error:'Avvikelsen används av senare kontroller. Behåll kontrollpunkten och ändra ärendets status i stället.'});if(!result.unchanged){const updated=await db.prepare('UPDATE cards SET data=?,resolved=? WHERE id=? AND data=? AND resolved=?').run(JSON.stringify(result.value),+deviationSummary(result.value).allResolved,id,row.data,row.resolved);if(!updated.changes)return json(409,{error:'Rapporten ändrades samtidigt. Ladda om och försök igen.'})}return json(200,{...result.value,resolved:result.unchanged?!!row.resolved:deviationSummary(result.value).allResolved,note:row.note})}
 if(/^\/api\/cards\/[a-f0-9-]{36}$/i.test(path)&&request.method==='DELETE'){const id=path.split('/').pop();if(body.confirmId!==id)return json(400,{error:'Bekräfta vilken rapport som ska raderas.'});if(await referenceConflict(db,id)){if(body.preserveLinked!==true)return json(409,{error:'Rapporten har kopplade fel. Öppna raderingsrutan igen för att bekräfta att felen ska bevaras i kvarvarande kontroller.'});if(!canEdit(admin))return json(403,{error:'Både Radera rapporter och Rätta rapporter krävs för att bevara kopplade fel vid radering.'});const result=await deleteLinkedReport(db,atomic,id,admin);return json(result.status,result.error?{error:result.error}:result.value)}const r=await db.prepare("DELETE FROM cards WHERE id=? AND NOT EXISTS(SELECT 1 FROM cards c,json_each(json_extract(c.data,'$.deviationReferences')) r WHERE json_extract(r.value,'$.cardId')=?)").run(id,id);return r.changes?json(200,{ok:true}):await db.prepare('SELECT id FROM cards WHERE id=?').get(id)?json(409,{error:'Rapporten har ändrats eller fått nya kopplingar. Öppna den igen innan du raderar.'}):json(404,{error:'Rapporten finns inte längre.'})}
 if(path.startsWith('/api/cards/')&&request.method==='PATCH'){const result=await saveReportFollowup(db,path.split('/').pop(),body,admin.email);return json(result.status,result.error?{error:result.error}:result.value)}
 if(path==='/api/config'&&request.method==='PUT'){
 const {names,vehicles}=body;if(!Array.isArray(names)||!names.length||names.length>200||names.some(n=>typeof n!=='string'||!n.trim()||n.length>100)||!names.includes('Övrigt')||new Set(names).size!==names.length||!Array.isArray(vehicles)||!vehicles.length||vehicles.length>200||new Set(vehicles.map(v=>v[0])).size!==vehicles.length||vehicles.some(v=>!Array.isArray(v)||v.length!==4||v.some(x=>typeof x!=='string'||!x.trim()||x.length>150)||!/^[a-z0-9-]+$/.test(v[0])||!['hako','tractor','loader','forklift','car','truck'].includes(v[3])))return json(400,{error:'Kontrollera förare och fordon. Övrigt måste finnas.'});
 const current=await config(),hiddenVehicles=body.hiddenVehicles===undefined?(current.hiddenVehicles||[]):body.hiddenVehicles;
 if(!Array.isArray(hiddenVehicles)||hiddenVehicles.some(id=>typeof id!=='string'||!vehicles.some(v=>v[0]===id))||new Set(hiddenVehicles).size!==hiddenVehicles.length)return json(400,{error:'Ogiltig lista över dolda fordon.'});
 const hiddenNames=body.hiddenNames===undefined?(current.hiddenNames||[]).filter(n=>names.includes(n)):body.hiddenNames;
 if(!Array.isArray(hiddenNames)||hiddenNames.some(n=>typeof n!=='string'||n==='Övrigt'||!names.includes(n))||new Set(hiddenNames).size!==hiddenNames.length)return json(400,{error:'Kontrollera dolda förare. Övrigt får inte döljas.'});
 const handedOverVehicles=body.handedOverVehicles===undefined?(current.handedOverVehicles||[]).filter(id=>hiddenVehicles.includes(id)):body.handedOverVehicles;
 if(!Array.isArray(handedOverVehicles)||handedOverVehicles.some(id=>typeof id!=='string'||!hiddenVehicles.includes(id))||new Set(handedOverVehicles).size!==handedOverVehicles.length)return json(400,{error:'Överlämnade fordon ska vara giltiga fordon som inte visas för nya kontroller.'});
 const vehicleUnits=body.vehicleUnits===undefined?(current.vehicleUnits||{}):body.vehicleUnits;
 if(!vehicleUnits||typeof vehicleUnits!=='object'||Array.isArray(vehicleUnits)||Object.entries(vehicleUnits).some(([id,unit])=>!vehicles.some(v=>v[0]===id)||!['km','timmar'].includes(unit)))return json(400,{error:'Välj kilometer eller maskintimmar för varje fordon.'});
 if(current.vehicles.some(v=>!vehicles.some(next=>next[0]===v[0])))return json(400,{error:'Befintliga fordon får inte tas bort. Dölj överlämnade fordon för att behålla historiken.'});

 (await db.prepare('UPDATE settings SET data=? WHERE id=1').run(JSON.stringify({...current,names,hiddenNames,vehicles,hiddenVehicles,handedOverVehicles,vehicleUnits,vehicleAddedOn:{...current.vehicleAddedOn,...Object.fromEntries(vehicles.filter(v=>!current.vehicles.some(old=>old[0]===v[0])).map(v=>[v[0],stockholmDate()]))}})));return json(200,{ok:true});
 }
 if(path.startsWith('/api/admins/')&&request.method==='PATCH'){const result=await saveAccountAccess(db,atomic,admin,path.split('/').pop(),body);return json(result.status,result.error?{error:result.error}:result.value)}
 if(path==='/api/admins'&&request.method==='GET')return json(200,(await db.prepare('SELECT a.id,a.email,a.role,p.overrides,p.revision,p.history FROM admins a LEFT JOIN account_access p ON p.admin_id=a.id').all()).map(a=>({id:a.id,email:a.email,role:a.role,permissions:a.overrides?JSON.parse(a.overrides):null,revision:a.revision||0,permissionHistory:JSON.parse(a.history||'[]')})));
 if(path==='/api/admins'&&request.method==='POST'){const role=body.role||'admin';if(!Object.hasOwn(accountRoles,role))return json(400,{error:'Välj Superadmin, Admin, User eller User+.'});const email=String(body.email||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof body.password!=='string'||body.password.length<12||body.password.length>200)return json(400,{error:'Ange e-post och lösenord med minst 12 tecken.'});if((await db.prepare('SELECT id FROM admins WHERE email=?').get(email)))return json(409,{error:'Kontot finns redan.'});let storedPassword;if(supabaseEnabled(authEnv)){try{storedPassword=sbIdentity(await supabaseAuth(authEnv).create(email,body.password))}catch(err){return json(err.status||503,{error:'Kontot kunde inte skapas i Supabase. Kontrollera om e-postadressen redan finns.'})}}else storedPassword=await hashPassword(body.password);(await db.prepare('INSERT INTO admins(id,email,password,role) VALUES(?,?,?,?)').run(crypto.randomUUID(),email,storedPassword,role));return json(201,{ok:true})}
 return json(404,{error:'Hittades inte.'});
 }catch(err){console.error(JSON.stringify({event:'api_error',message:err.message}));return json(500,{error:'Ett serverfel uppstod. Försök igen.'})}
}
export default {async fetch(request,env){
 const url=new URL(request.url);if(url.pathname.startsWith('/api/'))return handleApi(request,env);
 const path=url.pathname==='/'?'/index.html':url.pathname;
 const asset=assets[path];if(!asset)return new Response('Hittades inte',{status:404});
 const body=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));
 return new Response(request.method==='HEAD'?null:body,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Content-Security-Policy':`default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-src 'self'${url.pathname==='/admin.html'?" blob:":''}; frame-ancestors ${url.searchParams.get('preview')==='1'&&['/','/index.html'].includes(url.pathname)?"'self'":"'none'"}; base-uri 'self'; form-action 'self'`,'Referrer-Policy':'no-referrer'}});
}};
