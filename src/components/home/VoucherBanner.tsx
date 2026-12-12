"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Cookie, Gift, Sparkles, Ticket } from "lucide-react";

interface VoucherStatus {
  used: number;
  limit: number;
  remaining: number;
  isExhausted: boolean;
}

export default function VoucherBanner() {
  const [status, setStatus] = useState<VoucherStatus>({
    used: 0,
    limit: 10,
    remaining: 10,
    isExhausted: false,
  });

  useEffect(() => {
    fetch("/api/voucher-status")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.limit === "number") {
          setStatus({
            used: Number(data.used || 0),
            limit: data.limit,
            remaining: Number(data.remaining ?? data.limit),
            isExhausted: Boolean(data.isExhausted),
          });
        }
      })
      .catch(() => {});
  }, []);

  const percent = Math.min(
    100,
    Math.round((status.used / Math.max(1, status.limit)) * 100)
  );

  return (
    <section id="voucher" className="py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`relative overflow-hidden rounded-[2rem] border-2 border-dashed p-6 shadow-sm sm:p-8 lg:p-10 ${
            status.isExhausted
              ? "border-[#7D5A44]/30 bg-gradient-to-r from-[#FFF6EA] via-[#FFFBF5] to-[#F3F4F6]"
              : "border-[#FF758F]/50 bg-gradient-to-r from-[#FFE5EC] via-[#FFF0EB] to-[#FFF8E1]"
          }`}
        >
          {/* Decorative icons */}
          <div className="pointer-events-none absolute -top-6 -right-6 h-32 w-32 rounded-full bg-[#FFD166]/30 blur-2xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold text-white shadow-xs ${
                    status.isExhausted ? "bg-[#7D5A44]" : "bg-[#FF758F]"
                  }`}
                >
                  <Ticket className="h-3.5 w-3.5" />
                  ƯU ĐÃI ĐỘC QUYỀN VIRGO ULSA
                </span>

                {status.isExhausted ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#C9184A] shadow-xs">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Đã đạt giới hạn {status.limit}/{status.limit} suất
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#9C4221] shadow-xs">
                    <Sparkles className="h-3.5 w-3.5 text-[#FFD166]" />
                    Còn {status.remaining}/{status.limit} voucher cho người nhanh nhất
                  </span>
                )}
              </div>

              {status.isExhausted ? (
                <>
                  <h2 className="font-display text-2xl font-bold text-[#4A3525] sm:text-3xl">
                    Ưu đãi tặng Cookies đợt 1{" "}
                    <span className="text-[#7D5A44]">
                      đã hết {status.limit}/{status.limit} suất 🍪
                    </span>
                  </h2>
                  <p className="text-sm leading-relaxed text-[#7D5A44] sm:text-base">
                    Cảm ơn các bạn sinh viên ULSA đã nhiệt tình ủng hộ! Đợt
                    voucher giới thiệu này đã phát hết. Bạn vẫn có thể đặt bánh
                    để tích điểm{" "}
                    <strong className="text-[#4A3525]">
                      10.000đ = 1 điểm Virgo
                    </strong>{" "}
                    đổi cookies mềm bất cứ lúc nào nhé.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="font-display text-2xl font-bold text-[#4A3525] sm:text-3xl">
                    Giới thiệu 1 bạn mua sản phẩm{" "}
                    <span className="text-[#FF758F]">
                      → Tặng ngay 1 bánh cookies mềm
                    </span>{" "}
                    🍪
                  </h2>

                  <p className="text-sm leading-relaxed text-[#7D5A44] sm:text-base">
                    Rủ bạn cùng lớp hoặc bạn cùng phòng KTX đặt bánh tại Virgo
                    ULSA! Chỉ cần bạn của bạn điền tên hoặc mã giới thiệu của
                    bạn trong giỏ hàng, tụi mình sẽ gửi tặng bạn ngay{" "}
                    <strong className="text-[#4A3525]">
                      1 bánh cookies mềm thơm bơ socola
                    </strong>{" "}
                    hoàn toàn miễn phí.
                  </p>
                </>
              )}

              {/* Progress bar */}
              <div className="max-w-sm pt-1">
                <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#7D5A44]">
                  <span>Tiến độ nhận ưu đãi</span>
                  <span>
                    {status.used}/{status.limit} suất
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/80">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      status.isExhausted ? "bg-[#7D5A44]" : "bg-[#FF758F]"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row lg:flex-col">
              <Link
                href={status.isExhausted ? "/cham-soc-khach-hang?tab=loyalty" : "#menu"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4A3525] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#FF758F] active:scale-95"
              >
                <Gift className="h-4 w-4" />
                <span>
                  {status.isExhausted
                    ? "Xem điểm & Đổi Cookies"
                    : "Chọn bánh & Nhận ưu đãi"}
                </span>
              </Link>
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7D5A44]">
                <Cookie className="h-4 w-4 text-[#FF758F]" />
                <span>
                  {status.isExhausted
                    ? "Hẹn bạn ở đợt ưu đãi tiếp theo"
                    : "Áp dụng cho mọi đơn hàng tại ULSA"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
