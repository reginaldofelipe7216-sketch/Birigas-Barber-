"use client";
import {useEffect,useMemo,useState} from "react";
import {SERVICES,PAYMENT_METHODS,brl} from "../lib/catalog.js";
const payLabel={pix:"PIX",dinheiro:"Dinheiro",debito:"Débito",credito:"Crédito"};
const gold="#C6A15B",card="#18181B",line="#2e2e33";
const input={width:"100%",boxSizing:"border-box",padding:"15px 16px",borderRadius:14,border:`1px solid ${line}`,background:"#101013",color:"#fff",fontSize:16,outlineColor:gold};
const label={display:"block",fontWeight:700,marginBottom:10,fontSize:15};
const step={color:gold,fontWeight:800,marginRight:8};
function monthDays(base){const y=base.getFullYear(),m=base.getMonth();
 const first=new Date(y,m,1),last=new Date(y,m+1,0),today=new Date();today.setHours(0,0,0,0);
 const out=Array.from({length:first.getDay()},()=>null);
 for(let d=1;d<=last.getDate();d++){const x=new Date(y,m,d);
  out.push({iso:x.toLocaleDateString("en-CA"),day:d,sun:x.getDay()===0,past:x<today});}
 return out;}
export default function BookingFlow(){
 const [service,setService]=useState(SERVICES[0]);const [date,setDate]=useState("");
 const [slots,setSlots]=useState([]);const [loading,setLoading]=useState(false);const [time,setTime]=useState("");
 const [name,setName]=useState("");const [phone,setPhone]=useState("");
 const [payment,setPayment]=useState("pix");const [result,setResult]=useState(null);const [error,setError]=useState("");
 const [month,setMonth]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1);});
 const days=useMemo(()=>monthDays(month),[month]);
 const thisMonth=new Date();thisMonth.setDate(1);thisMonth.setHours(0,0,0,0);
 useEffect(()=>{if(!date)return;setTime("");setLoading(true);
  fetch(`/api/availability?date=${date}&service=${service.id}`).then(r=>r.json())
   .then(d=>setSlots(d.slots||[])).catch(()=>setSlots([])).finally(()=>setLoading(false));},[date,service]);
 async function submit(e){e.preventDefault();setError("");
  const r=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({name,phone,serviceId:service.id,date,time,paymentMethod:payment})});
  const d=await r.json();if(!r.ok){setError(d.error||"Não foi possível agendar.");return;}setResult(d);}
 if(result)return(<section style={{maxWidth:520,margin:"0 auto",background:card,border:`1px solid ${gold}`,borderRadius:20,padding:28,textAlign:"center"}}>
  <div style={{fontSize:52}}>✅</div><h2 style={{margin:"8px 0"}}>Horário reservado!</h2><p style={{color:"#d4d4d8"}}>{result.message}</p>
  {result.whatsappUrl&&<p><a href={result.whatsappUrl} style={{display:"block",background:"#25D366",color:"#062e16",fontWeight:800,padding:16,borderRadius:999,textDecoration:"none"}}>Confirmar pelo WhatsApp da barbearia</a></p>}
  {result.manageUrl&&<p><a href={result.manageUrl} style={{color:gold}}>Consultar ou cancelar meu agendamento</a></p>}</section>);
 const dateLabel=date?new Date(date+"T12:00").toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}):"";
 return(<form onSubmit={submit} style={{display:"grid",gap:22,maxWidth:520,margin:"0 auto"}}>
  <section style={{background:card,border:`1px solid ${line}`,borderRadius:20,padding:18}}>
   <span style={label}><span style={step}>1</span>Escolha o serviço</span>
   <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
    {SERVICES.map(s=>{const on=service.id===s.id;return(
     <button type="button" key={s.id} onClick={()=>setService(s)} aria-pressed={on}
      style={{textAlign:"left",padding:"14px",borderRadius:16,cursor:"pointer",border:`2px solid ${on?gold:line}`,background:on?"#241b0d":"#101013",color:"#fff"}}>
      <strong style={{display:"block",fontSize:15}}>{s.name}</strong>
      <span style={{color:gold,fontWeight:800}}>{brl(s.priceCents)}</span></button>);})}
   </div></section>
  <section style={{background:card,border:`1px solid ${line}`,borderRadius:20,padding:18}}>
   <span style={label}><span style={step}>2</span>Escolha o dia</span>
   <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
    <button type="button" disabled={month<=thisMonth} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}
     style={{width:42,height:42,borderRadius:"50%",border:`1px solid ${line}`,background:"#101013",color:"#fff",fontSize:20,cursor:"pointer",opacity:month<=thisMonth?.3:1}}>‹</button>
    <strong style={{textTransform:"capitalize",fontSize:17}}>{month.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</strong>
    <button type="button" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}
     style={{width:42,height:42,borderRadius:"50%",border:`1px solid ${line}`,background:"#101013",color:"#fff",fontSize:20,cursor:"pointer"}}>›</button>
   </div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:6,textAlign:"center"}}>
    {["dom","seg","ter","qua","qui","sex","sáb"].map(d=><small key={d} style={{color:"#a1a1aa",textTransform:"capitalize"}}>{d}</small>)}
    {days.map((d,i)=>d===null?<span key={"e"+i}/>:
     <button type="button" key={d.iso} disabled={d.sun||d.past} onClick={()=>setDate(d.iso)} aria-pressed={date===d.iso}
      style={{aspectRatio:"1",borderRadius:12,cursor:d.sun||d.past?"not-allowed":"pointer",opacity:d.sun||d.past?.3:1,fontWeight:800,fontSize:16,border:`2px solid ${date===d.iso?gold:line}`,background:date===d.iso?gold:"#101013",color:date===d.iso?"#0B0B0D":"#fff"}}>{d.day}</button>)}
   </div>
   <p style={{color:"#71717a",fontSize:13,margin:"10px 0 0"}}>Domingo fechado · toque num dia pra ver os horários livres</p>
   {date&&<><p style={{color:"#d4d4d8",textTransform:"capitalize",margin:"14px 0 8px"}}>{dateLabel}</p>
   {loading?<p style={{color:"#a1a1aa"}}>Buscando horários livres…</p>
    :slots.length===0?<p style={{color:"#fca5a5"}}>Nenhum horário livre nesse dia. Escolha outro dia 👆</p>
    :<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(76px,1fr))",gap:8}}>
      {slots.map(s=>(<button type="button" key={s} onClick={()=>setTime(s)} aria-pressed={time===s}
       style={{padding:"13px 0",borderRadius:999,cursor:"pointer",fontWeight:800,fontSize:16,border:`2px solid ${time===s?gold:line}`,background:time===s?gold:"#101013",color:time===s?"#0B0B0D":"#fff"}}>{s}</button>))}
     </div>}</>}
  </section>
  <section style={{background:card,border:`1px solid ${line}`,borderRadius:20,padding:18,display:"grid",gap:14}}>
   <span style={{...label,marginBottom:0}}><span style={step}>3</span>Seus dados</span>
   <input required aria-label="Seu nome" placeholder="Seu nome" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} style={input}/>
   <input required aria-label="Telefone com DDD" placeholder="Telefone com DDD — (33) 99999-9999" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} style={input}/>
   <span style={{...label,marginBottom:0}}>Forma de pagamento</span>
   <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
    {PAYMENT_METHODS.map(p=>(<button type="button" key={p} onClick={()=>setPayment(p)} aria-pressed={payment===p}
     style={{padding:"11px 16px",borderRadius:999,cursor:"pointer",fontWeight:700,border:`2px solid ${payment===p?gold:line}`,background:payment===p?gold:"#101013",color:payment===p?"#0B0B0D":"#fff"}}>{payLabel[p]}</button>))}
   </div></section>
  {error&&<p role="alert" style={{color:"#fca5a5",margin:0}}>{error}</p>}
  <div style={{position:"sticky",bottom:12,background:"rgba(24,24,27,.96)",border:`1px solid ${line}`,borderRadius:20,padding:14,boxShadow:"0 12px 32px rgba(0,0,0,.5)"}}>
   <p style={{margin:"0 0 10px",color:"#d4d4d8",fontSize:14}}>{service.name} · <strong style={{color:gold}}>{brl(service.priceCents)}</strong>
    {date&&time?<> · <span style={{textTransform:"capitalize"}}>{dateLabel}</span> às <strong>{time}</strong></>:<> · escolha dia e horário</>}</p>
   <button disabled={!time} style={{width:"100%",background:time?`linear-gradient(135deg,#e3c07f,${gold})`:"#3f3f46",color:"#0B0B0D",padding:17,border:0,borderRadius:999,fontWeight:900,fontSize:17,cursor:time?"pointer":"not-allowed"}}>
    {time?`Confirmar ${service.name} às ${time}`:"Escolha um horário"}</button>
  </div>
 </form>);}
