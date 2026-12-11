"use client";
import Link from "next/link";
import { useEffect,useMemo,useState } from "react";
import { AlertCircle,CheckCircle2,Loader2,LockKeyhole,MessageCircle,UploadCloud } from "lucide-react";
import { products } from "@/lib/catalog";
type CartItem={id:string;quantity:number;tierId?:string;tierName?:string;unitPrice?:number};
type CreatedOrder={order:{order_reference:string;total:number;currency:string};trackingToken:string;notice:string};
export function CheckoutClient(){
 const formatUsd=(amount:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(amount);
 const [cart,setCart]=useState<CartItem[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [name,setName]=useState("");
 const [email,setEmail]=useState("");
 const [phone,setPhone]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [created,setCreated]=useState<CreatedOrder|null>(null);
 const [proof,setProof]=useState<File|null>(null);
 const [note,setNote]=useState("");
 const [proofBusy,setProofBusy]=useState(false);
 const [proofMessage,setProofMessage]=useState("");
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem("alphaa-cart")||"[]"))}catch{setCart([])}setLoaded(true)},[]);
 const rows=useMemo(()=>cart.map(item=>({...item,product:products.find(p=>p.id===item.id)})).filter(row=>row.product),[cart]);
 const total=rows.reduce((sum,row)=>sum+(row.product?.price||0)*(row.tierId==="premium"?2:row.tierId==="standard"?1.5:1)*row.quantity,0);
 async function createOrder(e:React.FormEvent){
  e.preventDefault();setError("");setBusy(true);
  try{
   const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,phone,currency:"USD",items:rows.map(row=>({id:row.id,quantity:row.quantity,tierId:row.tierId||"basic"}))})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Order creation failed.");
   setCreated(data);localStorage.setItem("alphaa-last-order",JSON.stringify({reference:data.order.order_reference,email,trackingToken:data.trackingToken}));
   localStorage.removeItem("alphaa-cart");window.dispatchEvent(new Event("alphaa-cart-change"));
  }catch(err){setError(err instanceof Error?err.message:"Something went wrong.");}
  finally{setBusy(false);}
 }
 async function submitProof(e:React.FormEvent){
  e.preventDefault();if(!created||!proof)return;
  setProofBusy(true);setProofMessage("");
  try{
   const fd=new FormData();fd.set("reference",created.order.order_reference);fd.set("email",email);fd.set("trackingToken",created.trackingToken);fd.set("proof",proof);fd.set("note",note);
   const response=await fetch("/api/orders/payment-proof",{method:"POST",body:fd});const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Upload failed.");setProofMessage(data.message);
  }catch(err){setProofMessage(err instanceof Error?err.message:"Upload failed.");}
  finally{setProofBusy(false);}
 }
 if(!loaded)return <p className="py-20 text-center text-sm text-[#65738a]">Loading checkout…</p>;
 if(created)return <div className="mx-auto max-w-2xl rounded-3xl border border-[#e7edf5] p-6 sm:p-8"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf4ff] text-[#0878d1]"><CheckCircle2 size={28}/></div><h2 className="mt-4 text-center text-2xl font-black text-[#031332]">Your order has been created</h2><p className="mt-2 text-center text-sm text-[#65738a]">Keep these details safe. You will need them to track your order and submit payment proof.</p><div className="mt-6 rounded-2xl bg-[#f4f8fd] p-5 text-center"><p className="text-xs font-bold uppercase tracking-wider text-[#65738a]">Order reference</p><p className="mt-2 text-2xl font-black tracking-widest text-[#031332]">{created.order.order_reference}</p><p className="mt-3 text-sm font-bold text-[#0878d1]">Estimated catalogue total: {formatUsd(created.order.total)}</p></div><div className="mt-5 flex items-start gap-3 rounded-xl border border-[#f0dfb6] bg-[#fffaf0] p-4 text-sm leading-6 text-[#795b20]"><AlertCircle size={18} className="mt-0.5 shrink-0"/>These are catalogue estimates in USD, not a final invoice. Contact ALPHAA DESIGNER to confirm the final price and official payment account details before transferring money.</div><form onSubmit={submitProof} className="mt-7 grid gap-4"><h3 className="font-extrabold text-[#031332]">Submit payment proof</h3><p className="text-xs leading-5 text-[#65738a]">Only upload proof after support has confirmed the final amount and provided official payment instructions.</p><label className="rounded-xl border border-dashed border-[#9fc9ee] bg-[#f7fbff] p-5 text-center"><UploadCloud className="mx-auto text-[#0878d1]"/><span className="mt-2 block text-sm font-bold text-[#031332]">{proof?proof.name:"Choose payment screenshot or PDF"}</span><span className="mt-1 block text-xs text-[#65738a]">JPG, PNG, WEBP or PDF · max 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={e=>setProof(e.target.files?.[0]||null)}/></label><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional payment note" rows={3} className="rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm outline-none focus:border-[#1b97ff]"/><button disabled={!proof||proofBusy} className="flex items-center justify-center gap-2 rounded-xl bg-[#031332] px-4 py-4 text-sm font-extrabold text-white disabled:opacity-50">{proofBusy?<Loader2 className="animate-spin" size={17}/>:<UploadCloud size={17}/>} Upload payment proof</button>{proofMessage&&<p role="status" className="rounded-xl bg-[#eaf4ff] p-3 text-sm text-[#075ca8]">{proofMessage}</p>}</form><div className="mt-6 flex flex-wrap gap-3"><Link href="/track" className="rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm font-bold text-[#075ca8]">Track order</Link><a href="https://wa.me/2349012919410" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#eaf4ff] px-4 py-3 text-sm font-bold text-[#075ca8]"><MessageCircle size={16}/> Contact support</a></div></div>;
 if(!rows.length)return <div className="rounded-2xl border border-[#e7edf5] p-8 text-center"><h2 className="text-xl font-black text-[#031332]">Your cart is empty</h2><Link href="/shop" className="mt-4 inline-block rounded-xl bg-[#031332] px-5 py-3 text-sm font-bold text-white">Browse subscriptions</Link></div>;
 return <div className="grid gap-8 lg:grid-cols-[1fr_360px]"><form onSubmit={createOrder} className="rounded-2xl border border-[#e7edf5] p-6"><h2 className="text-xl font-black text-[#031332]">Your contact details</h2><p className="mt-2 text-sm text-[#65738a]">We'll use these details to identify and update you about your order.</p><label className="mt-6 block text-xs font-bold text-[#526078]">Full name</label><input required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm outline-none focus:border-[#1b97ff]"/><label className="mt-4 block text-xs font-bold text-[#526078]">Email address</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm outline-none focus:border-[#1b97ff]"/><label className="mt-4 block text-xs font-bold text-[#526078]">WhatsApp / phone (optional)</label><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm outline-none focus:border-[#1b97ff]"/><div className="mt-6 flex items-start gap-3 rounded-xl bg-[#f4f8fd] p-4 text-xs leading-5 text-[#65738a]"><LockKeyhole size={16} className="mt-0.5 shrink-0 text-[#0878d1]"/>Your order is created securely. Payment is handled manually and is not automatically confirmed.</div>{error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}<button disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#031332] to-[#0878d1] px-4 py-4 text-sm font-extrabold text-white disabled:opacity-60">{busy?<Loader2 className="animate-spin" size={17}/>:null}Create order</button></form><aside className="h-fit rounded-2xl border border-[#e7edf5] p-5"><h2 className="font-extrabold text-[#031332]">Order summary</h2>{rows.map((row,i)=><div key={i} className="mt-4 flex justify-between gap-3 text-sm"><div><p className="font-bold text-[#031332]">{row.product?.name}</p><p className="mt-1 text-xs text-[#65738a]">{row.tierName||"Basic Package"} × {row.quantity}</p></div><strong className="text-[#031332]">{formatUsd((row.product?.price||0)*(row.tierId==="premium"?2:row.tierId==="standard"?1.5:1)*row.quantity)}</strong></div>)}<div className="my-5 border-t border-[#e7edf5]"/><div className="flex justify-between font-black text-[#031332]"><span>Estimated total (USD)</span><span>{formatUsd(total)}</span></div><p className="mt-4 text-xs leading-5 text-[#8a96a8]">The catalogue currently uses sample USD pricing. Final price and currency must be confirmed with support before payment.</p><Link href="/cart" className="mt-5 block text-center text-xs font-bold text-[#0878d1]">Back to cart</Link></aside></div>;
}
