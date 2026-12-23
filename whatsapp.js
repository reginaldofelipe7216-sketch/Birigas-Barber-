import {brl} from "./catalog.js";
export function confirmationMessage({name,serviceName,dateBR,time,priceCents,paymentMethod}){
 const pay={pix:"PIX",dinheiro:"Dinheiro",debito:"Cartão de débito",credito:"Cartão de crédito"}[paymentMethod]||paymentMethod;
 return `Olá, ${name}! Seu horário na Birigas Barber foi recebido.\n\nServiço: ${serviceName}\nData: ${dateBR}\nHorário: ${time}\nValor: ${brl(priceCents)}\nPagamento: ${pay}\n\nAgradecemos pela preferência!\n\nBirigas Barber.`;
}
export function waMeLink(phone,message){return `https://wa.me/${String(phone).replace(/\D/g,"")}?text=${encodeURIComponent(message)}`;}
// Envio oficial. Sem token configurado, retorna fallback wa.me (nunca simula envio).
export async function sendWhatsApp({to,message,fetchImpl=fetch}){
 const token=process.env.WHATSAPP_CLOUD_TOKEN,id=process.env.WHATSAPP_PHONE_NUMBER_ID;
 if(!token||!id)return{sent:false,fallbackUrl:waMeLink(to,message),reason:"WhatsApp Cloud API nao configurada"};
 const r=await fetchImpl(`https://graph.facebook.com/v21.0/${id}/messages`,{method:"POST",
  headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
  body:JSON.stringify({messaging_product:"whatsapp",to,type:"text",text:{body:message}})});
 if(!r.ok)return{sent:false,fallbackUrl:waMeLink(to,message),reason:`Cloud API HTTP ${r.status}`};
 return{sent:true};
}
