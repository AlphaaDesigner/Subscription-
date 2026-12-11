import { NextResponse } from "next/server";
import { getSupabaseUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
export async function GET(){
 try{
  const user=await getSupabaseUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
  const db=createAdminClient();const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  const {data:orders,error}=await db.from("orders").select("id,order_reference,customer_name,customer_email,customer_phone,total,currency,status,payment_status,created_at").order("created_at",{ascending:false}).limit(100);
  if(error)throw new Error("Could not load orders.");
  const enriched=await Promise.all((orders||[]).map(async order=>{
   const [{data:items},{data:proofs}]=await Promise.all([
    db.from("order_items").select("product_name,variation_name,quantity,unit_price,line_total").eq("order_id",order.id),
    db.from("payment_submissions").select("id,storage_path,status,customer_note,created_at").eq("order_id",order.id).order("created_at",{ascending:false}).limit(1)
   ]);
   const proof=proofs?.[0];let proofUrl:string|null=null;
   if(proof){const {data}=await db.storage.from("payment-proofs").createSignedUrl(proof.storage_path,600);proofUrl=data?.signedUrl||null;}
   return {...order,items:items||[],paymentProof:proof?{id:proof.id,status:proof.status,note:proof.customer_note,createdAt:proof.created_at,url:proofUrl}:null};
  }));
  return NextResponse.json({orders:enriched});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Admin order list unavailable."},{status:500});}
}
