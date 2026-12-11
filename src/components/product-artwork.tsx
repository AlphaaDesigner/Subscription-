"use client";
import { useState } from "react";
import type { Product } from "@/lib/catalog";

export function ProductArtwork({product}:{product:Product}){
 const [failed,setFailed]=useState(false);
 return <div className="relative flex min-h-[330px] items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,#061735,#0b4b88_58%,#168be8)]">
  <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full border-[28px] border-white/10"/>
  <div className="absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-[#62d5ff]/25 blur-3xl"/>
  <div className="relative grid h-36 w-36 place-items-center rounded-[38px] border border-white/25 bg-white/15 text-7xl text-white shadow-2xl backdrop-blur">{product.icon}</div>
  {!failed&&<img src={product.image||`/subscription-art/${product.id}.svg`} alt={product.name+" artwork"} onError={()=>setFailed(true)} className="absolute inset-0 h-full w-full object-cover"/>}
  <div className="absolute inset-0 bg-gradient-to-t from-[#061735]/45 via-transparent to-transparent"/>
  <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-[#061735]/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{product.category}</span>
  <span className="absolute bottom-5 right-5 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur">ALPHAA DIGITAL STORE</span>
 </div>;
}
