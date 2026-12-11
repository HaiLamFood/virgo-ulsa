import { NextResponse } from "next/server";
import { COMBOS, PRODUCTS, formatVND } from "@/data/products";
import { FAQ_ITEMS } from "@/lib/care-constants";

function buildSystemPrompt(): string {
  const productSummary = PRODUCTS.map(
    (p) =>
      `- ${p.name} (${p.categoryLabel}): ${formatVND(p.price)} / ${p.unit} | ${p.nutrition.calories} | Bảo quản: ${p.shelfLife} | Thành phần: ${p.ingredients.join(", ")}`
  ).join("\n");

  const comboSummary = COMBOS.map(
    (c) => `- ${c.name}: ${formatVND(c.price)} (gốc ${formatVND(c.originalPrice)}) — ${c.itemsIncluded.join(", ")}`
  ).join("\n");

  const faqSummary = FAQ_ITEMS.map(
    (f) => `Hỏi: ${f.question}\nĐáp: ${f.answer}`
  ).join("\n\n");

  return `Bạn là Trợ lý Chăm sóc Khách hàng dễ thương, thân thiện của tiệm bánh **Virgo ULSA** (tiệm bánh pastel dành cho sinh viên Đại học Lao động - Xã hội / ULSA).
Phong cách trả lời: ngắn gọn, ấm áp, xưng "tụi mình / Virgo ULSA" và gọi khách là "bạn", dùng tiếng Việt tự nhiên, có thể thêm 1-2 emoji nhẹ nhàng.
Chỉ tư vấn dựa trên thông tin thật dưới đây, không bịa giá hoặc món không có trong menu. Nếu khách gặp sự cố khẩn cấp hoặc muốn đặt đơn số lượng lớn phức tạp, nhắc khách có thể bấm nút chuyển qua Messenger/Zalo hoặc gửi Ticket tại trang /cham-soc-khach-hang.

DANH SÁCH BÁNH HIỆN CÓ:
${productSummary}

COMBO TIẾT KIỆM:
${comboSummary}

CHÍNH SÁCH & FAQ:
${faqSummary}`;
}

function localFallbackReply(message: string): string {
  const q = message.toLowerCase();

  if (
    q.includes("ăn vặt") ||
    q.includes("giờ học") ||
    q.includes("nhẹ nhàng") ||
    q.includes("gợi ý")
  ) {
    return `Đi học mang theo mấy món gọn nhẹ, không bị dây bẩn tay thì tụi mình gợi ý:\n• **Butter Tteok** (12.000đ/chiếc) — dẻo thơm bơ sữa\n• **Crinkle Cookies / Cookies socola chip** (từ 10.000đ) — giòn mềm dễ chia bạn bè\n• **Bánh tart trứng truyền thống** (20.000đ) — nhỏ gọn, ăn giờ ra chơi siêu hợp\n• **Bánh Thuyền / Bánh Nổ Gạo Lứt Mix Hạt** — eat-clean, no lâu mà không ngấy! 🧁`;
  }

  if (
    q.includes("bảo quản") ||
    q.includes("bao lâu") ||
    q.includes("tủ lạnh") ||
    q.includes("cứng")
  ) {
    return `Tùy dòng bánh mà cách bảo quản khác nhau nha bạn:\n• **Bánh ngọt tươi** (Tart trứng, Bông lan trứng muối, Bánh bò thốt nốt): ngon nhất trong ngày; để ngăn mát tủ lạnh được **2–3 ngày** (Tiramisu 2–3 ngày). Để lạnh vỏ tart/bánh bò có thể hơi săn lại, bạn chỉ cần **hấp 3–5 phút** (bánh bò) hoặc **nướng NCKD 160°C trong 3–4 phút** (tart trứng) là mềm giòn như mới.\n• **Cookies & Bánh hạt**: để nhiệt độ phòng thoáng mát được **7–21 ngày**, không cần bỏ tủ lạnh nên không lo bị cứng ạ! ❄️`;
  }

  if (
    q.includes("trong ngày") ||
    q.includes("có sẵn") ||
    q.includes("đặt trước")
  ) {
    return `Virgo ULSA chia làm 2 nhóm rõ ràng để bánh luôn tươi mới:\n• **Nướng mới & có sẵn mỗi ngày**: Bánh bò thốt nốt, Tart trứng truyền thống, Tiramisu truyền thống, Bông lan trứng muối, Brownie.\n• **Làm theo đơn / Đặt trước**: Tart & Tiramisu mix quả tươi và các dòng Bánh Hạt Dinh Dưỡng (không chất bảo quản), bạn đặt trước để tiệm chuẩn bị mẻ mới giao đúng giờ nhé! ✨`;
  }

  if (
    q.includes("số lượng") ||
    q.includes("chiết khấu") ||
    q.includes("lớp") ||
    q.includes("nhóm") ||
    q.includes("clb") ||
    q.includes("sự kiện")
  ) {
    return `Có ưu đãi riêng cho sinh viên ULSA luôn ạ! Với đơn từ **15 phần trở lên** cho lớp, nhóm học hoặc sự kiện CLB, tiệm giảm ngay **10% – 15%**, hỗ trợ thiệp chúc mừng miễn phí và giao đúng giờ hẹn. Bạn đặt trước ít nhất **24 giờ** qua mục Ticket hoặc nhắn trực tiếp Messenger để tụi mình lên set tối ưu nhất nha! 🎉`;
  }

  if (
    q.includes("ít đường") ||
    q.includes("không đường") ||
    q.includes("ngọt nhẹ") ||
    q.includes("tiểu đường")
  ) {
    const noSugarCakes = PRODUCTS.filter((p) => p.category === "banh-hat").slice(0, 3);
    const list = noSugarCakes
      .map(
        (p) =>
          `• ${p.name}: ${formatVND(p.price)} (${p.nutrition.notes || p.nutrition.calories})`
      )
      .join("\n");
    return `Nếu bạn thích bánh ít đường hoặc không đường tinh luyện, tụi mình gợi ý:\n${list}\nNgoài ra dòng bánh ngọt có **Bánh bò thốt nốt** (dùng 100% đường thốt nốt tự nhiên, ngọt thanh) và **Bánh mì nhân kem** (ngọt dịu nhẹ) cũng rất dễ ăn ạ! 🌿`;
  }

  if (q.includes("calo") || q.includes("eat-clean") || q.includes("hạt") || q.includes("giảm cân")) {
    const nutCakes = PRODUCTS.filter((p) => p.category === "banh-hat").slice(0, 3);
    const list = nutCakes
      .map((p) => `• ${p.name}: ${formatVND(p.price)} (${p.nutrition.calories})`)
      .join("\n");
    return `Nếu bạn đang tìm bánh eat-clean ít ngọt, tụi mình gợi ý dòng Bánh Hạt Dinh Dưỡng nhé:\n${list}\nTất cả đều làm từ hạt dinh dưỡng tự nhiên, rất hợp ăn nhẹ trước giờ học đó ạ! 🌿`;
  }

  if (q.includes("đổi trả") || q.includes("hỏng") || q.includes("móp") || q.includes("khiếu nại") || q.includes("nhầm")) {
    return `Virgo ULSA bảo hành 100% chất lượng bánh nha bạn! Nếu bánh ngọt có vấn đề trong 2h (hoặc 24h với bánh hạt), bạn vào tab "Khiếu nại & Đổi trả" ngay trên trang Chăm sóc khách hàng, đính kèm tối đa 3 ảnh để tụi mình đổi bánh mới miễn phí hoặc hoàn tiền ngay ạ. 💛`;
  }

  if (q.includes("ship") || q.includes("giao") || q.includes("ktx") || q.includes("freeship")) {
    return `Tụi mình freeship cho đơn từ 60.000đ tại Cổng chính ULSA (43 Trần Duy Hưng), KTX và các giảng đường! Đơn dưới 60k phí ship chỉ 5k–10k và giao trong 15–30 phút thôi ạ. 🛵`;
  }

  if (q.includes("giới thiệu") || q.includes("cookies") || q.includes("điểm") || q.includes("voucher")) {
    return `Mỗi 10.000đ mua bánh bạn tích được 1 điểm Virgo:\n• **10 điểm**: Đổi ngay 1 bánh cookies mềm\n• **15 điểm**: Đổi Voucher giảm 15.000đ (áp dụng cho đơn từ 70.000đ)\nĐặc biệt, khi bạn bè nhập mã giới thiệu của bạn lúc đặt hàng, bạn được tặng ngay 1 bánh cookies mềm socola miễn phí! 🍪`;
  }

  const matchedProduct = PRODUCTS.find(
    (p) =>
      q.includes(p.name.toLowerCase().slice(0, 10)) ||
      p.tags?.some((t) => q.includes(t.toLowerCase()))
  );
  if (matchedProduct) {
    return `${matchedProduct.name} có giá ${formatVND(matchedProduct.price)}/${matchedProduct.unit} (${matchedProduct.nutrition.calories}).\nBảo quản: ${matchedProduct.shelfLife}. ${matchedProduct.shortDescription} 🧁`;
  }

  return `Chào bạn! Mình là trợ lý của Virgo ULSA 🧁. Bạn muốn hỏi về menu bánh ngọt/bánh hạt, lượng calo & dị ứng, phí ship quanh ULSA, hay cần hỗ trợ đổi trả đơn hàng? Cứ nhắn mình hoặc bấm nút Messenger/Zalo bên dưới để gặp trực tiếp tụi mình nha!`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body?.message || "").trim();
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json(
        { error: "Vui lòng nhập nội dung câu hỏi." },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey || geminiKey.includes("your-gemini-api-key")) {
      return NextResponse.json({
        mode: "fallback",
        reply: localFallbackReply(message),
      });
    }

    const contents = [
      ...history.map((m: { role: string; content: string }) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "") }],
      })),
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        geminiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildSystemPrompt() }],
          },
          contents,
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({
        mode: "fallback",
        reply: localFallbackReply(message),
      });
    }

    const data = await res.json();
    const replyText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      localFallbackReply(message);

    return NextResponse.json({
      mode: "gemini",
      reply: replyText,
    });
  } catch {
    return NextResponse.json({
      mode: "fallback",
      reply:
        "Hệ thống AI đang bận một chút, bạn nhắn trực tiếp qua Messenger hoặc Zalo của Virgo ULSA để được phản hồi ngay nhé!",
    });
  }
}
