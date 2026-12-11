import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CheckCircle2, ShieldCheck } from "lucide-react";
import { products, type Product } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";
import { ProductDetailClient } from "@/components/product-detail-client";
export function generateStaticParams(){return products.map(p=>({slug:p.id}))}
export default async function ProductPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 let product:Product|undefined;
 let managedRecordFound=false;
 try{
  const db=createAdminClient();
  const {data}=await db.from("products").select("slug,name,description,price,is_featured,is_active,metadata").eq("slug",slug).maybeSingle();
  if(data){managedRecordFound=true;if(data.is_active)product={id:data.slug,name:data.name,category:data.metadata?.category||"Other",description:data.description||"",price:Number(data.price)||0,badge:data.metadata?.badge||undefined,icon:data.metadata?.icon||"✦",accent:"blue",features:Array.isArray(data.metadata?.features)?data.metadata.features:[],popular:Boolean(data.is_featured)};}
 }catch{}
 if(!product&&!managedRecordFound)product=products.find(p=>p.id===slug);
 if(!product)notFound();
 return <div className="container py-8 pb-44 md:pb-16"><Link href="/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-[#65738a] hover:text-[#0878d1]"><ArrowLeft size={16}/> Back to shop</Link><div className="mt-7 grid gap-8 lg:grid-cols-[.9fr_1.1fr]"><div><div className="relative flex min-h-[330px] items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(145deg,#eaf4ff,#f8fbff)]"><div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#1b97ff]/15 blur-3xl"/><div className="relative grid h-36 w-36 place-items-center rounded-[38px] border border-white bg-white/90 text-7xl text-[#0878d1] shadow-xl">{product.icon}</div><span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#0878d1]">{product.category}</span></div><div className="mt-5 rounded-2xl border border-[#e7edf5] bg-white p-5"><div className="flex items-center gap-2 text-sm font-bold text-[#031332]"><BadgeCheck size={17} className="text-[#0878d1]"/> Product highlights</div><ul className="mt-4 grid gap-3">{product.features.map(f=><li key={f} className="flex items-center gap-3 text-sm text-[#526078]"><CheckCircle2 size={17} className="text-[#1685db]"/>{f}</li>)}</ul><div className="mt-5 grid gap-3 border-t border-[#edf1f7] pt-4 text-xs text-[#526078] sm:grid-cols-2"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#0878d1]"/> Payment review before fulfilment</span><span className="flex items-center gap-2"><BadgeCheck size={16} className="text-[#0878d1]"/> Human customer support</span></div></div></div><div><h1 className="text-3xl font-black tracking-tight text-[#031332] sm:text-4xl">{product.name}</h1><p className="mt-4 text-sm leading-7 text-[#65738a]">{product.description}</p><div className="mt-5 flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#eaf4ff] px-3 py-1.5 text-xs font-bold text-[#0878d1]">Available to enquire</span>{product.badge&&<span className="rounded-full bg-[#031332] px-3 py-1.5 text-xs font-bold text-white">{product.badge}</span>}</div><div className="mt-7"><ProductDetailClient product={product}/></div></div></div></div>;
}