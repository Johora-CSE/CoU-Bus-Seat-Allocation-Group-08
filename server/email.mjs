export function normalizeContactEmail(email){
 if(email===null)return null;
 if(typeof email!=='string')throw Error('Invalid email');
 const normalized=email.trim();
 if(!normalized)return null;
 if(normalized.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))throw Error('Invalid email');
 return normalized;
}

export async function createEmail(db,options={}){
 let transport=options.transport||null;
 if(!transport&&process.env.SMTP_HOST){
  const {default:nodemailer}=await import('nodemailer');
  transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:process.env.SMTP_SECURE==='true',requireTLS:process.env.SMTP_SECURE!=='true',auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined,connectionTimeout:10000,socketTimeout:15000});
 }
 const from=options.from||process.env.SMTP_FROM||process.env.SMTP_USER;
 if(transport&&!from)throw Error('Set SMTP_FROM or SMTP_USER to send email');
 async function enqueue(userId,notificationId){
  if(!transport)return;
  const contact=await db.prepare('SELECT email FROM notification_contact WHERE user_id=?').get(userId);
  if(contact)await db.prepare("INSERT INTO notification_log(notification_id,channel,status,attempt_count,last_attempt_at) VALUES(?,'EMAIL','PENDING',0,?)").run(notificationId,new Date().toISOString());
 }
 async function drain(now=Date.now()){
  if(!transport)return;
  const rows=await db.prepare("SELECT l.*,n.title,n.message,c.email FROM notification_log l JOIN notification n USING(notification_id) LEFT JOIN notification_contact c ON c.user_id=n.user_id WHERE l.channel='EMAIL' AND l.status IN ('PENDING','FAILED') AND l.attempt_count<3 AND (l.error_message IS NULL OR l.error_message<>'Simulated provider outage') ORDER BY l.log_id LIMIT 20").all();
  for(const r of rows){
   if(r.status==='FAILED'&&now-Date.parse(r.last_attempt_at)<r.attempt_count*30000)continue;
   let status='SENT',error=null;
   try{if(!r.email)throw Error('No contact');await transport.sendMail({from,to:r.email,subject:r.title,text:r.message})}catch(e){status='FAILED';error=String(e.code||'Email delivery failed')}
   await db.prepare('UPDATE notification_log SET status=?,attempt_count=attempt_count+1,last_attempt_at=?,error_message=? WHERE log_id=?').run(status,new Date().toISOString(),error,r.log_id);
  }
 }
 return {enqueue,drain,configured:Boolean(transport)};
}
