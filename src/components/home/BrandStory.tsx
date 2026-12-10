import React from "react";
import { Flame, GraduationCap, Leaf, Sparkles } from "lucide-react";

const COMMITMENTS = [
  {
    icon: Leaf,
    title: "Nguyên liệu tự nhiên 100%",
    description:
      "Sử dụng đường thốt nốt An Giang, bơ lạt Pháp, phô mai Mascarpone và các loại hạt dinh dưỡng tuyển chọn. Nói không với chất bảo quản và phẩm màu công nghiệp.",
    bgClass: "bg-[#E6F7EE]",
    iconClass: "text-[#2D6A4F]",
  },
  {
    icon: Flame,
    title: "Làm mới mỗi ngày",
    description:
      "Từng mẻ bánh ngọt, tart trứng, bánh bò hay bánh hạt đều được nướng mới mỗi sáng để giữ trọn độ mềm xốp, giòn rụm và hương thơm tự nhiên khi đến tay bạn.",
    bgClass: "bg-[#FFE5EC]",
    iconClass: "text-[#C9184A]",
  },
  {
    icon: GraduationCap,
    title: "Giá sinh viên ULSA",
    description:
      "Menu đa dạng chỉ từ 9.000đ, chia sẵn khẩu phần lẻ, set mix và combo tiết kiệm. Giao nhanh tận cổng trường ĐH Lao động - Xã hội, KTX và các khu vực lân cận.",
    bgClass: "bg-[#FFF8E1]",
    iconClass: "text-[#9C4221]",
  },
];

export default function BrandStory() {
  return (
    <section id="story" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.5rem] border border-[#FFB5A7]/30 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F7EE] px-3.5 py-1 text-xs font-bold text-[#2D6A4F]">
              <Sparkles className="h-3.5 w-3.5" />
              CÂU CHUYỆN &amp; CAM KẾT CHẤT LƯỢNG
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#4A3525] sm:text-4xl">
              Vì sao sinh viên ULSA yêu thích Virgo?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#7D5A44] sm:text-base">
              Virgo ULSA ra đời từ căn bếp nhỏ của những bạn trẻ mê làm bánh gần
              trường — mong muốn mang đến những chiếc bánh ngọt dịu nhẹ, bánh hạt
              lành mạnh, đủ dinh dưỡng cho những ngày chạy deadline hay ôn thi
              căng thẳng.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {COMMITMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-[#FFB5A7]/25 bg-[#FFFBF5] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.bgClass} ${item.iconClass}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#4A3525]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#7D5A44]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
