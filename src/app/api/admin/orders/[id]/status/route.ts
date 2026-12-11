import { NextResponse } from "next/server";
import { getSupabaseUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/server";

const transitions: Record<string, string[]> = {
  approved: ["processing"],
  processing: ["fulfilled", "failed"],
  failed: ["processing"],
};

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSupabaseUser();
    if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

    const db = createAdminClient();
    const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profile?.role !== "admin") return NextResponse.json({ error: "Administrator access required." }, { status: 403 });

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const nextStatus = body.status;
    if (!["processing", "fulfilled", "failed"].includes(nextStatus)) {
      return NextResponse.json({ error: "Choose a valid fulfilment status." }, { status: 400 });
    }

    const { data: order, error: readError } = await db
      .from("orders")
      .select("id, order_reference, status, payment_status")
      .eq("id", id)
      .maybeSingle();
    if (readError) throw new Error("Could not load this order.");
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    if (order.payment_status !== "verified") {
      return NextResponse.json({ error: "Verify the customer's payment before fulfilment." }, { status: 409 });
    }
    if (!(transitions[order.status] || []).includes(nextStatus)) {
      return NextResponse.json({ error: `This order cannot move from ${order.status} to ${nextStatus}.` }, { status: 409 });
    }

    const { data: updated, error: updateError } = await db
      .from("orders")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", order.status)
      .select("id, status")
      .maybeSingle();
    if (updateError) throw new Error("Could not update fulfilment status.");
    if (!updated) return NextResponse.json({ error: "The order changed while you were updating it. Refresh and try again." }, { status: 409 });

    await db.from("audit_logs").insert({
      actor_id: user.id,
      action: "order_status_changed",
      entity_type: "order",
      entity_id: id,
      details: { order_reference: order.order_reference, from: order.status, to: nextStatus },
    });

    return NextResponse.json({ success: true, status: updated.status });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update fulfilment." }, { status: 500 });
  }
}
