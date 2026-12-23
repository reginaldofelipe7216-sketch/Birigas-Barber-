import {NextResponse} from "next/server";
import {supabaseAdmin} from "../../../../../src/lib/supabase.js";
import {hashToken} from "../../../../../src/lib/secure-links.js";
import {removeFromGoogle} from "../../../../../src/lib/google-calendar.js";
export async function POST(req,{params}){
 const {id}=await params;const form=await req.formData();const token=form.get("token")||"";
 const db=supabaseAdmin();
 const {data:bk}=await db.from("bookings").select("google_event_id").eq("id",id).maybeSingle();
 const {data:ok,error}=await db.rpc("cancel_booking_by_token",{p_id:id,p_token_hash:hashToken(token)});
 if(error||!ok)return NextResponse.json({error:"Link invalido ou agendamento ja cancelado"},{status:400});
 if(bk?.google_event_id)await removeFromGoogle(bk.google_event_id).catch(()=>{});
 return NextResponse.redirect(new URL("/agendar?cancelado=1",req.url));}
