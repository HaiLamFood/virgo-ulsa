import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, Clock, Heart, MapPin, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#FFB5A7]/30 bg-[#FFF6EA] text-[#4A3525]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
                <Image
                  src="/images/logo.png"
                  alt="Virgo ULSA"
                  width={44}
                  height={44}
                  className="h-11 w-11 object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#4A3525]">
                  Virgo <span className="text-[#FF758F]">ULSA</span>
                </h3>
                <p className="text-xs font-medium text-[#7D5A44]">
                  Tiệm bánh pastel cho sinh viên ULSA
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#7D5A44]">
              Bánh ngọt thủ công làm mới mỗi ngày &amp; bánh hạt dinh dưỡng
              eat-clean. Ngọt dịu tự nhiên, giá sinh viên và giao nhanh tận cổng
              trường, KTX.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display mb-4 text-base font-bold text-[#4A3525]">
              Khám phá nhanh
            </h4>
            <ul className="space-y-2.5 text-sm text-[#7D5A44]">
              <li>
                <Link
                  href="/#menu"
                  className="transition-colors hover:text-[#FF758F]"
                >
                  Menu Bánh Ngọt &amp; Bánh Hạt
                </Link>
              </li>
              <li>
                <Link
                  href="/#combos"
                  className="transition-colors hover:text-[#FF758F]"
                >
                  Combo Tiết Kiệm &amp; Set Quà Tặng
                </Link>
              </li>
              <li>
                <Link
                  href="/#voucher"
                  className="transition-colors hover:text-[#FF758F]"
                >
                  Ưu đãi Giới thiệu bạn bè (Tặng Cookies)
                </Link>
              </li>
              <li>
                <Link
                  href="/#order-guide"
                  className="transition-colors hover:text-[#FF758F]"
                >
                  Hướng dẫn đặt hàng nhanh
                </Link>
              </li>
              <li>
                <Link
                  href="/cham-soc-khach-hang"
                  className="font-semibold text-[#FF758F] transition-colors hover:text-[#4A3525]"
                >
                  Trung tâm Chăm sóc Khách hàng
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/cskh"
                  className="text-xs text-[#7D5A44]/80 transition-colors hover:text-[#FF758F]"
                >
                  Quản trị CSKH (Dành cho tiệm)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div>
            <h4 className="font-display mb-4 text-base font-bold text-[#4A3525]">
              Liên hệ Virgo ULSA
            </h4>
            <ul className="space-y-3 text-sm text-[#7D5A44]">
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#74C69D]" />
                <span>
                  Facebook / Messenger:{" "}
                  <a
                    href="https://www.facebook.com/virgoulsabakery"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#4A3525] underline decoration-[#FFB5A7] underline-offset-4 transition-colors hover:text-[#FF758F]"
                  >
                    fb.com/virgoulsabakery
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFB5A7]" />
                <span>
                  Khu vực giao nhanh: Gần cổng ĐH Lao động - Xã hội (ULSA), 43
                  Trần Duy Hưng, Cầu Giấy, Hà Nội
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD166]" />
                <span>Giờ nhận đơn: 07:30 – 21:30 mỗi ngày</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#74C69D]" />
                <span>
                  Đóng gói &amp; PP bánh hạt:{" "}
                  <strong className="text-[#4A3525]">
                    Công ty TNHH TM Cường Linh VNA
                  </strong>{" "}
                  (15B/75 đường Trần Thái Tông, P. Nam Định, T. Ninh Bình — 0914
                  840 119)
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#FFB5A7]/25 pt-6 text-xs text-[#7D5A44] sm:flex-row">
          <p>© {new Date().getFullYear()} Virgo ULSA. All rights reserved.</p>
          <p className="inline-flex items-center gap-1">
            Made with <Heart className="h-3.5 w-3.5 fill-[#FF758F] text-[#FF758F]" />{" "}
            for ULSA students
          </p>
        </div>
      </div>
    </footer>
  );
}
