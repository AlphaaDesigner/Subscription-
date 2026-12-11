import { NextResponse } from "next/server";
import { getSupabaseUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { supplierApi } from "@/lib/supplier/client";
export async function GET(){
 try{
  const user=await getSupabaseUser();
  if(!user)return NextResponse.json({error:"Authentication required."},{status:401});
  const db=createAdminClient();
  const {data:profile}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(profile?.role!=="admin")return NextResponse.json({error:"Administrator access required."},{status:403});
  const products=await supplierApi.products();
  return NextResponse.json({products});
 }catch(error){
  const message=error instanceof Error?error.message:"Supplier catalogue request failed.";
  const status=message.includes("not configured")?503:502;
  return NextResponse.json({error:message},{status});
 }
}