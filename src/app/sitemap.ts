import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
 const base=process.env.NEXT_PUBLIC_SITE_URL||"https://alphaadesigner.com";
 let slugs=products.map(p=>p.id);
 try {
  const db=createAdminClient();
  const {data,error}=await db.from("products").select("slug,is_active");
  if(error)throw error;
  const managed=data||[];
  const hidden=new Set(managed.filter((p:any)=>!p.is_active).map((p:any)=>p.slug));
  slugs=[...new Set([...managed.filter((p:any)=>p.is_active).map((p:any)=>p.slug),...slugs.filter(slug=>!hidden.has(slug))])];
 } catch {}
 return [
  {url:base,changeFrequency:"weekly",priority:1},
  {url:`${base}/shop`,changeFrequency:"daily",priority:.9},
  ...slugs.map(slug=>({url:`${base}/product/${slug}`,changeFrequency:"weekly" as const,priority:.7}))
 ];
}