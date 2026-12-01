import mysql from 'mysql2/promise';
import {readFile} from 'node:fs/promises';
<<<<<<< HEAD

const connection=await mysql.createConnection({
 host:process.env.DB_HOST||'127.0.0.1',
 port:Number(process.env.DB_PORT||3306),
 user:process.env.DB_USER||'root',
 password:process.env.DB_PASSWORD||'',
 database:process.env.DB_NAME||'group8_notifications',
 timezone:'Z',
 supportBigNumbers:true,
 bigNumberStrings:false
}).catch(error=>{
 console.error('MySQL connection failed:',error.message,'\nStart MySQL in XAMPP, create group8_notifications, and check .env.');
 throw error;
});

try{
 const schema=await readFile(new URL('./schema.sql',import.meta.url),'utf8');
 for(const statement of schema.split(';').map(s=>s.trim()).filter(Boolean))await connection.query(statement);
}catch(error){
 await connection.end();
 console.error('MySQL initialization failed:',error.message,'\nCheck the XAMPP MySQL service and server/schema.sql.');
 throw error;
}

const normalizeValue=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)?new Date(value):value;
const insertIds={notification:'notification_id',booking:'id',offer:'id'};

export const db={
 async exec(sql){await connection.query(sql)},
 prepare(sql){return {
  async run(...args){
   const table=sql.match(/^INSERT INTO (\w+)/i)?.[1];
   const id=insertIds[table];
   const [result]=await connection.query(sql,args.map(normalizeValue));
   return {lastInsertRowid:id?result.insertId:undefined,changes:result.affectedRows};
  },
  async all(...args){const [rows]=await connection.query(sql,args.map(normalizeValue));return rows},
  async get(...args){const [rows]=await connection.query(sql,args.map(normalizeValue));return rows[0]}
=======
const connection=await mysql.createConnection({
 host:process.env.DB_HOST||'127.0.0.1',port:Number(process.env.DB_PORT||3306),
 user:process.env.DB_USER||'root',password:process.env.DB_PASSWORD||'',
 database:process.env.DB_NAME||'group8_notifications',multipleStatements:true
});
await connection.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
export const db={
 async exec(sql){await connection.query(sql)},
 prepare(sql){return {
 async run(...args){const [r]=await connection.execute(sql,args);return {lastInsertRowid:r.insertId,changes:r.affectedRows}},
 async all(...args){const [rows]=await connection.execute(sql,args);return rows},
 async get(...args){const [rows]=await connection.execute(sql,args);return rows[0]}
>>>>>>> d81f5947a74269fbc18b83a2659f75bf36b212a3
 }}
};

let tail=Promise.resolve();
export function serial(task){const result=tail.then(task);tail=result.catch(()=>{});return result}
