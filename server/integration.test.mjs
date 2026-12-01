import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildEvent} from './integration.mjs';
const base={eventId:'booking-1',userId:1,referenceId:1,data:{seat:'B4',route:'Campus',departure:'2027-01-01T08:00:00+06:00',oldDeparture:'2027-01-01T07:30:00+06:00',deadline:new Date(Date.now()+60_000).toISOString(),message:'Update'}};
for(const type of ['BOOKING_CONFIRMED','BOOKING_CANCELLED','TRIP_REMINDER','TRIP_CANCELLED','TRIP_RESCHEDULED','WAITLIST_SEAT_OFFER','WAITLIST_OFFER_EXPIRED','GENERAL_UPDATE'])test(type+' template',()=>{const data=type==='BOOKING_CANCELLED'?{...base.data,reassigned:false}:base.data;const n=buildEvent({...base,type,data});assert.ok(n.title);assert.ok(n.message);assert.equal(n.type,type)});
test('missing boarding point graceful fallback',()=>assert.match(buildEvent({...base,type:'BOOKING_CONFIRMED'}).message,/Check booking details/));
test('booking confirmation includes trip, seat, departure and boarding details',()=>{
 const event=buildEvent({...base,type:'BOOKING_CONFIRMED',data:{...base.data,boarding:'Main gate'}});
 assert.equal(event.title,'Booking confirmed');
 assert.match(event.message,/B4/);assert.match(event.message,/Campus/);
 assert.match(event.message,/Main gate/);assert.match(event.message,/Departure:/);
});
test('booking cancellation explains when the seat was reassigned',()=>{
 const event=buildEvent({...base,type:'BOOKING_CANCELLED',data:{...base.data,reassigned:true}});
 assert.equal(event.title,'Booking cancelled');assert.match(event.message,/B4/);
 assert.match(event.message,/reassigned to a waitlisted rider/);
});
test('booking cancellation explains when the seat remains available',()=>{
 const event=buildEvent({...base,type:'BOOKING_CANCELLED',data:{...base.data,reassigned:false}});
 assert.match(event.message,/seat is now available/);
});
test('booking cancellation requires an explicit reassignment result',()=>{
 assert.throws(()=>buildEvent({...base,type:'BOOKING_CANCELLED'}),/reassigned/);
 assert.throws(()=>buildEvent({...base,type:'BOOKING_CANCELLED',data:{...base.data,reassigned:'yes'}}),/reassigned/);
});
test('waitlist seat offer includes a future acceptance deadline',()=>{
 const event=buildEvent({...base,type:'WAITLIST_SEAT_OFFER'});
 assert.equal(event.title,'Seat offer available');
 assert.match(event.message,/B4/);assert.match(event.message,/Campus/);
 assert.match(event.message,/Accept before/);
});
test('waitlist seat offer rejects an elapsed acceptance deadline',()=>{
 assert.throws(()=>buildEvent({...base,type:'WAITLIST_SEAT_OFFER',data:{...base.data,deadline:new Date(Date.now()-1000).toISOString()}}),/deadline/);
});
test('waitlist expiry alert identifies the expired seat offer',()=>{
 const event=buildEvent({...base,type:'WAITLIST_OFFER_EXPIRED'});
 assert.equal(event.title,'Seat offer expired');
 assert.match(event.message,/B4/);assert.match(event.message,/Campus/);
});
test('reject invalid event',()=>assert.throws(()=>buildEvent({...base,userId:0,type:'GENERAL_UPDATE'})));

test('trip reminder includes rider trip details',()=>{
 const event=buildEvent({...base,type:'TRIP_REMINDER',data:{...base.data,boarding:'Main gate'}});
 assert.equal(event.title,'Upcoming trip');
 assert.match(event.message,/Campus/);
 assert.match(event.message,/B4/);
 assert.match(event.message,/Main gate/);
});

test('trip cancellation includes route and departure',()=>{
 const event=buildEvent({...base,type:'TRIP_CANCELLED'});
 assert.equal(event.title,'Trip cancelled');
 assert.match(event.message,/Campus/);
 assert.match(event.message,/cancelled/);
});

test('trip rescheduling includes old and new departure',()=>{
 const event=buildEvent({...base,type:'TRIP_RESCHEDULED'});
 assert.equal(event.title,'Trip rescheduled');
 assert.match(event.message,/departure changed from/);
});
