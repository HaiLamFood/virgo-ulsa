import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

const MAX_FILES = 3;
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Không có tệp ảnh nào được gửi lên." },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Tối đa ${MAX_FILES} ảnh cho mỗi yêu cầu.` },
        { status: 400 }
      );
    }

    const supabase = getSupabaseServerClient();
    const urls: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Chỉ hỗ trợ định dạng ảnh (JPG, PNG, WEBP)." },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json(
          { error: "Mỗi ảnh tối đa 5MB." },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (!supabase) {
        // Fallback demo: trả về data URL gọn nhẹ nếu chưa kết nối Supabase
        const base64 = buffer.toString("base64");
        urls.push(`data:${file.type};base64,${base64}`);
        continue;
      }

      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `tickets/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("ticket-images")
        .upload(filePath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: `Lỗi upload ảnh: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = supabase.storage
        .from("ticket-images")
        .getPublicUrl(filePath);

      urls.push(publicUrlData.publicUrl);
    }

    return NextResponse.json({
      mode: supabase ? "supabase" : "demo",
      urls,
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý tải ảnh lên." },
      { status: 500 }
    );
  }
}
