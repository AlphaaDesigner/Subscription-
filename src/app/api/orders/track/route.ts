import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/server";
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
export async function POST(request:Request){
 try{
  let body:any;
  try{body=await request.json();}catch{return NextResponse.json({error:"Please provide valid order details."},{status:400});}
  const {reference,email,trackingToken}=body||{};
  if(typeof reference!=="string"||typeof email!=="string"||typeof trackingToken!=="string"||trackingToken.length<32) return NextResponse.json({error:"Enter your order details to continue."},{status:400});
  const db=createAdminClient();
  const {data:order,error}=await db.from("orders").select("id,order_reference,customer_name,customer_email,status,payment_status,total,currency,created_at,tracking_token_hash").eq("order_reference",reference.trim().toUpperCase()).eq("customer_email",email.trim().toLowerCase()).maybeSingle();
  if(error||!order||order.tracking_token_hash!==hash(trackingToken)) return NextResponse.json({error:"We couldn't find an order matching those details."},{status:404});
  const {data:items}=await db.from("order_items").select("product_name,variation_name,quantity,unit_price,line_total").eq("order_id",order.id);
  const {tracking_token_hash,...safeOrder}=order;
  return NextResponse.json({order:safeOrder,items:items||[]});
 }catch{return NextResponse.json({error:"Order lookup is temporarily unavailable."},{status:500});}
}
