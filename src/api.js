export const categories = [
 ['BOOKING_CONFIRMED','Booking confirmations',true],
 ['BOOKING_CANCELLED','Booking cancellations',true],
 ['TRIP_REMINDER','Trip reminders',false],
 ['TRIP_CANCELLED','Trip cancellations',true],
 ['TRIP_RESCHEDULED','Trip rescheduled',true],
 ['WAITLIST_SEAT_OFFER','Waitlist seat offers',true],
 ['WAITLIST_OFFER_EXPIRED','Waitlist offer expiry',true],
 ['GENERAL_UPDATE','General updates',false]
];
export const defaults = () => categories.map(([category,label,locked])=>({category,label,locked,enabled:true}));
export function filterPage(items,{page=0,size=5,unreadOnly=false,type=''}) {
 const all=items.filter(n=>(!unreadOnly||!n.isRead)&&(!type||n.notificationType===type)).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt)||b.notificationId-a.notificationId);
 return {content:all.slice(page*size,(page+1)*size),totalPages:Math.ceil(all.length/size),totalElements:all.length};
}
export function validatePreferences(updates) {
 if(!Array.isArray(updates))throw Error('Categories required');
 const seen=new Set();
 for(const update of updates){
  const category=categories.find(([key])=>key===update?.category);
  if(!category||typeof update.enabled!=='boolean'||(category[2]&&!update.enabled)||seen.has(update.category)){
   throw Error('Invalid, duplicate, or locked category');
  }
  seen.add(update.category);
 }
}
export const reminderTimes=[15,30,60,120];
export function validateReminderTime(minutes){
 if(!reminderTimes.includes(minutes))throw Error('Invalid reminder time');
}
const env=import.meta.env || {};
export const demo=env.VITE_DEMO_MODE==='true';
const localLogin=env.VITE_LOCAL_LOGIN!=='false';
const base=(env.VITE_API_BASE_URL||'http://localhost:8080').replace(/\/$/,'');
const key='cou-member4-demo-v1';
function initial(){return {items:categories.map(([type,label,critical],i)=>({notificationId:i+1,title:label,message:['Your seat B4 on the campus bus is confirmed.','Your booking for the 5 PM trip has been cancelled.','Your bus leaves in 60 minutes. Please arrive at the main gate.','The evening campus trip has been cancelled.','The 8 AM trip will now depart at 8:30 AM.','A seat is available. Check your offer for the acceptance deadline.','Your waitlist offer has expired.','The campus bus timetable has been updated.'][i],notificationType:type,isCritical:critical,isRead:i>2,createdAt:new Date(Date.now()-i*3600000).toISOString(),deliveryStatus:'SENT'})),preferences:defaults(),reminderMinutesBefore:60};}
function read(){return JSON.parse(localStorage.getItem(key)||'null')||initial();}
function save(s){localStorage.setItem(key,JSON.stringify(s));}
export async function request(path, method='GET', body){
 let token=sessionStorage.getItem('group8AccessToken');
 if(localLogin&&!token){const login=await fetch(base+'/api/demo/login',{method:'POST'});if(!login.ok)throw Error('Demo login failed');token=(await login.json()).accessToken;sessionStorage.setItem('group8AccessToken',token);}
 const res=await fetch(base+(path.startsWith('/api/')?path:'/api/notifications'+path),{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 if(res.status===401&&localLogin&&token){sessionStorage.removeItem('group8AccessToken');throw Error('Demo session expired. Refresh the page.');}
 if(!res.ok){const err=await res.json().catch(()=>({}));throw Error(err.error||'Request failed ('+res.status+')');}
 return res.status===204?null:res.json();
}
export const api={
 async list(f){return demo?filterPage(read().items,f):request('?'+new URLSearchParams({page:f.page,size:f.size,unreadOnly:f.unreadOnly,...(f.type?{type:f.type}:{})}));},
 async detail(id){if(!demo)return request('/'+id);const n=read().items.find(n=>n.notificationId===id);if(!n)throw Error('Notification not found');return n;},
 async markRead(id){if(!demo)return request('/'+id+'/read','PATCH');const s=read();s.items=s.items.map(n=>n.notificationId===id?{...n,isRead:true}:n);save(s);},
 async count(){return demo?{count:read().items.filter(n=>!n.isRead).length}:request('/unread-count');},
 async preferences(){return demo?{categories:read().preferences,reminderMinutesBefore:read().reminderMinutesBefore}:request('/preferences');},
 async updatePreferences(updates,reminderMinutesBefore){
  validatePreferences(updates);
  if(reminderMinutesBefore!==undefined)validateReminderTime(reminderMinutesBefore);
  if(!demo){
   const categories=updates.map(({category,enabled})=>({category,enabled}));
   return request('/preferences','PUT',{categories,reminderMinutesBefore});
  }
  const state=read();
  state.preferences=defaults().map(preference=>{
   const enabled=updates.find(p=>p.category===preference.category)?.enabled
    ??state.preferences.find(p=>p.category===preference.category)?.enabled
    ??preference.enabled;
   return {...preference,enabled:preference.locked||enabled};
  });
  if(reminderMinutesBefore!==undefined)state.reminderMinutesBefore=reminderMinutesBefore;
  save(state);
 },
 async email(){return request('/email');},
 async updateEmail(email){return request('/email','PUT',{email});},
 async reminder(minutes){
  validateReminderTime(minutes);
  if(!demo)return request('/preferences/reminder-time','PUT',{reminderMinutesBefore:minutes});
  return api.updatePreferences([],minutes);
 }
};
