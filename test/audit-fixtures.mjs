import {DatabaseSync} from 'node:sqlite';import {digest} from '../cloudflare-auth.js';
export const ids={own:'10000000-0000-4000-8000-000000000001',other:'10000000-0000-4000-8000-000000000002'};
export const config={vehicles:[['v1','Testfordon','TEST','truck']],names:['Testförare'],groups:{truck:{daily:false,weekly:false,equipment:false,alcohol:false,vehicleStatus:false,service:false,meter:true}},meterSchedule:[{date:'2026-11-30',comment:''},{date:'2026-12-31',comment:''}]};
export async function makeAuditDb(){const sql=new DatabaseSync(':memory:');sql.exec(`CREATE TABLE admins(id TEXT PRIMARY KEY,email TEXT,password TEXT,role TEXT);CREATE TABLE sessions(token TEXT PRIMARY KEY,admin TEXT,expires INTEGER);CREATE TABLE account_access(admin_id TEXT PRIMARY KEY,overrides TEXT,revision INTEGER DEFAULT 0,history TEXT DEFAULT '[]');CREATE TABLE attempts(key TEXT PRIMARY KEY,count INTEGER,expires INTEGER);CREATE TABLE settings(id INTEGER PRIMARY KEY,data TEXT);CREATE TABLE cards(id TEXT PRIMARY KEY,data TEXT,created TEXT,resolved INTEGER DEFAULT 0,note TEXT DEFAULT '');CREATE TABLE images(id TEXT PRIMARY KEY,type TEXT,data TEXT);`);sql.prepare('INSERT INTO settings VALUES(1,?)').run(JSON.stringify(config));for(const role of ['superadmin','admin','user','userplus']){sql.prepare('INSERT INTO admins VALUES(?,?,?,?)').run(role,role+'@example.test','legacy-placeholder',role);sql.prepare('INSERT INTO sessions VALUES(?,?,?)').run(await digest(role),role,Date.now()+3600000)}for(const [kind,id]of Object.entries(ids)){const card={id,ownerId:kind==='own'?'userplus':'other',date:'2026-12-17',savedAt:'2026-12-17T12:00:00Z',name:'Testförare',vehicle:'v1',daily0:'Avvikelse',note_daily0:'Felbeskrivning',snapshot:{vehicle:config.vehicles[0],checks:{daily:['Bromsar']}},deviationStates:{daily0:{status:'open'}}};sql.prepare('INSERT INTO cards(id,data,created) VALUES(?,?,?)').run(id,JSON.stringify(card),card.savedAt)}
const db={
 sql,
 prepare(query){
  const statement=sql.prepare(query);
  return {bind(...params){return {
   first:async()=>statement.get(...params)||null,
   all:async()=>({results:statement.all(...params)}),
   run:async()=>({meta:{changes:Number(statement.run(...params).changes)}})
  }}};
 },
 async batch(statements){sql.exec('BEGIN');try{const results=[];for(const st of statements)results.push(await st.run());sql.exec('COMMIT');return results}catch(e){sql.exec('ROLLBACK');throw e}}
};return db}
