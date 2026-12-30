// Consulta/cancelamento por link seguro (token validado no servidor via API).
export default async function Consulta({params,searchParams}){
 const {id}=await params;const {t}=await searchParams;
 return(<main className="bb-page"><div className="bb-wrap">
 <header className="bb-hero">
  <div aria-hidden="true" className="bb-logo">B</div>
  <h1 className="bb-title" style={{fontSize:28}}>MEU <span className="gold">AGENDAMENTO</span></h1>
  <p className="bb-city">BIRIGAS BARBER</p>
 </header>
 <section className="bb-card">
  <p style={{color:"#c7cdd8",marginTop:0}}>Agendamento {id}</p>
  <form method="post" action={`/api/bookings/${id}/cancel`}>
   <input type="hidden" name="token" value={t||""}/>
   <button className="bb-danger">Cancelar este horário</button>
  </form>
  <p className="bb-hint">Para reagendar, cancele e escolha um novo horário em <a href="/agendar" className="bb-manage-link">/agendar</a>, ou chame a barbearia no WhatsApp.</p>
 </section>
 </div></main>);}
