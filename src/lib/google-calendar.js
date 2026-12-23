// Google Calendar via OAuth 2.0 (refresh token do proprietario, guardado no servidor).
// O banco e a fonte principal; o Calendar e sincronizacao/anti-conflito.
export function googleAuthUrl(){
 const p=new URLSearchParams({client_id:process.env.GOOGLE_CLIENT_ID,redirect_uri:process.env.GOOGLE_REDIRECT_URI,
  response_type:"code",scope:"https://www.googleapis.com/auth/calendar.events",access_type:"offline",prompt:"consent"});
 return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;}
async function accessToken(fetchImpl){
 const r=await fetchImpl("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
  body:new URLSearchParams({client_id:process.env.GOOGLE_CLIENT_ID,client_secret:process.env.GOOGLE_CLIENT_SECRET,
   refresh_token:process.env.GOOGLE_REFRESH_TOKEN,grant_type:"refresh_token"})});
 if(!r.ok)throw new Error(`Google OAuth HTTP ${r.status}`);return (await r.json()).access_token;}
// idempotente: usa google_event_id salvo; sem ele, cria e devolve o id para gravar (evita duplicar).
export async function syncBookingToGoogle(booking,{fetchImpl=fetch}={}){
 if(!process.env.GOOGLE_REFRESH_TOKEN)return{synced:false,reason:"Google nao conectado"};
 const token=await accessToken(fetchImpl);
 const cal=encodeURIComponent(process.env.GOOGLE_CALENDAR_ID||"primary");
 const event={summary:`${booking.serviceName} — ${booking.clientName}`,
  start:{dateTime:`${booking.date}T${booking.start}:00`,timeZone:"America/Sao_Paulo"},
  end:{dateTime:`${booking.date}T${booking.end}:00`,timeZone:"America/Sao_Paulo"}};
 const url=booking.googleEventId
  ?`https://www.googleapis.com/calendar/v3/calendars/${cal}/events/${booking.googleEventId}`
  :`https://www.googleapis.com/calendar/v3/calendars/${cal}/events`;
 const r=await fetchImpl(url,{method:booking.googleEventId?"PATCH":"POST",
  headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(event)});
 if(!r.ok)return{synced:false,reason:`Calendar HTTP ${r.status}`};
 return{synced:true,googleEventId:(await r.json()).id};}
export async function removeFromGoogle(googleEventId,{fetchImpl=fetch}={}){
 if(!googleEventId||!process.env.GOOGLE_REFRESH_TOKEN)return{synced:false};
 const token=await accessToken(fetchImpl);const cal=encodeURIComponent(process.env.GOOGLE_CALENDAR_ID||"primary");
 const r=await fetchImpl(`https://www.googleapis.com/calendar/v3/calendars/${cal}/events/${googleEventId}`,
  {method:"DELETE",headers:{Authorization:`Bearer ${token}`}});
 return{synced:r.ok||r.status===404};}
