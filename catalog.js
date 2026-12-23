export const SERVICES=[
 {id:"corte",name:"Corte",priceCents:3500,durationMin:60},
 {id:"barba",name:"Barba",priceCents:2500,durationMin:60},
 {id:"sobrancelha",name:"Sobrancelha",priceCents:1500,durationMin:60},
 {id:"pezinho",name:"Pezinho",priceCents:1500,durationMin:60},
 {id:"pigmentacao",name:"Pigmentação",priceCents:3000,durationMin:60},
 {id:"corte-barba",name:"Corte + Barba",priceCents:6000,durationMin:60},
 {id:"corte-barba-pigmentacao",name:"Corte + Barba + Pigmentação",priceCents:8500,durationMin:60},
 {id:"corte-sobrancelha",name:"Corte + Sobrancelha",priceCents:4500,durationMin:60}];
// 0=domingo ... 6=sabado; [abre,fecha] em minutos; ultimo inicio = fecha-duracao
export const BUSINESS_HOURS={0:null,1:[480,1080],2:[480,1200],3:[480,1260],4:[480,1260],5:[420,1260],6:[420,1020]};
export const PAYMENT_METHODS=["pix","dinheiro","debito","credito"];
export const BOOKING_STATUSES=["pendente","confirmado","em_atendimento","concluido","cancelado","nao_compareceu"];
export const brl=c=>(c/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
