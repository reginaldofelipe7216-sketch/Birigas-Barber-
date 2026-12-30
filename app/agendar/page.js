import BookingFlow from "../../src/components/BookingFlow.jsx";
export default function Agendar(){return(<main className="bb-page"><div className="bb-wrap">
 <header className="bb-hero">
  <div aria-hidden="true" className="bb-logo">B</div>
  <h1 className="bb-title">BIRIGAS <span className="gold">BARBER</span></h1>
  <p className="bb-city">RAUL SOARES · MG</p>
  <p className="bb-sub">Escolha o serviço, o dia e um horário livre.<br/>Leva menos de 1 minuto ✂️</p>
  <span className="bb-badge"><span className="dot" aria-hidden="true"/>Horários livres em tempo real</span>
 </header>
 <BookingFlow/>
 <footer className="bb-footer">Birigas Barber · Corte · Barba · Pigmentação</footer>
</div></main>);}
