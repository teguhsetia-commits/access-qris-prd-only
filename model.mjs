export const STORAGE_KEY = 'access-prd-only-orders-v1';
export const ORDER_TTL = 15 * 60_000;
export const QR_TTL = 9 * 60_000;
export const stops = [{id:'WR',name:'Waru'},{id:'WO',name:'Wonokromo'},{id:'SGU',name:'Surabaya Gubeng'},{id:'ML',name:'Malang'}];
export const services = [
  {id:'supas',name:'Commuter Line Supas',number:'454',type:'lokal',from:'WR',to:'WO',departure:'06.15',arrival:'06.22',fare:6000,automatic:true},
  {id:'dhoho',name:'Commuter Line Dhoho',number:'412',type:'lokal',from:'WR',to:'WO',departure:'08.35',arrival:'08.44',fare:10000,automatic:true},
  {id:'jayabaya',name:'Jayabaya',number:'108',type:'antarkota',from:'SGU',to:'ML',departure:'09.10',arrival:'11.15',fare:45000,automatic:false},
  {id:'penataran',name:'Penataran',number:'431',type:'lokal',from:'SGU',to:'ML',departure:'12.20',arrival:'15.05',fare:12000,automatic:true},
];
export const seats = ['8A','8B','8C','8D','9A','9B','9C','9D'];
export const service = id => services.find(item=>item.id===id);
export const stopName = id => stops.find(item=>item.id===id)?.name || 'Stasiun tidak dikenal';
export const rupiah = number => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(number);
export const dateText = date => new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Jakarta'}).format(new Date(date+'T12:00:00+07:00'));
export const instantText = timestamp => new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Jakarta'}).format(timestamp)+' WIB';
export const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export function validDate(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;
  const parsed=new Date(value+'T12:00:00Z');
  return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
}
export function searchErrors(values){
  const errors={};
  if(!stops.some(s=>s.id===values.from))errors.from='Pilih stasiun asal.';
  if(!stops.some(s=>s.id===values.to))errors.to='Pilih stasiun tujuan.';
  if(values.from===values.to)errors.to='Tujuan harus berbeda dari stasiun asal.';
  if(!validDate(values.date))errors.date='Pilih tanggal yang valid.';
  if(![1,2,3,4].includes(Number(values.quantity)))errors.quantity='Pilih 1 sampai 4 penumpang.';
  return errors;
}
export function newBooking(input,now=Date.now(),nonce=globalThis.crypto.randomUUID().slice(0,8)){
  const trip=service(input.trip);
  if(!trip||!validDate(input.date)||![1,2,3,4].includes(Number(input.quantity)))throw new Error('Periksa data perjalanan.');
  if(!trip.automatic&&!seats.includes(input.seat))throw new Error('Pilih kursi yang tersedia pada contoh.');
  if(!/^[a-z0-9]{1,12}$/i.test(nonce))throw new Error('Identitas contoh tidak valid.');
  return {id:'PRD'+nonce.toUpperCase(),trip:trip.id,date:input.date,quantity:Number(input.quantity),seat:trip.automatic?'6D':input.seat,created:now,deadline:now+ORDER_TTL,qrUntil:now+QR_TTL,qrVersion:1,status:'pending',checks:0,delayed:false,failNext:false,lastCheckError:false};
}
export const bookingState = (booking,now=Date.now()) => booking.status==='pending'&&now>=booking.deadline?'expired':booking.status;
export const qrState = (booking,now=Date.now()) => bookingState(booking,now)!=='pending'?'unavailable':now>=booking.qrUntil?'expired':'active';
export const qrId = booking => `${booking.id}/Q${booking.qrVersion}`;
export function changeBooking(booking,event,now=Date.now()){
  const state=bookingState(booking,now);
  if(event==='PAY'&&state==='pending'&&qrState(booking,now)==='active')return {...booking,status:'verifying',checks:0,lastCheckError:false};
  if(event==='CANCEL'&&state==='pending')return {...booking,status:'cancelled'};
  if(event==='RENEW'&&state==='pending'&&qrState(booking,now)==='expired')return {...booking,qrUntil:Math.min(now+QR_TTL,booking.deadline),qrVersion:booking.qrVersion+1};
  if(event==='CHECK'&&state==='verifying'){
    if(booking.failNext)return {...booking,failNext:false,lastCheckError:true};
    const checks=booking.checks+1;
    return {...booking,checks,lastCheckError:false,status:checks>=(booking.delayed?3:1)?'paid':'verifying'};
  }
  return booking;
}
export function insertBooking(bookings,input,now=Date.now(),nonce){
  const existing=bookings.find(b=>b.trip===input.trip&&b.date===input.date&&b.quantity===Number(input.quantity)&&['pending','verifying'].includes(bookingState(b,now)));
  if(existing)return {bookings,booking:existing,reused:true};
  if(bookings.length>=10)throw new Error('Maksimal 10 pesanan contoh. Gunakan Skenario uji untuk memulai ulang.');
  const booking=newBooking(input,now,nonce);
  return {bookings:[booking,...bookings],booking,reused:false};
}
export function decodeBookings(raw){
  const data=JSON.parse(raw);
  if(data.version!==1||!Array.isArray(data.bookings)||data.bookings.length>10)throw new Error('Data contoh rusak.');
  const ids=new Set();
  for(const b of data.bookings){
    if(!b||!/^PRD[A-Z0-9]{1,12}$/.test(b.id)||ids.has(b.id)||!service(b.trip)||!validDate(b.date)||![1,2,3,4].includes(b.quantity)||!['pending','verifying','paid','cancelled'].includes(b.status)||!Number.isFinite(b.created)||!Number.isFinite(b.deadline)||b.deadline<=b.created||!Number.isFinite(b.qrUntil)||b.qrUntil<=b.created||b.qrUntil>b.deadline||!Number.isInteger(b.qrVersion)||b.qrVersion<1||!Number.isInteger(b.checks)||b.checks<0||typeof b.delayed!=='boolean'||typeof b.failNext!=='boolean'||typeof b.lastCheckError!=='boolean'||(service(b.trip).automatic?b.seat!=='6D':!seats.includes(b.seat)))throw new Error('Data contoh rusak.');
    ids.add(b.id);
  }
  return data.bookings;
}
