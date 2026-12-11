import { NextResponse } from "next/server";
import { getSupabaseUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
export async function POST(request:Request,{params}:{params:Promise<{id:string}>}){
 try{
  const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
  const db=createAdminClient();const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  const {id}=await params;const body=await request.json();const action=body.action;
  if(!["approve","reject"].includes(action))return NextResponse.json({error:"Choose approve or reject."},{status:400});
  const {data:proof}=await db.from("payment_submissions").select("id,order_id,status").eq("id",id).maybeSingle();
  if(!proof)return NextResponse.json({error:"Payment submission not found."},{status:404});
  if(proof.status!=="pending_review")return NextResponse.json({error:"This payment submission has already been reviewed."},{status:409});
  const now=new Date().toISOString();const approved=action==="approve";
  const {error:proofError}=await db.from("payment_submissions").update({status:approved?"verified":"rejected",reviewed_by:user.id,reviewed_at:now,rejection_reason:approved?null:String(body.reason||"Payment could not be verified.").slice(0,500)}).eq("id",id).eq("status","pending_review");
  if(proofError)throw new Error("Could not update payment review.");
  const {error:orderError}=await db.from("orders").update({payment_status:approved?"verified":"rejected",status:approved?"approved":"awaiting_payment",...(approved?{approved_at:now,approved_by:user.id}:{})}).eq("id",proof.order_id);
  if(orderError){await db.from("payment_submissions").update({status:"pending_review",reviewed_by:null,reviewed_at:null,rejection_reason:null}).eq("id",id);throw new Error("The order could not be updated, so the payment review was returned to pending. Please retry.");}
  await db.from("audit_logs").insert({actor_id:user.id,action:approved?"payment_approved":"payment_rejected",entity_type:"payment_submission",entity_id:id,details:{order_id:proof.order_id}});
  return NextResponse.json({success:true,status:approved?"approved":"rejected"});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Payment review failed."},{status:500});}
}
