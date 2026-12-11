import { NextResponse } from "next/server";

export async function GET() {
  const supabaseReady = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    status: "ok",
    service: "alphaa-designer-store",
    configuration: {
      supabase: supabaseReady,
      supplier: Boolean(process.env.FLOWSELLER_API_KEY),
      siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL)
    },
    capabilities: {
      cataloguePreview: true,
      cart: true,
      guestCheckout: true,
      orderCreation: true,
      privateOrderTracking: true,
      paymentProofUpload: true,
      adminPaymentReview: true,
      automaticSupplierPurchases: false
    },
    note: "Configuration presence only. No secret values or customer data are returned."
  }, {
    headers: { "Cache-Control": "no-store" }
  });
}
