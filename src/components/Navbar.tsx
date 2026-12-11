"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

const NAV_LINKS = [
  { label: "Menu bánh", href: "/#menu" },
  { label: "Combo tiết kiệm", href: "/#combos" },
  { label: "Ưu đãi", href: "/#voucher" },
  { label: "Câu chuyện", href: "/#story" },
  { label: "Đánh giá", href: "/#reviews" },
  { label: "Đặt hàng", href: "/#order-guide" },
  { label: "Chăm sóc KH", href: "/cham-soc-khach-hang" },
];

export default function Navbar() {
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#FFB5A7]/30 bg-[#FFFBF5]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-[#FFF6EA] shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/images/logo.png"
              alt="Virgo ULSA"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
              priority
            />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-lg font-bold tracking-tight text-[#4A3525]">
              Virgo <span className="text-[#FF758F]">ULSA</span>
            </span>
            <span className="block text-[11px] font-medium text-[#7D5A44]">
              Bánh Ngọt &amp; Hạt Dinh Dưỡng
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#7D5A44] transition-colors hover:text-[#FF758F]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCart}
            aria-label="Mở giỏ hàng"
            className="relative inline-flex items-center gap-2 rounded-full bg-[#FFE5EC] px-4 py-2 text-sm font-bold text-[#4A3525] shadow-sm transition-all hover:bg-[#FF758F] hover:text-white active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF758F] px-1.5 text-xs font-bold text-white shadow-xs ring-2 ring-[#FFFBF5]">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menu điều hướng"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF6EA] text-[#4A3525] transition-colors hover:bg-[#FFE5EC] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#FFB5A7]/25 bg-[#FFFBF5] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[#4A3525] transition-colors hover:bg-[#FFE5EC]/60 hover:text-[#FF758F]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
