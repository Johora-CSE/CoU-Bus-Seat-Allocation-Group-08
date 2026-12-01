import mysql from 'mysql2/promise';
import {readFile} from 'node:fs/promises';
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
 }}
};
let tail=Promise.resolve();
export function serial(task){const result=tail.then(task);tail=result.catch(()=>{});return result}
