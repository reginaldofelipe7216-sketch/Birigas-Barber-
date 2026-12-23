import test from "node:test";import assert from "node:assert/strict";
import {availableSlots,canBook,normalizePhone,upsertClientByPhone,paymentState,autoConclude} from "../src/lib/availability.js";
import {confirmationMessage,waMeLink,sendWhatsApp} from "../src/lib/whatsapp.js";
const now=new Date("2026-12-22T08:00:00-03:00"); // terca
const base={dateISO:"2026-12-23",durationMin:60,now}; // quarta 8-21
test("horarios de funcionamento e domingo fechado",()=>{
 const s=availableSlots(base);assert.equal(s[0],"08:00");assert.equal(s.at(-1),"20:00");
 assert.deepEqual(availableSlots({...base,dateISO:"2026-12-27"}),[]);});
test("dois clientes no mesmo horario: segundo e recusado",()=>{
 const bookings=[{date:"2026-12-23",start:"10:00",end:"11:00",status:"confirmado"}];
 assert.equal(canBook({...base,bookings},"10:00"),false);
 assert.equal(canBook({...base,bookings},"11:00"),true);});
test("cancelamento libera o horario",()=>{
 const bookings=[{date:"2026-12-23",start:"10:00",end:"11:00",status:"cancelado"}];
 assert.equal(canBook({...base,bookings},"10:00"),true);});
test("reagendamento: sai do antigo, ocupa o novo",()=>{
 const bookings=[{date:"2026-12-23",start:"14:00",end:"15:00",status:"confirmado"}];
 assert.equal(canBook({...base,bookings},"10:00"),true);
 assert.equal(canBook({...base,bookings},"14:00"),false);});
test("bloqueio manual e hold vigente/expirado",()=>{
 assert.equal(canBook({...base,blocks:[{date:"2026-12-23",start:"09:00",end:"12:00"}]},"10:00"),false);
 const hold={date:"2026-12-23",start:"10:00",end:"11:00",expiresAt:"2026-12-22T08:10:00-03:00"};
 assert.equal(canBook({...base,holds:[hold]},"10:00"),false);
 assert.equal(canBook({...base,holds:[{...hold,expiresAt:"2026-12-22T07:59:00-03:00"}]},"10:00"),true);});
test("cliente retornando por telefone nao duplica",()=>{
 const clients=[];const a=upsertClientByPhone(clients,{name:"Joao",phone:"(33) 99999-0000"});
 const b=upsertClientByPhone(clients,{name:"Joao Silva",phone:"+55 33 99999-0000"});
 assert.equal(a.created,true);assert.equal(b.created,false);assert.equal(clients.length,1);
 assert.equal(normalizePhone("33999990000"),"5533999990000");});
test("pagamento escolhido != confirmado; auto-concluir",()=>{
 assert.equal(paymentState({paymentMethod:"pix",paymentConfirmedAt:null}),"pendente");
 assert.equal(paymentState({paymentMethod:"pix",paymentConfirmedAt:"2026-12-23T10:00:00-03:00"}),"confirmado");
 assert.equal(autoConclude({date:"2026-12-23",end:"11:00",status:"confirmado"},new Date("2026-12-23T11:01:00-03:00")),"concluido");
 assert.equal(autoConclude({date:"2026-12-23",end:"11:00",status:"cancelado"},new Date("2026-12-23T12:00:00-03:00")),"cancelado");});
test("mensagem WhatsApp exata e fallback wa.me sem simular envio",async()=>{
 const m=confirmationMessage({name:"Joao",serviceName:"Corte",dateBR:"23/12/2026",time:"10:00",priceCents:3500,paymentMethod:"pix"});
 assert.match(m,/Olá, Joao! Seu horário na Birigas Barber foi recebido\./);
 assert.match(m,/Valor: R\$\s?35,00/);assert.match(waMeLink("5533999447768",m),/^https:\/\/wa\.me\/5533999447768\?text=/);
 delete process.env.WHATSAPP_CLOUD_TOKEN;delete process.env.WHATSAPP_PHONE_NUMBER_ID;
 const r=await sendWhatsApp({to:"5533999990000",message:m});assert.equal(r.sent,false);assert.ok(r.fallbackUrl);});
