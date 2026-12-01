import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createEmail,normalizeContactEmail} from './email.mjs';

function fakeDb(contact,queued=[]){
 const calls=[];
 return {
  calls,
  prepare(sql){return {
   async get(){return sql.startsWith('SELECT email')&&contact?{email:contact}:undefined},
   async all(){return queued},
   async run(...args){calls.push({sql,args});return {changes:1}}
  }}
 };
}

test('email addresses are trimmed, optional, and validated',()=>{
 assert.equal(normalizeContactEmail('  rider@example.com  '),'rider@example.com');
 assert.equal(normalizeContactEmail(''),null);
 assert.equal(normalizeContactEmail(null),null);
 assert.throws(()=>normalizeContactEmail('not-an-email'),/Invalid email/);
 assert.throws(()=>normalizeContactEmail('x'.repeat(250)+'@example.com'),/Invalid email/);
});

test('email is queued alongside other delivery channels',async()=>{
 const db=fakeDb('rider@example.com');
 const email=await createEmail(db,{transport:{sendMail:async()=>{}},from:'bus@example.com'});
 await email.enqueue(7,42);
 assert.equal(email.configured,true);
 assert.equal(db.calls.length,1);
 assert.match(db.calls[0].sql,/VALUES\(\?,'EMAIL','PENDING',0,\?\)/);
 assert.deepEqual(db.calls[0].args[0],42);
});

test('queued email is sent and its delivery attempt is recorded',async()=>{
 const db=fakeDb('rider@example.com',[{
  log_id:5,notification_id:42,title:'Booking confirmed',message:'Seat B4 confirmed.',
  email:'rider@example.com',status:'PENDING',attempt_count:0,last_attempt_at:new Date().toISOString()
 }]);
 const sent=[];
 const email=await createEmail(db,{transport:{sendMail:async message=>sent.push(message)},from:'bus@example.com'});
 await email.drain();
 assert.deepEqual(sent,[{from:'bus@example.com',to:'rider@example.com',subject:'Booking confirmed',text:'Seat B4 confirmed.'}]);
 assert.match(db.calls[0].sql,/UPDATE notification_log SET status=/);
 assert.equal(db.calls[0].args[0],'SENT');
 assert.equal(db.calls[0].args[3],5);
});
