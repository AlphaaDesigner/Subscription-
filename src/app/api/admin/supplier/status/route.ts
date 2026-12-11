import { NextResponse } from "next/server";
import { getSupabaseUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { supplierApi } from "@/lib/supplier/client";

export async function GET(){
 try{
  const user=await getSupabaseUser();
  if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
  const db=createAdminClient();
  const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  if(!process.env.FLOWSELLER_API_KEY)return NextResponse.json({configured:false,message:"FLOWSELLER_API_KEY is not configured on the server."});
  const [balance,products]=await Promise.allSettled([supplierApi.balance(),supplierApi.products()]);
  return NextResponse.json({
   configured:true,
   checkedAt:new Date().toISOString(),
   balance:balance.status==="fulfilled"?balance.value:null,
   products:products.status==="fulfilled"?products.value:null,
   errors:{
    balance:balance.status==="rejected"?(balance.reason instanceof Error?balance.reason.message:"Balance request failed."):null,
    products:products.status==="rejected"?(products.reason instanceof Error?products.reason.message:"Product request failed."):null
   }
  });
 }catch(error){
  return NextResponse.json({error:error instanceof Error?error.message:"Supplier status unavailable."},{status:500});
 }
}
