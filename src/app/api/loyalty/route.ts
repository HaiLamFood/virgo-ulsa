import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { DEMO_LOYALTY } from "@/lib/care-constants";
import type { LoyaltyAccount } from "@/types/support";

function buildReferralCode(name: string): string {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .slice(0, 6);
  const suffix = Math.floor(100 + Math.random() * 900);
  return `VIRGO-${normalized || "ULSA"}${suffix}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const isAdmin = searchParams.get("admin") === "true";

  if (isAdmin && !isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (isAdmin) {
    if (!supabase) {
      return NextResponse.json({ mode: "demo", accounts: [DEMO_LOYALTY] });
    }
    const { data, error } = await supabase
      .from("loyalty_accounts")
      .select("*")
      .order("points", { ascending: false })
      .limit(200);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ mode: "supabase", accounts: data || [] });
  }

  if (!q) {
    return NextResponse.json({ mode: "demo", account: null });
  }

  if (!supabase) {
    const clean = q.replace(/\s+/g, "").toLowerCase();
    const matched =
      DEMO_LOYALTY.phone === clean ||
      DEMO_LOYALTY.referral_code.toLowerCase() === clean ||
      DEMO_LOYALTY.student_id?.toLowerCase() === clean;
    return NextResponse.json({
      mode: "demo",
      account: matched ? DEMO_LOYALTY : null,
    });
  }

  const cleanPhone = q.replace(/\s+/g, "");
  const { data, error } = await supabase
    .from("loyalty_accounts")
    .select("*")
    .or(
      `phone.eq.${cleanPhone},email.ilike.${q},referral_code.ilike.${q},student_id.ilike.${q}`
    )
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", account: data });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = body?.action || "register";

    const supabase = getSupabaseServerClient();

    if (action === "redeem") {
      const id = String(body?.id || "");
      const rewardType = body?.rewardType === "voucher15k" ? "voucher15k" : "cookies";
      const cost = rewardType === "voucher15k" ? 15 : 10;
      const prefix = rewardType === "voucher15k" ? "VIRGO15K" : "COOKIES";
      const voucherCode = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

      if (!supabase) {
        return NextResponse.json({
          mode: "demo",
          rewardType,
          cost,
          voucherCode,
        });
      }

      const { data: acc, error: fetchErr } = await supabase
        .from("loyalty_accounts")
        .select("*")
        .eq("id", id)
        .single();

      if (fetchErr || !acc) {
        return NextResponse.json(
          { error: "Không tìm thấy tài khoản thành viên." },
          { status: 404 }
        );
      }

      if (acc.points < cost) {
        return NextResponse.json(
          { error: "Số điểm hiện tại chưa đủ để đổi quà." },
          { status: 400 }
        );
      }

      const { data: updated, error: updateErr } = await supabase
        .from("loyalty_accounts")
        .update({
          points: acc.points - cost,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }

      // Ghi log voucher đã phát vào bảng vouchers
      await supabase.from("vouchers").insert({
        voucher_code: voucherCode,
        reward_type: rewardType,
        reward_label:
          rewardType === "voucher15k"
            ? "Voucher giảm 15.000đ"
            : "1 Bánh Cookies mềm",
        points_cost: cost,
        min_order_amount: rewardType === "voucher15k" ? 70000 : 0,
        loyalty_account_id: acc.id,
        student_name: acc.student_name,
        phone: acc.phone || null,
        status: "active",
      });

      return NextResponse.json({
        mode: "supabase",
        account: updated,
        rewardType,
        cost,
        voucherCode,
      });
    }

    const studentName = String(body?.student_name || "").trim();
    const phone = String(body?.phone || "").replace(/\s+/g, "");
    const email = body?.email ? String(body.email).trim() : null;
    const studentId = body?.student_id ? String(body.student_id).trim() : null;

    if (!studentName || (!phone && !email)) {
      return NextResponse.json(
        { error: "Vui lòng nhập họ tên và số điện thoại hoặc email." },
        { status: 400 }
      );
    }

    const referralCode = buildReferralCode(studentName);
    const demoAccount: LoyaltyAccount = {
      id: `local-loy-${Date.now()}`,
      phone: phone || null,
      email,
      student_name: studentName,
      student_id: studentId,
      points: 5, // Tặng 5 điểm chào mừng sinh viên ULSA
      referral_code: referralCode,
      referral_count: 0,
      free_cookies_earned: 0,
      created_at: new Date().toISOString(),
    };

    if (!supabase) {
      return NextResponse.json(
        { mode: "demo", account: demoAccount },
        { status: 201 }
      );
    }

    const { data, error } = await supabase
      .from("loyalty_accounts")
      .insert({
        student_name: studentName,
        phone: phone || null,
        email,
        student_id: studentId,
        points: 5,
        referral_code: referralCode,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", account: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý yêu cầu thành viên." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const id = String(body?.id || "");
    const points = Math.max(0, Math.floor(Number(body?.points ?? 0)));
    const freeCookiesEarned =
      body?.free_cookies_earned !== undefined
        ? Math.max(0, Math.floor(Number(body.free_cookies_earned)))
        : undefined;

    if (!id) {
      return NextResponse.json({ error: "Thiếu id tài khoản." }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        mode: "demo",
        account: { id, points, free_cookies_earned: freeCookiesEarned },
      });
    }

    const updateFields: Record<string, unknown> = {
      points,
      updated_at: new Date().toISOString(),
    };
    if (freeCookiesEarned !== undefined) {
      updateFields.free_cookies_earned = freeCookiesEarned;
    }

    const { data, error } = await supabase
      .from("loyalty_accounts")
      .update(updateFields)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", account: data });
  } catch {
    return NextResponse.json(
      { error: "Cập nhật điểm thất bại." },
      { status: 400 }
    );
  }
}
