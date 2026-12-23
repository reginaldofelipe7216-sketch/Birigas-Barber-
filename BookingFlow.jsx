"use client";
import {useEffect,useState} from "react";
import {SERVICES,PAYMENT_METHODS,brl} from "../lib/catalog.js";
const payLabel={pix:"PIX",dinheiro:"Dinheiro",debito:"Cartão de débito",credito:"Cartão de crédito"};
export default function BookingFlow(){
 const [service,setService]=useState(SERVICES[0]);const [date,setDate]=useState("");
 const [slots,setSlots]=useState([]);const [time,setTime]=useState("");
 const [name,setName]=useState("");const [phone,setPhone]=useState("");
 const [payment,setPayment]=useState("pix");const [result,setResult]=useState(null);const [error,setError]=useState("");
 useEffect(()=>{if(!date)return;setTime("");
  fetch(`/api/availability?date=${date}&service=${service.id}`).then(r=>r.json())
   .then(d=>setSlots(d.slots||[])).catch(()=>setSlots([]));},[date,service]);
 async function submit(e){e.preventDefault();setError("");
  const r=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},
   body:JSON.stringify({name,phone,serviceId:service.id,date,time,paymentMethod:payment})});
  const d=await r.json();if(!r.ok){setError(d.error||"Não foi possível agendar.");return;}setResult(d);}
 if(result)return(<section><h2>Horário reservado!</h2><p>{result.message}</p>
  {result.whatsappUrl&&<p><a href={result.whatsappUrl}>Confirmar pelo WhatsApp da barbearia</a></p>}
  {result.manageUrl&&<p><a href={result.manageUrl}>Consultar ou cancelar meu agendamento</a></p>}</section>);
 return(<form onSubmit={submit} style={{display:"grid",gap:16,maxWidth:520,margin:"0 auto"}}>
  <label>Serviço<select value={service.id} onChange={e=>setService(SERVICES.find(s=>s.id===e.target.value))}>
   {SERVICES.map(s=><option key={s.id} value={s.id}>{s.name} — {brl(s.priceCents)}</option>)}</select></label>
  <label>Data<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
  <div>{slots.length===0&&date?<p>Nenhum horário livre nesse dia.</p>:slots.map(s=>
   <button type="button" key={s} onClick={()=>setTime(s)} aria-pressed={time===s}
    style={{margin:4,padding:"10px 14px",borderRadius:999,background:time===s?"#C6A15B":"#18181B",color:time===s?"#0B0B0D":"#fff"}}>{s}</button>)}</div>
  <label>Seu nome<input required value={name} onChange={e=>setName(e.target.value)}/></label>
  <label>Telefone com DDD<input required inputMode="tel" placeholder="(33) 99999-9999" value={phone} onChange={e=>setPhone(e.target.value)}/></label>
  <fieldset><legend>Forma de pagamento</legend>{PAYMENT_METHODS.map(p=>
   <label key={p} style={{display:"block"}}><input type="radio" name="pay" checked={payment===p} onChange={()=>setPayment(p)}/> {payLabel[p]}</label>)}</fieldset>
  {error&&<p role="alert">{error}</p>}
  <button disabled={!time} style={{background:"#C6A15B",color:"#0B0B0D",padding:16,borderRadius:999,fontWeight:800}}>Confirmar agendamento</button>
 </form>);}
