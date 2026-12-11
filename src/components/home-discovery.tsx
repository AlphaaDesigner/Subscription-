"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Sparkles, Command } from "lucide-react";

const quickSearches=["ChatGPT","Canva","CapCut","Netflix","Claude"];

export function HomeDiscovery(){
 const [query,setQuery]=useState("");
 const router=useRouter();
 function search(value=query){
  const term=value.trim();
  router.push(term?"/shop?search="+encodeURIComponent(term):"/shop");
 }
 return <section className="container -mt-1 pb-5">
  <div className="relative overflow-hidden rounded-[24px] border border-[#dceafa] bg-white p-5 shadow-[0_18px_50px_rgba(4,34,75,.08)] sm:p-7">
   <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#dff2ff] blur-3xl"/>
   <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
    <div className="max-w-sm"><div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-[#0878d1]"><Sparkles size={14}/> Find your next favourite tool</div><h2 className="mt-2 text-xl font-black tracking-tight text-[#061735] sm:text-2xl">What are you looking for today?</h2><p className="mt-1 text-xs leading-5 text-[#728198]">Search across AI, creative, productivity and entertainment subscriptions.</p></div>
    <form className="flex w-full max-w-2xl gap-2 rounded-2xl border border-[#dce8f5] bg-[#f8fbff] p-2 focus-within:border-[#168be8] focus-within:ring-4 focus-within:ring-[#168be8]/10" onSubmit={e=>{e.preventDefault();search();}}>
     <Search className="ml-2 mt-2.5 shrink-0 text-[#8293aa]" size={19}/>
     <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search ChatGPT, Canva, design tools..." aria-label="Search digital subscriptions" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-sm text-[#061735] outline-none placeholder:text-[#9aa8b9]"/>
     <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#061735] to-[#0878d1] px-4 py-3 text-xs font-extrabold text-white shadow-md transition hover:brightness-110">Search <ArrowRight size={15}/></button>
    </form>
   </div>
   <div className="relative mt-4 flex flex-wrap items-center gap-2"><span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#96a3b5]">Popular:</span>{quickSearches.map(term=><button key={term} onClick={()=>search(term)} className="rounded-full border border-[#e3edf7] bg-white px-3 py-1.5 text-[11px] font-bold text-[#526078] transition hover:border-[#8bc9fa] hover:bg-[#eff8ff] hover:text-[#0878d1]">{term}</button>)}</div>
  </div>
 </section>;
}
