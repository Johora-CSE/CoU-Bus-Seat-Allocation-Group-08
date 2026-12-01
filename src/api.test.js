import {test} from 'node:test';
import assert from 'node:assert/strict';
import {api,filterPage,defaults,validatePreferences} from './api.js';
test('paging sorts newest first',()=>{const items=[1,3,2].map(i=>({notificationId:i,createdAt:new Date(i*1000).toISOString()}));assert.deepEqual(filterPage(items,{page:0,size:2}).content.map(n=>n.notificationId),[3,2]);assert.equal(filterPage(items,{page:1,size:2}).content[0].notificationId,1)});
test('unread and type filters',()=>{const items=[{notificationId:1,isRead:true,notificationType:'TRIP_REMINDER'},{notificationId:2,isRead:false,notificationType:'TRIP_REMINDER'},{notificationId:3,isRead:false,notificationType:'GENERAL_UPDATE'}];assert.equal(filterPage(items,{unreadOnly:true,type:'TRIP_REMINDER'}).content[0].notificationId,2)});
test('default preferences enabled and critical disable rejected',()=>{assert.ok(defaults().every(p=>p.enabled));assert.throws(()=>validatePreferences([{category:'TRIP_CANCELLED',enabled:false}]));assert.doesNotThrow(()=>validatePreferences([{category:'GENERAL_UPDATE',enabled:false}]))});

test('only the two optional categories can be disabled',()=>{
 const optional=['TRIP_REMINDER','GENERAL_UPDATE'];
 for(const {category} of defaults()){
  const updates=[{category,enabled:false}];
  if(optional.includes(category))assert.doesNotThrow(()=>validatePreferences(updates));
  else assert.throws(()=>validatePreferences(updates),/locked/);
 }
 const update={category:'TRIP_REMINDER',enabled:false};
 assert.throws(()=>validatePreferences([update,{...update,enabled:true}]),/duplicate/);
});

test('settings submit category switches and reminder timing in one request',async t=>{
 const storageDescriptor=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:()=> 'test-session'}});
 t.after(()=>{
  if(storageDescriptor)Object.defineProperty(globalThis,'sessionStorage',storageDescriptor);
  else delete globalThis.sessionStorage;
 });
 const fetchMock=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:204}));
 const updates=[{category:'TRIP_REMINDER',enabled:false}];
 await assert.rejects(api.updatePreferences(updates,45),/Invalid reminder time/);
 assert.equal(fetchMock.mock.callCount(),0);

 await api.updatePreferences(updates,30);
 assert.equal(fetchMock.mock.callCount(),1);
 const [url,options]=fetchMock.mock.calls[0].arguments;
 assert.ok(url.endsWith('/api/notifications/preferences'));
 assert.equal(options.method,'PUT');
 assert.deepEqual(JSON.parse(options.body),{categories:updates,reminderMinutesBefore:30});
});
