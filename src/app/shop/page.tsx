"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, MessageCircle } from "lucide-react";
import { categories, products } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";
type SortMode="featured"|"name"|"price-low"|"price-high";
export default function ShopPage(){
 const [catalogue,setCatalogue]=useState(products);
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("All");
 const [sort,setSort]=useState<SortMode>("featured");
 useEffect(()=>{fetch("/api/catalog",{cache:"no-store"}).then(r=>r.json()).then(d=>{if(Array.isArray(d.products))setCatalogue(d.products)}).catch(()=>{});const params=new URLSearchParams(window.location.search);const requested=params.get("category");const search=params.get("search");if(requested)setCategory(requested);if(search)setQuery(search);},[]);
 const categoryOptions=useMemo(()=>["All",...new Set([...categories.map(item=>item.name),...catalogue.map(item=>item.category)])],[catalogue]);
 const filtered=useMemo(()=>{
  const term=query.trim().toLowerCase();
  const result=catalogue.filter(p=>(category==="All"||p.category===category)&&(!term||`${p.name} ${p.category} ${p.description} ${p.features.join(" ")}`.toLowerCase().includes(term)));
  return result.sort((a,b)=>{
   if(sort==="name")return a.name.localeCompare(b.name);
   if(sort==="price-low")return a.price-b.price;
   if(sort==="price-high")return b.price-a.price;
   return Number(Boolean(b.popular))-Number(Boolean(a.popular))||a.name.localeCompare(b.name);
  });
 },[catalogue,query,category,sort]);
 return <div className="container py-10">
  <div className="blue-gradient relative overflow-hidden rounded-[26px] p-7 text-white shadow-xl shadow-blue-950/10 sm:p-10"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#9bdcff]">The catalogue</p><h1 className="mt-2 text-3xl font-black text-white sm:text-4xl">Explore digital subscriptions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/85">Discover AI assistants, creative tools, streaming options and productivity subscriptions to power your next idea.</p><div className="mt-5 flex flex-wrap gap-2 text-[11px] font-semibold text-[#075ca8]"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-white">AI & creative tools</span><span className="rounded-full border border-[#c5e2fa] bg-white/70 px-3 py-1.5">Work & productivity</span><span className="rounded-full border border-[#c5e2fa] bg-white/70 px-3 py-1.5">Entertainment</span></div></div>
  <div className="mt-8 flex flex-col gap-3 sm:flex-row"><label className="flex flex-1 items-center gap-3 rounded-xl border border-[#e7edf5] px-4 py-3"><Search size={18} className="shrink-0 text-[#8a96a8]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search subscriptions, tools or features..." aria-label="Search catalogue" className="w-full bg-transparent text-sm outline-none"/></label><label className="flex items-center gap-2 rounded-xl border border-[#e7edf5] px-3 py-2.5 text-xs font-semibold text-[#526078]"><ArrowUpDown size={15}/><span>Sort</span><select value={sort} onChange={e=>setSort(e.target.value as SortMode)} aria-label="Sort products" className="max-w-[155px] bg-transparent text-sm font-bold text-[#031332] outline-none"><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
  <div className="mt-5 flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm text-[#65738a]"><SlidersHorizontal size={16}/> {filtered.length} {filtered.length===1?"result":"results"}</div>{(query||category!=="All"||sort!=="featured")&&<button onClick={()=>{setQuery("");setCategory("All");setSort("featured")}} className="text-xs font-bold text-[#0878d1]">Reset filters</button>}</div>
  <div className="mt-4 flex gap-2 overflow-x-auto pb-2">{categoryOptions.map(c=><button key={c} onClick={()=>setCategory(c)} aria-pressed={category===c} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${category===c?"bg-[#031332] text-white":"border border-[#e7edf5] bg-white text-[#526078] hover:border-[#1b97ff]"}`}>{c}</button>)}</div>
  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>
  {filtered.length===0&&<div className="py-20 text-center"><div className="text-4xl">⌕</div><h2 className="mt-3 text-lg font-bold text-[#031332]">No matching subscriptions</h2><p className="mt-2 text-sm text-[#65738a]">Try another search or ask us to check a tool that is not listed.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><button onClick={()=>{setQuery("");setCategory("All");setSort("featured")}} className="rounded-xl border border-[#e1eaf4] px-4 py-3 text-sm font-bold text-[#075ca8]">Clear filters</button><a href={`https://wa.me/2349012919410?text=${encodeURIComponent("Hello ALPHAA DESIGNER, please help me check availability for a subscription not listed in your catalogue.")}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#031332] px-4 py-3 text-sm font-bold text-white"><MessageCircle size={16}/> Request a subscription</a></div></div>}
  <div className="mt-10 rounded-2xl border border-[#e7edf5] bg-[#f8fbff] p-4 text-xs leading-6 text-[#738198]">Catalogue prices are illustrative starting estimates, not live supplier quotes or guaranteed discounts. Product access, package, region, availability and final price must be confirmed with ALPHAA DESIGNER before payment. Brand names are shown only to identify the requested services; this store is not claiming official affiliation with those providers.</div>
 </div>;
}
