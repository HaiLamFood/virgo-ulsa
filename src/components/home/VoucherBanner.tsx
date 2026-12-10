"use client";

import React from "react";
import Link from "next/link";
import { Cookie, Gift, Sparkles, Ticket } from "lucide-react";

export default function VoucherBanner() {
  return (
    <section id="voucher" className="py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-dashed border-[#FF758F]/50 bg-gradient-to-r from-[#FFE5EC] via-[#FFF0EB] to-[#FFF8E1] p-6 shadow-sm sm:p-8 lg:p-10">
          {/* Decorative icons */}
          <div className="pointer-events-none absolute -top-6 -right-6 h-32 w-32 rounded-full bg-[#FFD166]/30 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF758F] px-3.5 py-1 text-xs font-bold text-white shadow-xs">
                  <Ticket className="h-3.5 w-3.5" />
                  ƯU ĐÃI ĐỘC QUYỀN VIRGO ULSA
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#9C4221] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" />
                  Giới hạn 10 voucher cho 10 người đầu tiên
                </span>
              </div>

              <h2 className="font-display text-2xl font-bold text-[#4A3525] sm:text-3xl">
                Giới thiệu 1 bạn mua sản phẩm{" "}
                <span className="text-[#FF758F]">
                  → Tặng ngay 1 bánh cookies mềm
                </span>{" "}
                🍪
              </h2>

              <p className="text-sm leading-relaxed text-[#7D5A44] sm:text-base">
                Rủ bạn cùng lớp hoặc bạn cùng phòng KTX đặt bánh tại Virgo ULSA!
                Chỉ cần bạn của bạn điền tên hoặc mã giới thiệu của bạn trong
                giỏ hàng, tụi mình sẽ gửi tặng bạn ngay{" "}
                <strong className="text-[#4A3525]">
                  1 bánh cookies mềm thơm bơ socola
                </strong>{" "}
                hoàn toàn miễn phí.
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row lg:flex-col">
              <Link
                href="#menu"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A3525] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#FF758F] active:scale-95"
              >
                <Gift className="h-4 w-4" />
                <span>Chọn bánh &amp; Nhận ưu đãi</span>
              </Link>
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7D5A44]">
                <Cookie className="h-4 w-4 text-[#FF758F]" />
                <span>Áp dụng cho mọi đơn hàng tại ULSA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
