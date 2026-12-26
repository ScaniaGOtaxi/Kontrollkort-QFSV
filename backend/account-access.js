import {accountRoles,canManageAccounts,validPermissions} from '../public/access.js';
export async function saveAccountAccess(db,atomic,actor,id,body){
 if(!canManageAccounts(actor))return {status:403,error:'Endast Superadmin får ändra behörigheter.'};
 if(!Object.hasOwn(accountRoles,body.role)||!validPermissions(body.permissions??null)||body.revision!==undefined&&(!Number.isSafeInteger(body.revision)||body.revision<0))return {status:400,error:'Ogiltig roll eller behörighet.'};
 const target=await db.prepare('SELECT a.id,a.role,p.overrides,p.revision,p.history FROM admins a LEFT JOIN account_access p ON p.admin_id=a.id WHERE a.id=?').get(id);if(!target)return {status:404,error:'Kontot finns inte.'};
 const overrides=body.permissions??null;if(body.role==='superadmin'&&overrides&&Object.keys(overrides).length)return {status:400,error:'Superadmin har alltid full behörighet.'};
 const revision=target.revision||0;if(body.revision!==undefined&&body.revision!==revision)return {status:409,error:'Behörigheterna har ändrats. Ladda om innan du sparar.'};
 const before=target.overrides?JSON.parse(target.overrides):null;
 if(target.role===body.role&&JSON.stringify(before)===JSON.stringify(overrides))return {status:200,value:{ok:true,revision}};
 const event={id:crypto.randomUUID(),at:new Date().toISOString(),by:actor.email,actorId:actor.id,from:{role:target.role,permissions:before},to:{role:body.role,permissions:overrides}};
 const history=JSON.stringify([...JSON.parse(target.history||'[]'),event]);
 const guard="a.id=? AND a.role=? AND coalesce((SELECT revision FROM account_access WHERE admin_id=a.id),0)=? AND (a.role<>'superadmin' OR ?='superadmin' OR (SELECT count(*) FROM admins WHERE role='superadmin')>1)";
 const results=await atomic([{sql:`INSERT INTO account_access(admin_id,overrides,revision,history) SELECT a.id,?,?,? FROM admins a WHERE ${guard} ON CONFLICT(admin_id) DO UPDATE SET overrides=excluded.overrides,revision=excluded.revision,history=excluded.history WHERE account_access.revision=?`,params:[JSON.stringify(overrides),revision+1,history,id,target.role,revision,body.role,revision]},{sql:"UPDATE admins SET role=? WHERE id=? AND EXISTS(SELECT 1 FROM account_access WHERE admin_id=? AND revision=? AND json_extract(history,'$[#-1].id')=?)",params:[body.role,id,id,revision+1,event.id]}]);
 if(results[0]!==1||results[1]!==1)return {status:409,error:'Kontot ändrades samtidigt eller är sista Superadmin. Ladda om.'};
 return {status:200,value:{ok:true,revision:revision+1}};
}
