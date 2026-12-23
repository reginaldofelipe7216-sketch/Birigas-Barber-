import {NextResponse} from "next/server";
// Troca o code do OAuth por refresh token. Guarde o refresh_token em GOOGLE_REFRESH_TOKEN (servidor).
export async function GET(req){
 const code=new URL(req.url).searchParams.get("code");if(!code)return NextResponse.json({error:"sem code"},{status:400});
 const r=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
  body:new URLSearchParams({code,client_id:process.env.GOOGLE_CLIENT_ID,client_secret:process.env.GOOGLE_CLIENT_SECRET,
   redirect_uri:process.env.GOOGLE_REDIRECT_URI,grant_type:"authorization_code"})});
 const d=await r.json();
 return NextResponse.json({ok:r.ok,refresh_token:d.refresh_token||null,note:"Salve em GOOGLE_REFRESH_TOKEN e reinicie o servidor. Nao compartilhe."});}
