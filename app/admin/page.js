// Painel do barbeiro: proteja com Supabase Auth (role=admin) no deploy.
// Agenda dia/semana/mes, status e faturamento leem do mesmo banco da pagina publica.
import {supabaseAdmin} from "../../src/lib/supabase.js";
import {brl} from "../../src/lib/catalog.js";
export const dynamic="force-dynamic";
export default async function Admin(){
 const db=supabaseAdmin();
 const {data:bookings}=await db.from("bookings")
  .select("id,starts_at,ends_at,price_cents,payment_method,payment_confirmed_at,status,clients(name,phone),services(name)")
  .order("starts_at",{ascending:true}).limit(500);
 const rows=bookings||[];const now=new Date();
 const recebido=rows.filter(b=>b.status==="concluido").reduce((a,b)=>a+b.price_cents,0);
 const pendente=rows.filter(b=>["pendente","confirmado"].includes(b.status)&&new Date(b.starts_at)>now).reduce((a,b)=>a+b.price_cents,0);
 return(<main className="bb-page"><div className="bb-wrap-wide">
 <h1 className="bb-admin-title">BIRIGAS <span className="gold">BARBER</span> — Painel</h1>
 <div className="bb-stats">
  <div className="bb-stat"><small>Recebido (concluídos)</small><strong>{brl(recebido)}</strong></div>
  <div className="bb-stat blue"><small>Pendente / projeção</small><strong>{brl(pendente)}</strong></div>
 </div>
 <div className="bb-table-wrap"><table className="bb-table"><thead><tr><th>Data/hora</th><th>Cliente</th><th>Telefone</th><th>Serviço</th><th>Valor</th><th>Pagamento</th><th>Status</th></tr></thead>
 <tbody>{rows.map(b=><tr key={b.id}><td>{new Date(b.starts_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</td>
 <td>{b.clients?.name}</td><td>{b.clients?.phone}</td><td>{b.services?.name}</td><td>{brl(b.price_cents)}</td>
 <td>{b.payment_method}{b.payment_confirmed_at?" (confirmado)":" (pendente)"}</td><td>{b.status}</td></tr>)}</tbody></table></div>
 </div></main>);}
