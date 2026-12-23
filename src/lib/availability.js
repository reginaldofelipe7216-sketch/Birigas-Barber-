import {BUSINESS_HOURS} from "./catalog.js";
export const ACTIVE_STATUSES=new Set(["pendente","confirmado","em_atendimento"]);
export function normalizePhone(raw){let d=String(raw||"").replace(/\D/g,"");if(d.startsWith("55")&&d.length>11)d=d.slice(2);if(d.length<10||d.length>11)throw new Error("Telefone invalido: informe DDD + numero");return "55"+d;}
export function overlaps(aStart,aEnd,bStart,bEnd){return aStart<bEnd&&bStart<aEnd;}
const toMin=s=>{const[h,m]=s.split(":").map(Number);return h*60+m;};
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
// dateISO=YYYY-MM-DD (America/Sao_Paulo). bookings/blocks/holds: {date,start:"HH:MM",end:"HH:MM",status?,expiresAt?}
export function availableSlots({dateISO,durationMin=60,bookings=[],blocks=[],holds=[],now=new Date(),stepMin=60}){
 const dow=new Date(dateISO+"T12:00:00Z").getUTCDay();const hours=BUSINESS_HOURS[dow];if(!hours)return[];
 const busy=[];
 for(const b of bookings)if(b.date===dateISO&&ACTIVE_STATUSES.has(b.status))busy.push([toMin(b.start),toMin(b.end)]);
 for(const b of blocks)if(b.date===dateISO)busy.push([toMin(b.start),toMin(b.end)]);
 for(const h of holds)if(h.date===dateISO&&new Date(h.expiresAt)>now)busy.push([toMin(h.start),toMin(h.end)]);
 const todayISO=now.toLocaleDateString("en-CA",{timeZone:"America/Sao_Paulo"});
 const nowMin=Number(now.toLocaleString("en-US",{timeZone:"America/Sao_Paulo",hour12:false,hour:"2-digit"}))*60+Number(now.toLocaleString("en-US",{timeZone:"America/Sao_Paulo",minute:"2-digit"}));
 const out=[];
 for(let s=hours[0];s+durationMin<=hours[1];s+=stepMin){
   if(dateISO<todayISO)continue;
   if(dateISO===todayISO&&s<=nowMin)continue;
   if(!busy.some(([bs,be])=>overlaps(s,s+durationMin,bs,be)))out.push(fmt(s));
 }
 return out;
}
export function canBook(args,start){return availableSlots(args).includes(start);}
// Cliente retornando: identifica por telefone normalizado, sem duplicar cadastro.
export function upsertClientByPhone(clients,{name,phone}){
 const normalized=normalizePhone(phone);
 const found=clients.find(c=>c.phone===normalized);
 if(found){found.name=name||found.name;return{client:found,created:false};}
 const client={id:globalThis.crypto?.randomUUID?.()||String(Date.now()),name,phone:normalized};
 clients.push(client);return{client,created:true};
}
// Pagamento escolhido != pagamento confirmado.
export function paymentState(booking){return booking.paymentConfirmedAt?"confirmado":"pendente";}
export function autoConclude(booking,now=new Date()){
 if(!["pendente","confirmado","em_atendimento"].includes(booking.status))return booking.status;
 const end=new Date(`${booking.date}T${booking.end}:00-03:00`);
 return now>end?"concluido":booking.status;
}
