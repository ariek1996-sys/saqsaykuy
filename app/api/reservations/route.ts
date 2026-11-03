import { env } from 'cloudflare:workers';
import { validate } from '../../../src/reservations.mjs';
export const dynamic='force-dynamic';
const columns='id,name,phone,date,time,duration,guests,table_id AS "table",notes,status,version';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
function database(){if(!env.DB)throw Error('Database unavailable');return env.DB}
async function input(req:Request){
 if(req.headers.get('origin') && req.headers.get('origin')!==new URL(req.url).origin)throw Error('ORIGIN');
 const text=await req.text();if(text.length>10000)throw Error('INPUT');
 const value=JSON.parse(text);if(!value||Array.isArray(value)||typeof value!=='object')throw Error('INPUT');return value;
}
function failure(e:unknown){
 const detail=e instanceof Error?e.message+' '+String(e.cause??''):'';
 if(detail.includes('reservation_conflict'))return json({error:'Esta mesa ya está reservada en ese horario. Elige otra mesa u hora.'},409);
 if(detail.includes('ORIGIN'))return json({error:'Solicitud no permitida.'},403);
 if(detail.includes('INPUT')||e instanceof SyntaxError)return json({error:'Datos de reserva inválidos.'},400);
 console.error('Reservation API failed',detail);return json({error:'No se pudo acceder a la agenda. Vuelve a intentar.'},503);
}
export async function GET(){try{const result=await database().prepare(`SELECT ${columns} FROM reservations ORDER BY date,time`).all();return json({rows:result.results})}catch(e){return failure(e)}}
async function save(req:Request,editing:boolean){try{
 const p=await input(req);const r={name:p.name,phone:p.phone,date:p.date,time:p.time,duration:Number(p.duration),guests:Number(p.guests),table:Number(p.table),notes:p.notes??'',status:'confirmed'};
 const error=validate([],r);if(error)return json({error},400);
 const db=database();const values=[r.name.trim(),r.phone,r.date,r.time,r.duration,r.guests,r.table,r.notes];
 if(editing){
  if(typeof p.id!=='string'||!Number.isInteger(p.version))return json({error:'Identificador o versión inválidos.'},400);
  const row=await db.prepare(`UPDATE reservations SET name=?,phone=?,date=?,time=?,duration=?,guests=?,table_id=?,notes=?,version=version+1 WHERE id=? AND version=? AND status='confirmed' RETURNING ${columns}`).bind(...values,p.id,p.version).first();
  if(!row)return json({error:'La reserva cambió en otra sesión. Cierra el formulario y vuelve a abrirla.'},409);return json({row});
 }
 const id=crypto.randomUUID();const row=await db.prepare(`INSERT INTO reservations (name,phone,date,time,duration,guests,table_id,notes,id) VALUES (?,?,?,?,?,?,?,?,?) RETURNING ${columns}`).bind(...values,id).first();return json({row},201);
 }catch(e){return failure(e)}}
export const POST=(req:Request)=>save(req,false);
export const PUT=(req:Request)=>save(req,true);
export async function DELETE(req:Request){try{const p=await input(req);if(typeof p.id!=='string'||!Number.isInteger(p.version))return json({error:'Identificador o versión inválidos.'},400);
 const row=await database().prepare(`UPDATE reservations SET status='cancelled',version=version+1 WHERE id=? AND version=? AND status='confirmed' RETURNING ${columns}`).bind(p.id,p.version).first();
 if(!row)return json({error:'La reserva cambió en otra sesión. Actualiza la agenda y vuelve a intentar.'},409);return json({row});}catch(e){return failure(e)}}
