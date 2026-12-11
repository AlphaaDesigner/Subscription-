"use client";
import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
export function AddToCartButton({productId}:{productId:string}){
 const [added,setAdded]=useState(false);
 function add(){try{const cart=JSON.parse(localStorage.getItem("alphaa-cart")||"[]");const item=cart.find((x:{id:string})=>x.id===productId);if(item)item.quantity+=1;else cart.push({id:productId,quantity:1});localStorage.setItem("alphaa-cart",JSON.stringify(cart));window.dispatchEvent(new Event("alphaa-cart-change"));setAdded(true);setTimeout(()=>setAdded(false),1800)}catch{}}
 return <button onClick={add} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#031332] px-5 py-4 text-sm font-extrabold text-white transition hover:bg-[#0878d1]">{added?<><Check size={17}/> Added to cart</>:<><ShoppingBag size={17}/> Add to cart</>}</button>
}