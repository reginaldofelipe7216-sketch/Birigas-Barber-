import {NextResponse} from "next/server";
import {supabaseAdmin} from "../../../../src/lib/supabase.js";
// Recebe horarios ocupados do app do Muse e grava como bloqueios,
// para o site mostrar somente horarios realmente livres.
export async function POST(req){
 const expected=process.env.SYNC_TOKEN;
 if(!expected)return NextResponse.json({error:"Sincronizacao nao configurada"},{status:503});
 if(req.headers.get("x-sync-token")!==expected)
  return NextResponse.json({error:"Nao autorizado"},{status:401});
 const {blocks}=await req.json().catch(()=>({}));
 if(!Array.isArray(blocks))return NextResponse.json({error:"blocks invalido"},{status:400});
 const db=supabaseAdmin();
 const del=await db.from("blocks").delete().eq("reason","muse-app");
 if(del.error)return NextResponse.json({error:del.error.message},{status:500});
 const rows=blocks.filter(b=>b.starts_at&&b.ends_at).slice(0,1000)
  .map(b=>({starts_at:b.starts_at,ends_at:b.ends_at,reason:"muse-app"}));
 if(rows.length){const ins=await db.from("blocks").insert(rows);
  if(ins.error)return NextResponse.json({error:ins.error.message},{status:500});}
 return NextResponse.json({ok:true,count:rows.length});}
