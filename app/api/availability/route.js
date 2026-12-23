import {NextResponse} from "next/server";
import {SERVICES} from "../../../src/lib/catalog.js";
import {availableSlots} from "../../../src/lib/availability.js";
import {supabaseAdmin} from "../../../src/lib/supabase.js";
// Somente horarios livres; nenhum dado de cliente sai daqui.
export async function GET(req){
 const {searchParams}=new URL(req.url);const date=searchParams.get("date");
 const service=SERVICES.find(s=>s.id===searchParams.get("service"))||SERVICES[0];
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date||""))return NextResponse.json({error:"data invalida"},{status:400});
 const db=supabaseAdmin();const dayStart=`${date}T00:00:00-03:00`,dayEnd=`${date}T23:59:59-03:00`;
 const fmt=iso=>new Date(iso).toLocaleTimeString("pt-BR",{timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",hour12:false});
 const [bk,bl,hd]=await Promise.all([
  db.from("bookings").select("starts_at,ends_at,status").gte("starts_at",dayStart).lte("starts_at",dayEnd),
  db.from("blocks").select("starts_at,ends_at").gte("starts_at",dayStart).lte("starts_at",dayEnd),
  db.from("slot_holds").select("starts_at,ends_at,expires_at").gte("starts_at",dayStart).lte("starts_at",dayEnd)]);
 const map=(rows,extra={})=>(rows.data||[]).map(r=>({date,start:fmt(r.starts_at),end:fmt(r.ends_at),...extra,...(r.status?{status:r.status}:{}),...(r.expires_at?{expiresAt:r.expires_at}:{})}));
 return NextResponse.json({date,slots:availableSlots({dateISO:date,durationMin:service.durationMin,
  bookings:map(bk),blocks:map(bl),holds:map(hd)})});}
