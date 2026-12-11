import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { DEMO_VOUCHERS } from "@/lib/care-constants";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", vouchers: DEMO_VOUCHERS });
  }

  const { data, error } = await supabase
    .from("vouchers")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", vouchers: data || [] });
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || "");
    const status = body?.status === "used" ? "used" : "active";

    if (!id) {
      return NextResponse.json({ error: "Thiếu id voucher." }, { status: 400 });
    }

    const usedAt = status === "used" ? new Date().toISOString() : null;

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        mode: "demo",
        voucher: { id, status, used_at: usedAt },
      });
    }

    const { data, error } = await supabase
      .from("vouchers")
      .update({ status, used_at: usedAt })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", voucher: data });
  } catch {
    return NextResponse.json(
      { error: "Cập nhật voucher thất bại." },
      { status: 400 }
    );
  }
}
