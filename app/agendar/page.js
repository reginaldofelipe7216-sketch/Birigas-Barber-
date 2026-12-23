import BookingFlow from "../../src/components/BookingFlow.jsx";
export default function Agendar(){return(<main style={{minHeight:"100dvh",background:"radial-gradient(120% 60% at 50% 0%,#2a2113 0%,#0B0B0D 55%)",padding:"28px 18px 48px"}}>
 <header style={{textAlign:"center",maxWidth:520,margin:"0 auto 22px"}}>
  <div aria-hidden="true" style={{width:76,height:76,margin:"0 auto 12px",borderRadius:"50%",border:"2px solid #C6A15B",display:"grid",placeItems:"center",fontSize:42,color:"#C6A15B",fontFamily:"Georgia,serif",background:"#18181B",boxShadow:"0 0 32px rgba(198,161,91,.35)"}}>B</div>
  <h1 style={{margin:0,fontFamily:"Georgia,serif",letterSpacing:2,fontSize:32}}>BIRIGAS <span style={{color:"#C6A15B"}}>BARBER</span></h1>
  <p style={{color:"#C6A15B",letterSpacing:3,fontSize:12,margin:"6px 0"}}>RAUL SOARES · MG</p>
  <p style={{color:"#d4d4d8",margin:0}}>Escolha o serviço, o dia e um horário livre.<br/>Leva menos de 1 minuto ✂️</p>
 </header>
 <BookingFlow/>
 <footer style={{textAlign:"center",color:"#71717a",fontSize:13,marginTop:28}}>Birigas Barber · Corte · Barba · Pigmentação</footer>
</main>);}
