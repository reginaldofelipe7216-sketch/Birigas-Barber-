import {NextResponse} from "next/server";
import {supabaseAdmin} from "../../../../src/lib/supabase.js";
// Cancela agendamento do site a pedido do dono (via Muse), liberando o horario.
export async function POST(req){
 const expected=process.env.SYNC_TOKEN;
 if(!expected)return NextResponse.json({error:"Sincronizacao nao configurada"},{status:503});
 if(req.headers.get("x-sync-token")!==expected)
  return NextResponse.json({error:"Nao autorizado"},{status:401});
 const {name,starts_at}=await req.json().catch(()=>({}));
 if(!starts_at)return NextResponse.json({error:"starts_at obrigatorio"},{status:400});
 const db=supabaseAdmin();
 let q=db.from("bookings").update({status:"cancelado"})
  .eq("starts_at",starts_at).neq("status","cancelado").select("id,status");
 const {data,error}=await q;
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({ok:true,cancelled:(data||[]).length,ids:(data||[]).map(r=>r.id)});}
