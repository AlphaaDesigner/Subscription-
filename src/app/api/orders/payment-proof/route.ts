import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/server";
const hash=(value:string)=>createHash("sha256").update(value).digest("hex");
async function matchesFileSignature(file:File){
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
 if(file.type==="image/jpeg")return bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff;
 if(file.type==="image/png")return bytes.length>=8&&[137,80,78,71,13,10,26,10].every((value,index)=>bytes[index]===value);
 if(file.type==="image/webp")return bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
 if(file.type==="application/pdf")return String.fromCharCode(...bytes.slice(0,5))==="%PDF-";
 return false;
}
export async function POST(request:Request){
 try{
  const form=await request.formData();
  const reference=String(form.get("reference")||"").trim().toUpperCase();
  const email=String(form.get("email")||"").trim().toLowerCase();
  const token=String(form.get("trackingToken")||"");
  const file=form.get("proof");
  const note=String(form.get("note")||"").slice(0,500);
  if(!(file instanceof File)||!reference||!email||token.length<32)return NextResponse.json({error:"Missing order details or payment proof."},{status:400});
  if(file.size<1||file.size>5*1024*1024)return NextResponse.json({error:"Payment proof must be 5 MB or smaller."},{status:400});
  const allowed=["image/jpeg","image/png","image/webp","application/pdf"];
  if(!allowed.includes(file.type)||!(await matchesFileSignature(file)))return NextResponse.json({error:"The file content does not match a supported JPG, PNG, WEBP or PDF format."},{status:400});
  const db=createAdminClient();
  const {data:order}=await db.from("orders").select("id,tracking_token_hash,payment_status").eq("order_reference",reference).eq("customer_email",email).maybeSingle();
  if(!order||order.tracking_token_hash!==hash(token))return NextResponse.json({error:"Order verification failed."},{status:404});
  if(["verified","refunded"].includes(order.payment_status))return NextResponse.json({error:"This order cannot accept another payment proof."},{status:409});
  const ext=file.type==="application/pdf"?"pdf":file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  const path=`${order.id}/${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;
  const {error:uploadError}=await db.storage.from("payment-proofs").upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError)throw new Error("Payment proof could not be securely uploaded. Please try again.");
  const {data:submission,error:insertError}=await db.from("payment_submissions").insert({order_id:order.id,storage_path:path,customer_note:note||null,status:"pending_review"}).select("id").single();
  if(insertError||!submission){await db.storage.from("payment-proofs").remove([path]);throw new Error("Payment proof could not be recorded. Please try again.");}
  const {error:updateError}=await db.from("orders").update({status:"payment_submitted",payment_status:"pending_review"}).eq("id",order.id);
  if(updateError){
   await db.from("payment_submissions").delete().eq("id",submission.id);
   await db.storage.from("payment-proofs").remove([path]);
   throw new Error("Payment proof could not be linked to the order. Please try again or contact support.");
  }
  return NextResponse.json({success:true,message:"Payment proof received. Your payment is awaiting manual review."},{status:201});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Payment proof upload failed."},{status:500});}
}
