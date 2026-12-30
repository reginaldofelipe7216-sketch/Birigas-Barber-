"use client";
import {useEffect,useMemo,useState} from "react";
import {SERVICES,PAYMENT_METHODS,brl} from "../lib/catalog.js";
const payLabel={pix:"PIX",dinheiro:"Dinheiro",debito:"Débito",credito:"Crédito"};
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
 if(result)return(<section className="bb-card bb-success">
  <div className="bb-success-icon" aria-hidden="true">✓</div><h2>Horário reservado!</h2><p>{result.message}</p>
  {result.whatsappUrl&&<p><a href={result.whatsappUrl} className="bb-whats">Confirmar pelo WhatsApp da barbearia</a></p>}
  {result.manageUrl&&<p><a href={result.manageUrl} className="bb-manage-link">Consultar ou cancelar meu agendamento</a></p>}</section>);
 const dateLabel=date?new Date(date+"T12:00").toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}):"";
 return(<form onSubmit={submit} className="bb-form">
  <section className="bb-card">
   <span className="bb-step-label"><span className="bb-step-num">1</span>Escolha o serviço</span>
   <div className="bb-grid-services">
    {SERVICES.map(s=>{const on=service.id===s.id;return(
     <button type="button" key={s.id} onClick={()=>setService(s)} aria-pressed={on} className="bb-choice">
      <strong>{s.name}</strong>
      <span className="price">{brl(s.priceCents)}</span></button>);})}
   </div></section>
  <section className="bb-card">
   <span className="bb-step-label"><span className="bb-step-num">2</span>Escolha o dia e o horário</span>
   <div className="bb-month-bar">
    <button type="button" aria-label="Mês anterior" disabled={month<=thisMonth} onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))}
     className="bb-nav-btn">‹</button>
    <strong className="bb-month-name">{month.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</strong>
    <button type="button" aria-label="Próximo mês" onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))}
     className="bb-nav-btn">›</button>
   </div>
   <div className="bb-cal">
    {["dom","seg","ter","qua","qui","sex","sáb"].map(d=><small key={d}>{d}</small>)}
    {days.map((d,i)=>d===null?<span key={"e"+i}/>:
     <button type="button" key={d.iso} disabled={d.sun||d.past} onClick={()=>setDate(d.iso)} aria-pressed={date===d.iso}
      className="bb-day">{d.day}</button>)}
   </div>
   <p className="bb-hint">Domingo fechado · toque num dia pra ver os horários livres</p>
   {date&&<><p className="bb-date-label">{dateLabel}</p>
   {loading?<p className="bb-loading">Buscando horários livres…</p>
    :slots.length===0?<p className="bb-empty">Nenhum horário livre nesse dia. Escolha outro dia 👆</p>
    :<div className="bb-slots">
      {slots.map(s=>(<button type="button" key={s} onClick={()=>setTime(s)} aria-pressed={time===s}
       className="bb-slot">{s}</button>))}
     </div>}</>}
  </section>
  <section className="bb-card bb-fields">
   <span className="bb-step-label" style={{marginBottom:0}}><span className="bb-step-num">3</span>Seus dados</span>
   <input required aria-label="Seu nome" placeholder="Seu nome" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="bb-input"/>
   <input required aria-label="Telefone com DDD" placeholder="Telefone com DDD — (33) 99999-9999" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} className="bb-input"/>
   <span className="bb-step-label" style={{marginBottom:0}}>Forma de pagamento</span>
   <div className="bb-pay-row">
    {PAYMENT_METHODS.map(p=>(<button type="button" key={p} onClick={()=>setPayment(p)} aria-pressed={payment===p}
     className="bb-pay">{payLabel[p]}</button>))}
   </div></section>
  {error&&<p role="alert" className="bb-error">{error}</p>}
  <div className="bb-summary">
   <p>{service.name} · <span className="gold">{brl(service.priceCents)}</span>
    {date&&time?<> · <span className="cap">{dateLabel}</span> às <strong>{time}</strong></>:<> · escolha dia e horário</>}</p>
   <button disabled={!time} className="bb-confirm">
    {time?`Confirmar ${service.name} às ${time}`:"Escolha um horário"}</button>
  </div>
 </form>);}
