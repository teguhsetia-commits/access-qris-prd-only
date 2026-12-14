import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newBooking,insertBooking,bookingState,qrState,qrId,changeBooking,decodeBookings,searchErrors,ORDER_TTL,QR_TTL} from './model.mjs';
const time=1800000000000;
const input={trip:'supas',date:'2026-12-02',quantity:1,seat:'8A'};
const make=(nonce='TEST')=>newBooking(input,time,nonce);
test('search rejects identical stops, impossible dates and quantities outside 1–4',()=>{
  assert.ok(searchErrors({from:'WR',to:'WR',date:'2026-02-30',quantity:5}).to);
  assert.ok(searchErrors({from:'WR',to:'WO',date:'2026-02-30',quantity:1}).date);
  assert.deepEqual(searchErrors({from:'WR',to:'WO',date:'2026-12-02',quantity:1}),{});
});
test('local seat is automatic while intercity keeps a valid selected seat',()=>{
  assert.equal(make().seat,'6D');
  assert.equal(newBooking({...input,trip:'jayabaya',seat:'9D'},time,'SEAT').seat,'9D');
  assert.throws(()=>newBooking({...input,trip:'jayabaya',seat:'99Z'},time,'BAD'));
});
test('repeated checkout reuses a pending or verifying order',()=>{
  const first=insertBooking([],input,time,'FIRST');
  const next=insertBooking(first.bookings,input,time+1000,'SECOND');
  assert.equal(next.booking.id,first.booking.id);assert.equal(next.bookings.length,1);
  const uncertain=changeBooking(first.booking,'PAY',time+1);
  assert.equal(insertBooking([uncertain],input,time+2,'THIRD').booking.id,uncertain.id);
});
test('resume and storage restoration keep identity and both absolute deadlines',()=>{
  const b=make(),copy=decodeBookings(JSON.stringify({version:1,bookings:[b]}))[0];
  assert.equal(copy.deadline,time+ORDER_TTL);assert.equal(copy.qrUntil,time+QR_TTL);assert.equal(qrId(copy),qrId(b));
});
test('expired QR prevents payment while its order can remain pending',()=>{
  const b=make();assert.equal(qrState(b,b.qrUntil),'expired');assert.equal(bookingState(b,b.qrUntil),'pending');
  assert.deepEqual(changeBooking(b,'PAY',b.qrUntil),b);
});
test('QR renewal changes version and never extends the order',()=>{
  const b=make(),next=changeBooking(b,'RENEW',b.qrUntil+1);
  assert.equal(next.id,b.id);assert.equal(next.deadline,b.deadline);assert.equal(next.qrVersion,2);assert.equal(next.qrUntil,b.deadline);
  assert.deepEqual(changeBooking(next,'RENEW',b.qrUntil+2),next);
});
test('expired order cannot be paid, renewed or cancelled',()=>{
  const b=make();assert.equal(bookingState(b,b.deadline),'expired');
  for(const e of ['PAY','RENEW','CANCEL'])assert.deepEqual(changeBooking(b,e,b.deadline),b);
});
test('verifying forbids duplicate payment/cancellation and is not expired by pending timer',()=>{
  const b=changeBooking(make(),'PAY',time+1);
  assert.equal(bookingState(b,time+ORDER_TTL*2),'verifying');
  for(const e of ['PAY','CANCEL','RENEW'])assert.deepEqual(changeBooking(b,e,time+2),b);
});
test('temporary status check failure preserves uncertainty and retry can succeed',()=>{
  let b={...changeBooking(make(),'PAY',time+1),failNext:true};
  b=changeBooking(b,'CHECK',time+2);assert.equal(b.status,'verifying');assert.equal(b.lastCheckError,true);
  b=changeBooking(b,'CHECK',time+3);assert.equal(b.status,'paid');assert.equal(b.lastCheckError,false);
});
test('delayed verification needs three checks and paid is terminal',()=>{
  let b={...changeBooking(make(),'PAY',time+1),delayed:true};
  b=changeBooking(b,'CHECK');assert.equal(b.status,'verifying');b=changeBooking(b,'CHECK');assert.equal(b.status,'verifying');b=changeBooking(b,'CHECK');assert.equal(b.status,'paid');
  for(const e of ['PAY','CANCEL','RENEW','CHECK'])assert.deepEqual(changeBooking(b,e),b);
});
test('cancelled order cannot receive another payment',()=>{
  const b=changeBooking(make(),'CANCEL',time+1);assert.equal(b.status,'cancelled');assert.deepEqual(changeBooking(b,'PAY',time+2),b);
});
test('storage rejects corruption, duplicate IDs, invalid seat and excessive orders',()=>{
  assert.throws(()=>decodeBookings('broken'));assert.throws(()=>decodeBookings(JSON.stringify({version:1,bookings:[make(),make()]})));
  assert.throws(()=>decodeBookings(JSON.stringify({version:1,bookings:[{...make(),seat:'9Z'}]})));
  assert.throws(()=>decodeBookings(JSON.stringify({version:1,bookings:Array.from({length:11},(_,i)=>make('N'+i))})));
  assert.throws(()=>decodeBookings(JSON.stringify({version:1,bookings:[{...make(),qrUntil:time+ORDER_TTL+1}]})));
});
