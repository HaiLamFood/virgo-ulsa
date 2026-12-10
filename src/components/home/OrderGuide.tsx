"use client";

import React from "react";
import { ClipboardList, Send, ShoppingBag, Smile } from "lucide-react";
import { useCart } from "@/context/CartContext";

const STEPS = [
  {
    step: "01",
    icon: ShoppingBag,
    title: "Chọn bánh & Combo",
    description:
      "Lướt menu chọn bánh ngọt thủ công, bánh hạt dinh dưỡng hoặc combo tiết kiệm rồi bấm Thêm vào giỏ.",
    color: "bg-[#FFE5EC] text-[#C9184A]",
  },
  {
    step: "02",
    icon: ClipboardList,
    title: "Điền thông tin nhận bánh",
    description:
      "Mở giỏ hàng, nhập Tên, SĐT, địa chỉ (cổng ULSA, KTX hoặc lớp học) và mã người giới thiệu nếu có.",
    color: "bg-[#FFF8E1] text-[#9C4221]",
  },
  {
    step: "03",
    icon: Send,
    title: "Gửi đơn qua Facebook / Messenger",
    description:
      "Hệ thống tự động tạo mẫu tin nhắn đơn hàng gọn đẹp. Chỉ cần 1 chạm để sao chép hoặc gửi trực tiếp!",
    color: "bg-[#E6F7EE] text-[#2D6A4F]",
  },
  {
    step: "04",
    icon: Smile,
    title: "Nhận bánh tươi tận tay",
    description:
      "Virgo ULSA xác nhận đơn ngay và giao bánh nóng hổi/mát lạnh tận nơi trong 15–30 phút (hoặc đúng lịch hẹn).",
    color: "bg-[#FFF0EB] text-[#4A3525]",
  },
];

export default function OrderGuide() {
  const { openCart } = useCart();

  return (
    <section id="order-guide" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#E6F7EE] px-3.5 py-1 text-xs font-bold text-[#2D6A4F]">
              ĐẶT BÁNH TRONG 30 GIÂY
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#4A3525] sm:text-4xl">
              Hướng Dẫn Đặt Hàng Nhanh
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#7D5A44] sm:text-base">
              Không cần đăng nhập rườm rà — đặt nhanh qua giỏ hàng và gửi thẳng
              qua{" "}
              <a
                href="https://www.facebook.com/virgoulsabakery"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#FF758F] underline decoration-[#FFB5A7] underline-offset-4 hover:text-[#4A3525]"
              >
                Facebook / Messenger
              </a>{" "}
              cho Virgo ULSA.
            </p>
          </div>

          <button
            type="button"
            onClick={openCart}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FF758F] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#ff5c7c] active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Mở giỏ hàng ngay</span>
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-[#FFB5A7]/60">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#4A3525]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#7D5A44] sm:text-sm">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
