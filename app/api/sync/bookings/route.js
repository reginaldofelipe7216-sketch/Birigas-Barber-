import {NextResponse} from "next/server";
import {supabaseAdmin} from "../../../../src/lib/supabase.js";

// Rota privada de sincronizacao site -> app do Muse.
// Protegida pelo cabecalho x-sync-token, comparado com SYNC_TOKEN (Vercel).
// Sem SYNC_TOKEN configurado, a rota fica fechada.
export async function GET(req){
 const expected=process.env.SYNC_TOKEN;
 if(!expected)return NextResponse.json({error:"Sincronizacao nao configurada"},{status:503});
 if(req.headers.get("x-sync-token")!==expected)
  return NextResponse.json({error:"Nao autorizado"},{status:401});
 const url=new URL(req.url);
 const since=url.searchParams.get("since")||"1970-01-01T00:00:00Z";
 const db=supabaseAdmin();
 const {data,error}=await db.from("bookings")
  .select("id,service_id,starts_at,ends_at,price_cents,payment_method,status,created_at,updated_at,clients(name,phone),services(name)")
  .gte("updated_at",since)
  .order("starts_at",{ascending:true})
  .limit(500);
 if(error)return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({bookings:data||[]});
}
