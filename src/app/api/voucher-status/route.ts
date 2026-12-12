import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export const MAX_REFERRAL_VOUCHERS = 10;

export async function GET() {
  const supabase = getSupabaseServerClient();

  if (!supabase) {
    const used = 1; // khớp với 1 đơn mẫu có referral_code
    const remaining = Math.max(0, MAX_REFERRAL_VOUCHERS - used);
    return NextResponse.json({
      mode: "demo",
      used,
      limit: MAX_REFERRAL_VOUCHERS,
      remaining,
      isExhausted: remaining === 0,
    });
  }

  const { count, error } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .not("referral_code", "is", null)
    .neq("referral_code", "")
    .neq("status", "cancelled");

  if (error) {
    return NextResponse.json(
      {
        mode: "fallback",
        used: 0,
        limit: MAX_REFERRAL_VOUCHERS,
        remaining: MAX_REFERRAL_VOUCHERS,
        isExhausted: false,
      },
      { status: 200 }
    );
  }

  const used = Math.min(MAX_REFERRAL_VOUCHERS, count ?? 0);
  const remaining = Math.max(0, MAX_REFERRAL_VOUCHERS - used);

  return NextResponse.json({
    mode: "supabase",
    used,
    limit: MAX_REFERRAL_VOUCHERS,
    remaining,
    isExhausted: remaining === 0,
  });
}
