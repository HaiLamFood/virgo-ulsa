import { NextResponse } from "next/server";
import { getAdminPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = typeof body?.password === "string" ? body.password : "";

    const adminPassword = getAdminPassword();
    if (!adminPassword) {
      return NextResponse.json(
        { error: "Chưa cấu hình biến môi trường ADMIN_CSKH_PASSWORD trên server." },
        { status: 500 }
      );
    }

    if (!password || password !== adminPassword) {
      return NextResponse.json(
        { error: "Mật khẩu quản trị không chính xác." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ." },
      { status: 400 }
    );
  }
}
