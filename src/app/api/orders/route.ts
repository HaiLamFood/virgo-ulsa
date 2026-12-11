import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { DEMO_ORDERS } from "@/lib/care-constants";
import type { OrderRecord } from "@/types/support";

function generateOrderCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `VU-${num}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim();
  const isAdmin = searchParams.get("admin") === "true";

  if (isAdmin && !isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    const filtered = isAdmin
      ? DEMO_ORDERS
      : DEMO_ORDERS.filter(
          (o) =>
            o.order_code.toLowerCase() === query.toLowerCase() ||
            o.customer_phone.replace(/\s+/g, "") === query.replace(/\s+/g, "")
        );
    return NextResponse.json({ mode: "demo", orders: filtered });
  }

  let dbQuery = supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    if (!query) {
      return NextResponse.json({ mode: "supabase", orders: [] });
    }
    const cleanPhone = query.replace(/\s+/g, "");
    dbQuery = dbQuery.or(
      `order_code.ilike.${query},customer_phone.eq.${cleanPhone}`
    );
  } else {
    dbQuery = dbQuery.limit(100);
  }

  const { data, error } = await dbQuery;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", orders: data || [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body?.customer_name || "").trim();
    const customerPhone = String(body?.customer_phone || "").replace(/\s+/g, "");
    const deliveryAddress = String(body?.delivery_address || "").trim();
    const deliverySlot = String(
      body?.delivery_slot || "Giao nhanh (15–30 phút)"
    ).trim();
    const referralCode = String(body?.referral_code || "").trim().toUpperCase();
    const note = String(body?.note || "").trim();
    const items = Array.isArray(body?.items) ? body.items : [];
    const subtotal = Number(body?.subtotal || 0);

    if (!customerName || !customerPhone || !deliveryAddress || items.length === 0) {
      return NextResponse.json(
        { error: "Vui lòng điền tên, SĐT, địa chỉ nhận và chọn ít nhất 1 món." },
        { status: 400 }
      );
    }

    const orderCode = generateOrderCode();
    const pointsEarned = Math.max(0, Math.floor(subtotal / 10000));
    const newOrder: OrderRecord = {
      id: `local-${Date.now()}`,
      order_code: orderCode,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: body?.customer_email || null,
      delivery_address: deliveryAddress,
      delivery_slot: deliverySlot,
      referral_code: referralCode || null,
      note: note || null,
      items,
      subtotal,
      points_earned: pointsEarned,
      status: "pending",
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ mode: "demo", order: newOrder }, { status: 201 });
    }

    const { data, error } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: body?.customer_email || null,
        delivery_address: deliveryAddress,
        delivery_slot: deliverySlot,
        referral_code: referralCode || null,
        note: note || null,
        items,
        subtotal,
        points_earned: pointsEarned,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Cộng điểm tích lũy nếu khách đã có tài khoản thành viên theo SĐT
    if (pointsEarned > 0) {
      const { data: loyalty } = await supabase
        .from("loyalty_accounts")
        .select("id, points")
        .eq("phone", customerPhone)
        .maybeSingle();

      if (loyalty) {
        await supabase
          .from("loyalty_accounts")
          .update({
            points: loyalty.points + pointsEarned,
            updated_at: new Date().toISOString(),
          })
          .eq("id", loyalty.id);
      }
    }

    // Cộng lượt giới thiệu nếu có mã giới thiệu hợp lệ
    if (referralCode) {
      const { data: referrer } = await supabase
        .from("loyalty_accounts")
        .select("id, referral_count, free_cookies_earned")
        .eq("referral_code", referralCode)
        .maybeSingle();

      if (referrer) {
        await supabase
          .from("loyalty_accounts")
          .update({
            referral_count: referrer.referral_count + 1,
            free_cookies_earned: referrer.free_cookies_earned + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("id", referrer.id);
      }
    }

    return NextResponse.json({ mode: "supabase", order: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng." },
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
    const status = String(body?.status || "");

    if (!id || !status) {
      return NextResponse.json(
        { error: "Thiếu id hoặc status." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        mode: "demo",
        order: { id, status, updated_at: new Date().toISOString() },
      });
    }

    const { data, error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", order: data });
  } catch {
    return NextResponse.json(
      { error: "Cập nhật thất bại." },
      { status: 400 }
    );
  }
}
