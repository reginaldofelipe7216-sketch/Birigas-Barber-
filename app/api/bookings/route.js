import {NextResponse} from "next/server";
import {SERVICES,PAYMENT_METHODS} from "../../../src/lib/catalog.js";
import {normalizePhone} from "../../../src/lib/availability.js";
import {supabaseAdmin} from "../../../src/lib/supabase.js";
import {confirmationMessage,sendWhatsApp,waMeLink} from "../../../src/lib/whatsapp.js";
import {newBookingToken,bookingLink} from "../../../src/lib/secure-links.js";
import {syncBookingToGoogle} from "../../../src/lib/google-calendar.js";
export async function POST(req){
 const {name,phone,serviceId,date,time,paymentMethod}=await req.json();
 const service=SERVICES.find(s=>s.id===serviceId);
 if(!name||!service||!PAYMENT_METHODS.includes(paymentMethod)||!/^\d{4}-\d{2}-\d{2}$/.test(date||"")||!/^\d{2}:\d{2}$/.test(time||""))
  return NextResponse.json({error:"Dados invalidos"},{status:400});
 let normalized;try{normalized=normalizePhone(phone);}catch(e){return NextResponse.json({error:e.message},{status:400});}
 const {token,tokenHash}=newBookingToken();const db=supabaseAdmin();
 const {data:booking,error}=await db.rpc("reserve_booking",{p_name:name,p_phone:normalized,p_service_id:serviceId,
  p_starts_at:`${date}T${time}:00-03:00`,p_payment_method:paymentMethod,p_token_hash:tokenHash});
 if(error)return NextResponse.json({error:error.message.includes("ocupado")?"Esse horário acabou de ser reservado. Escolha outro.":error.message},{status:409});
 const dateBR=date.split("-").reverse().join("/");
 const message=confirmationMessage({name,serviceName:service.name,dateBR,time,priceCents:service.priceCents,paymentMethod});
 const whats=await sendWhatsApp({to:normalized,message});
 const endMin=Number(time.slice(0,2))*60+Number(time.slice(3))+service.durationMin;
 const end=String(Math.floor(endMin/60)).padStart(2,"0")+":"+String(endMin%60).padStart(2,"0");
 const g=await syncBookingToGoogle({serviceName:service.name,clientName:name,date,start:time,end}).catch(()=>({synced:false}));
 if(g.googleEventId)await db.from("bookings").update({google_event_id:g.googleEventId}).eq("id",booking.id);
 const base=process.env.NEXT_PUBLIC_SITE_URL||new URL(req.url).origin;
 return NextResponse.json({id:booking.id,message,manageUrl:bookingLink(base,booking.id,token),
  whatsappUrl:whats.sent?null:waMeLink(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,message)});}
