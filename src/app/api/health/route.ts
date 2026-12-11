import { NextResponse } from "next/server";
export async function GET(){
 return NextResponse.json({
  status:"ok",
  service:"alphaa-designer-store",
  configuration:{
   supabase:!!process.env.NEXT_PUBLIC_SUPABASE_URL&&!!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
   supplier:!!process.env.FLOWSELLER_API_KEY,
   siteUrl:!!process.env.NEXT_PUBLIC_SITE_URL
  },
  note:"This endpoint reports configuration presence only. It never returns secret values."
 });
}