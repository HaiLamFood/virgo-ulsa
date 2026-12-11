import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { DEMO_TICKETS } from "@/lib/care-constants";
import type { SupportTicket } from "@/types/support";

function generateTicketCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TK-${num}`;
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
      ? DEMO_TICKETS
      : DEMO_TICKETS.filter(
          (t) =>
            t.ticket_code.toLowerCase() === query.toLowerCase() ||
            t.customer_phone.replace(/\s+/g, "") === query.replace(/\s+/g, "")
        );
    return NextResponse.json({ mode: "demo", tickets: filtered });
  }

  let dbQuery = supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    if (!query) {
      return NextResponse.json({ mode: "supabase", tickets: [] });
    }
    const cleanPhone = query.replace(/\s+/g, "");
    dbQuery = dbQuery.or(
      `ticket_code.ilike.${query},customer_phone.eq.${cleanPhone}`
    );
  } else {
    dbQuery = dbQuery.limit(100);
  }

  const { data, error } = await dbQuery;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "supabase", tickets: data || [] });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customerName = String(body?.customer_name || "").trim();
    const customerPhone = String(body?.customer_phone || "").replace(/\s+/g, "");
    const description = String(body?.description || "").trim();

    if (!customerName || !customerPhone || !description) {
      return NextResponse.json(
        { error: "Vui lòng điền họ tên, số điện thoại và mô tả chi tiết." },
        { status: 400 }
      );
    }

    const imageUrls = Array.isArray(body?.image_urls)
      ? body.image_urls.slice(0, 3).map(String)
      : [];

    const ticketCode = generateTicketCode();
    const ticketPayload: Omit<SupportTicket, "id"> = {
      ticket_code: ticketCode,
      order_code: body?.order_code ? String(body.order_code).trim() : null,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: body?.customer_email || null,
      category: body?.category || "quality_complaint",
      product_type: body?.product_type || "banh-ngot",
      resolution_preference: body?.resolution_preference || "replace",
      description,
      image_urls: imageUrls,
      status: "received",
      admin_reply: null,
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          mode: "demo",
          ticket: { id: `local-tk-${Date.now()}`, ...ticketPayload },
        },
        { status: 201 }
      );
    }

    const { data, error } = await supabase
      .from("support_tickets")
      .insert({
        ticket_code: ticketPayload.ticket_code,
        order_code: ticketPayload.order_code,
        customer_name: ticketPayload.customer_name,
        customer_phone: ticketPayload.customer_phone,
        customer_email: ticketPayload.customer_email,
        category: ticketPayload.category,
        product_type: ticketPayload.product_type,
        resolution_preference: ticketPayload.resolution_preference,
        description: ticketPayload.description,
        image_urls: ticketPayload.image_urls,
        status: "received",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", ticket: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể gửi yêu cầu hỗ trợ." },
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
    const adminReply =
      typeof body?.admin_reply === "string" ? body.admin_reply.trim() : null;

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
        ticket: {
          id,
          status,
          admin_reply: adminReply,
          updated_at: new Date().toISOString(),
        },
      });
    }

    const { data, error } = await supabase
      .from("support_tickets")
      .update({
        status,
        admin_reply: adminReply,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ mode: "supabase", ticket: data });
  } catch {
    return NextResponse.json(
      { error: "Cập nhật ticket thất bại." },
      { status: 400 }
    );
  }
}
