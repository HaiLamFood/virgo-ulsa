"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function ProductTopBar() {
  const { totalItems, openCart } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-[#FFB5A7]/30 bg-[#FFFBF5]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/#menu"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB5A7]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[#4A3525] shadow-xs transition hover:border-[#FF758F] hover:bg-[#FFE5EC] hover:text-[#FF758F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Quay lại Menu</span>
          </Link>

          <Link
            href="/"
            className="hidden items-center gap-2 font-display text-base font-extrabold text-[#4A3525] sm:inline-flex"
          >
            <Image
              src="/images/logo.png"
              alt="Virgo ULSA"
              width={32}
              height={32}
              className="h-8 w-8 rounded-xl object-contain"
            />
            <span>Virgo ULSA</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={openCart}
          className="relative inline-flex items-center gap-2 rounded-full bg-[#FF758F] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#ff5c7c]"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Giỏ bánh</span>
          {totalItems > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFD166] px-1.5 text-[11px] font-extrabold text-[#4A3525]">
              {totalItems}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
