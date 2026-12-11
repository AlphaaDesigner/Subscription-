"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "@/components/product-card";

export function FeaturedCarousel({products}:{products:Product[]}){
 const rail=useRef<HTMLDivElement>(null);
 function move(direction:-1|1){rail.current?.scrollBy({left:direction*320,behavior:"smooth"});}
 return <div className="relative">
  <div className="mb-4 flex justify-end gap-2"><button type="button" onClick={()=>move(-1)} aria-label="Scroll featured products left" className="grid h-10 w-10 place-items-center rounded-full border border-[#dce8f5] bg-white text-[#075ca8] transition hover:border-[#1b97ff] hover:bg-[#eaf4ff]"><ChevronLeft size={18}/></button><button type="button" onClick={()=>move(1)} aria-label="Scroll featured products right" className="grid h-10 w-10 place-items-center rounded-full border border-[#dce8f5] bg-white text-[#075ca8] transition hover:border-[#1b97ff] hover:bg-[#eaf4ff]"><ChevronRight size={18}/></button></div>
  <div ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{products.map(product=><div key={product.id} className="w-[285px] shrink-0 snap-start sm:w-[310px]"><ProductCard product={product}/></div>)}</div>
 </div>;
}
