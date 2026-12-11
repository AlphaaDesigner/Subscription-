"use client";

import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Bot,Send,ArrowUpRight,Minimize2} from "lucide-react";

type Product={id:string;name:string;category?:string;description?:string;price?:number;badge?:string};
type ChatMessage={role:"assistant"|"user";text:string;links?:{label:string;href:string}[]};
const quickQuestions=["How do I place an order?","How can I pay?","What subscriptions are available?","How do I track my order?"];

function answerQuestion(raw:string,products:Product[]):ChatMessage{
 const q=raw.toLowerCase().trim();
 if(/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q)) return {role:"assistant",text:"Hello! 👋 Welcome to ALPHAA DESIGNER. I’m your store assistant. I can help you find subscriptions, understand ordering and payments, or track an order. What would you like to know?"};
 if(/(price|cost|how much|pricing|cheap|fee)/.test(q)){
  const matches=products.filter(p=>q.includes(p.name.toLowerCase())||p.name.toLowerCase().split(/\s+/).some(w=>w.length>3&&q.includes(w)));
  if(matches.length){const p=matches[0];return {role:"assistant",text:p.name+" is currently listed at "+new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(p.price||0)+" as a catalogue estimate. Final price and currency are confirmed by customer care before payment. Would you like to view it?",links:[{label:"View subscription",href:"/shop"},{label:"Contact customer care",href:"/contact"}]};}
  return {role:"assistant",text:"Our catalogue displays estimated prices in USD. The final amount and payment currency are confirmed by customer care before you pay. Tell me which subscription you’re interested in, or browse the store.",links:[{label:"Browse subscriptions",href:"/shop"},{label:"Ask customer care",href:"/contact"}]};
 }
 if(/(available|catalog|subscriptions|tools|products|sell|offer|have)/.test(q)){
  const names=products.slice(0,10).map(p=>p.name);
  return {role:"assistant",text:"We currently list "+products.length+" digital tools and subscriptions. Some options include "+names.join(", ")+". Availability can change, so open the catalogue for the latest listings.",links:[{label:"Browse all subscriptions",href:"/shop"}]};
 }
 if(/(order|buy|purchase|checkout|how do i get|place)/.test(q)) return {role:"assistant",text:"Ordering is simple: 1) Browse the subscriptions and choose what you need. 2) Add your selection to the cart. 3) Go to checkout and enter your contact details and country. 4) Create your order. Customer care will confirm the final amount and payment instructions before you pay.",links:[{label:"Explore subscriptions",href:"/shop"},{label:"Open my cart",href:"/cart"}]};
 if(/(pay|payment|bank|transfer|account number|card|currency)/.test(q)) return {role:"assistant",text:"For customers in Nigeria, payment is by bank transfer. Request the verified account details from customer care after creating your order. Customers outside Nigeria should message customer care for the payment methods available in their country. Please wait for the final amount and official instructions before sending money.",links:[{label:"Contact customer care",href:"/contact"}]};
 if(/(delivery|deliver|fulfil|receive|activation|when.*get|how long)/.test(q)) return {role:"assistant",text:"These are digital subscription orders. Fulfilment is handled manually after payment is reviewed. Processing time and availability can vary by product, so customer care will confirm the expected delivery or activation details for your order. You can track an existing order on the tracking page.",links:[{label:"Track my order",href:"/track"},{label:"Contact customer care",href:"/contact"}]};
 if(/(track|status|reference|order number)/.test(q)) return {role:"assistant",text:"You can track your order from the Track Order page using the order reference, checkout email and private tracking key. Keep your tracking key private. If you need help finding your order, contact customer care.",links:[{label:"Track an order",href:"/track"}]};
 if(/(refund|cancel|return)/.test(q)) return {role:"assistant",text:"Refund requests are handled according to our Refund Policy and the status of the order. Please read the policy before placing an order. For a specific order, contact customer care with your order reference.",links:[{label:"Read refund policy",href:"/refund-policy"},{label:"Contact customer care",href:"/contact"}]};
 if(/(account|register|sign.?up|login|password)/.test(q)) return {role:"assistant",text:"You can create an account using your name, email and password. An account helps you view your recent orders. You can also place an order as a guest and track it using your order reference, email and private tracking key.",links:[{label:"Create an account",href:"/register"},{label:"Sign in",href:"/login"}]};
 if(/(human|agent|support|customer care|contact|person|talk to)/.test(q)) return {role:"assistant",text:"Of course. Our customer care team can help with product availability, payment instructions and order-specific questions. You can reach us on WhatsApp at +234 901 291 9410 or by email at alphaadesigner1@gmail.com.",links:[{label:"Contact page",href:"/contact"}]};
 const match=products.find(p=>q.includes(p.name.toLowerCase()));
 if(match) return {role:"assistant",text:"I found "+match.name+" in our catalogue. "+(match.description||"Open the catalogue to see its current details and options.")+" Prices shown are estimates until customer care confirms your order.",links:[{label:"View subscriptions",href:"/shop"}]};
 return {role:"assistant",text:"I’m sorry, I don’t have a reliable answer to that yet. I can help with subscriptions, catalogue prices, ordering, payments, delivery, accounts and order tracking. For anything specific or not covered here, please contact our customer care team so they can assist you.",links:[{label:"Browse subscriptions",href:"/shop"},{label:"Contact customer care",href:"/contact"}]};
}

export function CustomerAssistant(){
 const [open,setOpen]=useState(false);
 const [draft,setDraft]=useState("");
 const [busy,setBusy]=useState(false);
 const [products,setProducts]=useState<Product[]>([]);
 const [messages,setMessages]=useState<ChatMessage[]>([{role:"assistant",text:"Welcome to ALPHAA DESIGNER! 👋 I’m your store assistant. Ask me about subscriptions, prices, ordering, payment or tracking an order."}]);
 const endRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{fetch("/api/catalog",{cache:"no-store"}).then(r=>r.json()).then(d=>{if(Array.isArray(d.products))setProducts(d.products)}).catch(()=>{});},[]);
 useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth",block:"end"});},[messages,open]);
 const send=(text=draft)=>{const value=text.trim();if(!value||busy)return;setMessages(prev=>[...prev,{role:"user",text:value}]);setDraft("");setBusy(true);window.setTimeout(()=>{setMessages(prev=>[...prev,answerQuestion(value,products)]);setBusy(false)},320);};
 return <div className="fixed bottom-[88px] right-4 z-[70] md:bottom-6 md:right-6">
  {open&&<section role="dialog" aria-label="ALPHAA store assistant" className="mb-3 flex h-[min(620px,calc(100dvh-190px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-[24px] border border-[#dce8f5] bg-white shadow-[0_24px_80px_rgba(3,19,50,.24)]">
   <header className="flex items-center justify-between bg-gradient-to-r from-[#061735] via-[#07447f] to-[#0878d1] p-4 text-white"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl border border-white/20 bg-white/10"><Bot size={22}/></div><div><p className="text-sm font-black">ALPHAA Assistant</p><p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-blue-100"><span className="h-1.5 w-1.5 rounded-full bg-[#5df2a3]"/> Online · Store help</p></div></div><button onClick={()=>setOpen(false)} aria-label="Minimise assistant" className="rounded-lg p-2 text-white/80 hover:bg-white/10"><Minimize2 size={18}/></button></header>
   <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6f9fd] p-3.5"><div className="mx-auto mb-2 w-fit rounded-full border border-[#e3edf8] bg-white px-3 py-1 text-[10px] font-semibold text-[#8290a5]">Ask us anything about the store</div>
    {messages.map((m,i)=><div key={i} className={"flex "+(m.role==="user"?"justify-end":"justify-start")}><div className={"max-w-[88%] rounded-2xl px-3.5 py-3 text-[12px] leading-6 shadow-sm "+(m.role==="user"?"rounded-br-md bg-[#0878d1] text-white":"rounded-bl-md border border-[#e5edf6] bg-white text-[#263b59]")}>{m.text}{m.links&&<div className="mt-2 flex flex-wrap gap-2">{m.links.map(link=><Link key={link.label} href={link.href} onClick={()=>setOpen(false)} className="inline-flex items-center gap-1 rounded-lg bg-[#edf6ff] px-2.5 py-1.5 text-[10px] font-extrabold text-[#0868b8]">{link.label}<ArrowUpRight size={11}/></Link>)}</div>}</div></div>)}
    {busy&&<div className="w-fit rounded-2xl rounded-bl-md border border-[#e5edf6] bg-white px-4 py-3 text-xs text-[#8290a5]">Thinking…</div>}<div ref={endRef}/>
   </div>
   {messages.length===1&&<div className="flex flex-wrap gap-2 border-t border-[#edf1f6] bg-white px-3 pt-3">{quickQuestions.map(q=><button key={q} onClick={()=>send(q)} className="rounded-full border border-[#dce9f7] bg-[#f6faff] px-3 py-2 text-[10px] font-bold text-[#1769aa] transition hover:border-[#8fc9fa]">{q}</button>)}</div>}
   <form onSubmit={e=>{e.preventDefault();send()}} className="flex items-center gap-2 border-t border-[#e8eef6] bg-white p-3"><input value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type your question…" aria-label="Your question" className="min-w-0 flex-1 rounded-xl border border-[#dfe9f4] bg-[#f8fbff] px-3.5 py-3 text-xs text-[#142744] outline-none placeholder:text-[#9aa7b8] focus:border-[#168be8]"/><button type="submit" disabled={!draft.trim()||busy} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0878d1] to-[#20b8ee] text-white shadow-md shadow-blue-900/15 disabled:opacity-40"><Send size={17}/></button></form>
   <div className="bg-white pb-2 text-center text-[9px] text-[#a0aaba]">For order-specific help, contact our human customer care team.</div>
  </section>}
  <button type="button" onClick={()=>setOpen(v=>!v)} aria-label={open?"Close assistant":"Chat with ALPHAA Assistant"} aria-expanded={open} className="ml-auto flex h-14 items-center gap-2 rounded-full bg-gradient-to-r from-[#061735] to-[#0878d1] px-4 text-white shadow-[0_12px_35px_rgba(8,120,209,.35)] transition hover:-translate-y-1 hover:shadow-xl"><span className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Bot size={20}/></span><span className="pr-1 text-xs font-extrabold">{open?"Close chat":"Ask us"}</span>{!open&&<span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#45df91]"/>}</button>
 </div>;
}
