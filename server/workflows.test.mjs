import {test} from 'node:test';
import assert from 'node:assert/strict';
import {workflows} from './workflows.mjs';

function createTripDatabase(selected, riders){
 const sentKeys=new Set();
 const database={
  prepare(sql){
   const text=sql.trim();
   return {
    async get(...args){
     if(text.includes('FROM booking WHERE id=? AND user_id=?'))return selected;
     if(text.startsWith('SELECT 1 FROM event_key'))return sentKeys.has(args[0])?{event_id:args[0]}:undefined;
     return undefined;
    },
    async all(...args){
     if(text.includes('FROM booking WHERE route=? AND departure=? AND status=\'CONFIRMED\''))return riders;
     if(text.includes('SELECT b.*,COALESCE(p.reminder_minutes_before'))return [];
     if(text.startsWith('SELECT * FROM offer'))return [];
     if(text.includes('FROM notification_log'))return [];
     return [];
    },
    async run(...args){
     if(text.startsWith('INSERT INTO event_key'))sentKeys.add(args[0]);
     return {lastInsertRowid:undefined,changes:1};
    }
   };
  }
 };
 return database;
}

test('reschedule sends one alert to every confirmed rider and updates departures',async()=>{
 const selected={id:10,user_id:1,route:'Campus to Kandirpar',seat:'B4',boarding:'Main gate',departure:Date.now()+3600000,status:'CONFIRMED'};
 const riders=[
  {...selected,user_id:1},
  {...selected,id:11,user_id:2,seat:'B5'}
 ];
 const database=createTripDatabase(selected,riders);
 const sent=[];
 const workflow=workflows(database,async request=>{sent.push(request);return {status:'SENT'}});
 const result=await workflow.action(1,'reschedule',10,{delayMinutes:30});
 assert.equal(result.riders,2);
 assert.equal(sent.length,2);
 assert.equal(sent[0].type,'TRIP_RESCHEDULED');
 assert.equal(sent[1].type,'TRIP_RESCHEDULED');
 assert.ok(sent.every(item=>item.title==='Trip rescheduled'));
});

test('trip cancellation sends a critical alert to every confirmed rider',async()=>{
 const selected={id:20,user_id:1,route:'Campus to Kandirpar',seat:'C2',boarding:'Main gate',departure:Date.now()+3600000,status:'CONFIRMED'};
 const riders=[
  {...selected,user_id:1},
  {...selected,id:21,user_id:2,seat:'C3'}
 ];
 const database=createTripDatabase(selected,riders);
 const sent=[];
 const workflow=workflows(database,async request=>{sent.push(request);return {status:'SENT'}});
 const result=await workflow.action(1,'trip-cancel',20,{});
 assert.equal(result.riders,2);
 assert.equal(sent.length,2);
 assert.ok(sent.every(item=>item.type==='TRIP_CANCELLED'));
 assert.ok(sent.every(item=>item.message.includes(selected.route)));
});
