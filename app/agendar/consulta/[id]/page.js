// Consulta/cancelamento por link seguro (token validado no servidor via API).
export default async function Consulta({params,searchParams}){
 const {id}=await params;const {t}=await searchParams;
 return(<main style={{padding:24,maxWidth:520,margin:"0 auto"}}><h1>Meu agendamento</h1>
 <p>Agendamento {id}</p>
 <form method="post" action={`/api/bookings/${id}/cancel`}>
  <input type="hidden" name="token" value={t||""}/>
  <button style={{background:"#C6A15B",color:"#0B0B0D",padding:14,borderRadius:999,fontWeight:700}}>Cancelar este horário</button>
 </form><p>Para reagendar, cancele e escolha um novo horário em /agendar, ou chame a barbearia no WhatsApp.</p></main>);}
