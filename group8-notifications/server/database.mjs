import pg from 'pg';
import {readFile} from 'node:fs/promises';
const {Client,types}=pg;
// All BIGINT columns in this local module represent epoch milliseconds or counts.

//serfbkjs
types.setTypeParser(20,v=>{const n=Number(v);if(!Number.isSafeInteger(n))throw Error('Integer out of range');return n});
const connection=new Client({
 host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||5432),
 user:process.env.DB_USER||'postgres',password:process.env.DB_PASSWORD||'',
 database:process.env.DB_NAME||'group8_notifications'
});
await connection.connect().catch(e=>{console.error('PostgreSQL connection failed:',e.message,'\nStart PostgreSQL, create group8_notifications, and check .env.');throw e});
await connection.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
export function bind(sql){let i=0;return sql.replace(/\?/g,()=>'$'+ ++i)}
const insertIds={notification:'notification_id',booking:'id',offer:'id'};
export const db={
 exec:sql=>connection.query(sql),
 prepare(sql){const text=bind(sql);return {
 async run(...args){const table=sql.match(/^INSERT INTO (\w+)/i)?.[1];const id=insertIds[table];const r=await connection.query(text+(id?' RETURNING '+id:''),args);return {lastInsertRowid:id?r.rows[0]?.[id]:undefined,changes:r.rowCount}},
 async all(...args){return (await connection.query(text,args)).rows},
 async get(...args){return (await connection.query(text,args)).rows[0]}
 }}
};
let tail=Promise.resolve();
export function serial(task){const result=tail.then(task);tail=result.catch(()=>{});return result}
