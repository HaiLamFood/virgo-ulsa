import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { DEMO_REVIEWS } from "@/lib/care-constants";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const isAdmin = searchParams.get("admin") === "true";

  if (isAdmin && !isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", reviews: DEMO_REVIEWS });
  }

  let query = supabase
    .from("customer_reviews")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (!isAdmin) {
    query = query.eq("is_approved", true);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", reviews: data || [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body?.customer_name || "").trim();
    const productName = String(body?.product_name || "").trim();
    const comment = String(body?.comment || "").trim();
    const rating = Math.min(5, Math.max(1, Number(body?.rating || 5)));

    if (!customerName || !productName || !comment) {
      return NextResponse.json(
        { error: "Vui lòng điền tên, món đã dùng và cảm nhận của bạn." },
        { status: 400 }
      );
    }

    const payload = {
      customer_name: customerName,
      major_or_class: body?.major_or_class
        ? String(body.major_or_class).trim()
        : null,
      product_name: productName,
      rating,
      comment,
      new_flavor_suggestion: body?.new_flavor_suggestion
        ? String(body.new_flavor_suggestion).trim()
        : null,
      is_approved: true,
    };

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          mode: "demo",
          review: {
            id: `local-rev-${Date.now()}`,
            ...payload,
            created_at: new Date().toISOString(),
          },
        },
        { status: 201 }
      );
    }

    const { data, error } = await supabase
      .from("customer_reviews")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", review: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể gửi đánh giá." },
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
    const isApproved = Boolean(body?.is_approved);

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({
        mode: "demo",
        review: { id, is_approved: isApproved },
      });
    }

    const { data, error } = await supabase
      .from("customer_reviews")
      .update({ is_approved: isApproved })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", review: data });
  } catch {
    return NextResponse.json(
      { error: "Cập nhật đánh giá thất bại." },
      { status: 400 }
    );
  }
}
