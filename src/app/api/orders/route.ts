import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { products } from "@/lib/catalog";
import { createAdminClient } from "@/lib/supabase/server";
import { getSupabaseUser } from "@/lib/supabase/auth";

class RequestError extends Error { status:number; constructor(message:string,status:number){super(message);this.status=status;} }
const tiers: Record<string, {name:string;factor:number}> = {
 basic:{name:"Basic Package",factor:1},
 standard:{name:"Standard Package",factor:1.5},
 premium:{name:"Premium Package",factor:2}
};
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
export async function POST(request:Request){
 try{
  const body=await request.json();
  const name=String(body.name||"").trim();
  const email=String(body.email||"").trim().toLowerCase();
  const phone=String(body.phone||"").trim();
  const currency=String(body.currency||"USD").toUpperCase();
  const items=body.items;
  if(name.length<2||name.length>120||!/^\S+@\S+\.\S+$/.test(email)||email.length>254) return NextResponse.json({error:"Enter a valid name and email address."},{status:400});
  if(!Array.isArray(items)||items.length<1||items.length>30) return NextResponse.json({error:"Your cart is empty or contains too many items."},{status:400});
  if(!["NGN","USD","GBP","EUR","ZAR","GHS","BWP","QAR","AED","KES","ZMW","CAD","AUD"].includes(currency)) return NextResponse.json({error:"Unsupported currency."},{status:400});
  const db=createAdminClient();
  const user=await getSupabaseUser();
  const normalized=await Promise.all(items.map(async(item:any)=>{
   const slug=String(item.id);
   const {data:managed}=await db.from("products").select("id,slug,name,price,is_active").eq("slug",slug).maybeSingle();
   const fallback=managed?null:products.find(p=>p.id===slug);
   const product=managed?.is_active?{id:managed.id,name:managed.name,price:Number(managed.price)}:fallback?{id:null,name:fallback.name,price:fallback.price}:null;
   const tier=tiers[String(item.tierId||"basic")];
   const quantity=Number(item.quantity);
   if(!product||!tier||!Number.isInteger(quantity)||quantity<1||quantity>20) throw new RequestError("One or more cart items are invalid or no longer available. Please refresh your cart.",400);
   const unitPrice=Number((product.price*tier.factor).toFixed(2));
   return {product_id:product.id,product_name:product.name,variation_name:tier.name,quantity,unit_price:unitPrice,line_total:Number((unitPrice*quantity).toFixed(2)),fulfilment_mode:"manual" as const};
  }));
  const subtotal=Number(normalized.reduce((sum,item)=>sum+item.line_total,0).toFixed(2));
  const reference="ALP-"+randomBytes(4).toString("hex").toUpperCase();
  const trackingToken=randomBytes(32).toString("hex");
  const {data:order,error}=await db.from("orders").insert({
   order_reference:reference,user_id:user?.id||null,customer_name:name,customer_email:email,customer_phone:phone||null,
   currency:"USD",subtotal,total:subtotal,status:"awaiting_payment",payment_status:"not_paid",
   tracking_token_hash:hash(trackingToken)
  }).select("id,order_reference,status,total,currency,created_at").single();
  if(error||!order) throw new Error("We couldn't create your order. Please try again.");
  const rows=normalized.map(item=>({...item,order_id:order.id}));
  const {error:itemError}=await db.from("order_items").insert(rows);
  if(itemError){await db.from("orders").delete().eq("id",order.id);throw new Error("We couldn't save your order items. Please try again.");}
  return NextResponse.json({order,trackingToken,notice:"Prices are currently catalogue estimates in USD. Confirm the final amount with support before paying."},{status:201});
 }catch(error){
  const message=error instanceof Error?error.message:"Order creation failed.";
  const status=error instanceof RequestError?error.status:message.includes("not configured")?503:500;
  return NextResponse.json({error:message},{status});
 }
}
