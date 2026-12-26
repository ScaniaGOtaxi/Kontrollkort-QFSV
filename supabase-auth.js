// Server-only Supabase Auth integration. Application roles remain authoritative in D1.
export const supabaseEnabled=env=>!!(env.SUPABASE_URL&&env.SUPABASE_PUBLISHABLE_KEY&&env.SUPABASE_SECRET_KEY);
const failure=(message,status=401)=>Object.assign(new Error(message),{status});
export const sbIdentity=user=>'supabase:'+user.id;
const uuid=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/i.test(id);
export function authCookies(raw=''){return Object.fromEntries(raw.split(';').map(c=>{const i=c.indexOf('=');try{return [c.slice(0,i).trim(),decodeURIComponent(c.slice(i+1))]}catch{return ['', '']}}))}
export function supabaseCookies(session,secure=true,maxAge=28800){const suffix='; HttpOnly; SameSite=Strict; Path=/api; Max-Age='+Math.max(0,Math.floor(maxAge))+(secure?'; Secure':'');return ['qfsv_sb_access='+encodeURIComponent(session.access_token)+suffix,'qfsv_sb_refresh='+encodeURIComponent(session.refresh_token)+suffix]}
export const clearSupabaseCookies=(secure=true)=>['qfsv_sb_access','qfsv_sb_refresh'].map(name=>name+'=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0'+(secure?'; Secure':''));
export function supabaseAuth(env){
 const base=env.SUPABASE_URL?.replace(/\/$/,'');
 const call=async(path,{method='GET',body,token,privileged=false}={})=>{let response;try{response=await fetch(base+'/auth/v1/'+path,{method,headers:{apikey:privileged?env.SUPABASE_SECRET_KEY:env.SUPABASE_PUBLISHABLE_KEY,...(token||privileged?{Authorization:'Bearer '+(token||env.SUPABASE_SECRET_KEY)}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(10000)})}catch{throw failure('Inloggningstjänsten kan inte nås. Försök igen.',503)}const data=await response.json().catch(()=>({}));if(!response.ok)throw Object.assign(failure(response.status>=500?'Inloggningstjänsten är tillfälligt otillgänglig.':'Fel inloggningsuppgifter eller ogiltig länk.',response.status>=500?503:response.status===429?429:401),{providerCode:data.code||data.error_code});return data};
 const checkUser=user=>{if(!uuid(user?.id)||!user.email_confirmed_at||typeof user.email!=='string')throw failure('Kontots e-postadress måste vara verifierad.');return user};
 const checkSession=session=>{checkUser(session?.user);if(typeof session.access_token!=='string'||typeof session.refresh_token!=='string')throw failure('Ogiltig inloggningssession.');return session};
 const signin=async(email,password)=>checkSession(await call('token?grant_type=password',{method:'POST',body:{email,password}}));
 const create=async(email,password)=>{const data=await call('admin/users',{method:'POST',privileged:true,body:{email,password,email_confirm:true}});return checkUser(data.user||data)};
 return {
  async login(user,password,verifyLegacy){if(!user)throw failure('Fel e-post eller lösenord.');try{const session=await signin(user.email,password);if(session.user.email.toLowerCase()!==user.email.toLowerCase()||user.password.startsWith('supabase:')&&sbIdentity(session.user)!==user.password)throw failure('Kontot saknar åtkomst.');return session}catch(error){if(error.status!==401||user.password.startsWith('supabase:')||!await verifyLegacy(password,user.password))throw error;await create(user.email,password);return signin(user.email,password)}},
  create,
  async verify(rawCookies,expected){const cookies=authCookies(rawCookies);if(!cookies.qfsv_sb_access||!cookies.qfsv_sb_refresh)throw failure('Logga in igen.');let token=cookies.qfsv_sb_access,session;let user;try{user=checkUser(await call('user',{token}))}catch(error){if(error.status!==401)throw error;session=checkSession(await call('token?grant_type=refresh_token',{method:'POST',body:{refresh_token:cookies.qfsv_sb_refresh}}));token=session.access_token;user=checkUser(await call('user',{token}))}if(sbIdentity(user)!==expected.password||user.email.toLowerCase()!==expected.email.toLowerCase())throw failure('Kontot saknar åtkomst.');return {user,token,session}},
  async prepareRecovery(email){try{await create(email,crypto.randomUUID()+crypto.randomUUID())}catch(error){if(!['email_exists','user_already_exists'].includes(error.providerCode))throw error}},
  async recover(email,redirect){await call('recover?redirect_to='+encodeURIComponent(redirect),{method:'POST',body:{email}})},
  async change(user,currentPassword,password){const session=await signin(user.email,currentPassword);if(sbIdentity(session.user)!==user.password)throw failure('Kontot saknar åtkomst.');await call('user',{method:'PUT',token:session.access_token,body:{password}});return session.access_token},
  async reset(token,password){const user=checkUser(await call('user',{token}));let claims;try{claims=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch{throw failure('Använd en giltig återställningslänk.',403)}if(!claims.amr?.some(a=>['otp','recovery'].includes(a.method)))throw failure('Använd återställningslänken från e-postmeddelandet.',403);return {user,update:()=>call('user',{method:'PUT',token,body:{password}})}},
  async logout(token,scope='local'){if(token)try{await call('logout?scope='+scope,{method:'POST',token})}catch{/* Local sessions are invalidated even when the provider is unavailable. */}}
 };
}
// Shared auth-only routes, used by both the Worker and the local server.
async function routes({path,method,body,db,env,cookie,secure,json,setCookies,digest,now,ip,origin}){
 const enabled=supabaseEnabled(env),sb=enabled?supabaseAuth(env):null;
 const clear=()=>setCookies(['qfsv_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+(secure?'; Secure':''),...clearSupabaseCookies(secure)]);
 if(path==='/api/auth/config'&&method==='GET')return json(200,{provider:enabled?'supabase':'local'});
 if(path==='/api/logout'&&method==='POST'){const token=authCookies(cookie).qfsv_session;if(token)await db.prepare('DELETE FROM sessions WHERE token=?').run(await digest(token));if(sb)await sb.logout(authCookies(cookie).qfsv_sb_access);clear();return json(200,{ok:true})}
 if(!path.startsWith('/api/auth/'))return null;
 if(!enabled)return json(503,{error:'Supabase-inloggning är inte aktiverad ännu.'});
 if(path==='/api/auth/recover'&&method==='POST'){
  if(typeof body.email!=='string'||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)||body.email.length>254)return json(400,{error:'Ange en giltig e-postadress.'});
  const key='recover:'+ip;if(((await db.prepare('SELECT count FROM attempts WHERE key=?').get(key))?.count||0)>=5)return json(429,{error:'För många försök. Vänta 15 minuter.'});await db.prepare('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1').run(key,now+900000);
  const user=await db.prepare('SELECT * FROM admins WHERE email=?').get(body.email.trim().toLowerCase());if(user){if(!user.password.startsWith('supabase:'))await sb.prepareRecovery(user.email);await sb.recover(user.email,origin+'/password.html');}
  return json(200,{ok:true,message:'Om e-postadressen tillhör ett konto skickas en återställningslänk. Kontrollera även skräpposten.'});
 }
 if(path==='/api/auth/reset'&&method==='POST'){
  if(typeof body.password!=='string'||body.password.length<12||body.password.length>200||typeof body.accessToken!=='string'||body.accessToken.length>10000)return json(400,{error:'Ange ett lösenord på 12–200 tecken och använd en giltig återställningslänk.'});
  const recovery=await sb.reset(body.accessToken,body.password),user=await db.prepare('SELECT * FROM admins WHERE email=?').get(recovery.user.email.toLowerCase());if(!user||user.password.startsWith('supabase:')&&user.password!==sbIdentity(recovery.user))return json(403,{error:'Kontot saknar åtkomst till QFSV.'});await recovery.update();if(!user.password.startsWith('supabase:')){const changed=await db.prepare('UPDATE admins SET password=? WHERE id=? AND password=?').run(sbIdentity(recovery.user),user.id,user.password);if(!changed.changes)return json(409,{error:'Kontot har ändrats. Begär en ny återställningslänk.'})}await db.prepare('DELETE FROM sessions WHERE admin=?').run(user.id);await sb.logout(body.accessToken,'global');clear();return json(200,{ok:true});
 }
 return null;
}

export async function authRoute(args){try{return await routes(args)}catch(error){return args.json(error.status||503,{error:error.message})}}
