"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, Gift, ShoppingBag } from "lucide-react";
import { COMBOS, formatVND } from "@/data/products";
import { useCart } from "@/context/CartContext";
import ImageWatermark from "@/components/ImageWatermark";

export default function ComboSection() {
  const { addToCart } = useCart();

  return (
    <section
      id="combos"
      className="bg-gradient-to-b from-[#FFFBF5] via-[#FFF0EB]/50 to-[#FFFBF5] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E1] px-3.5 py-1 text-xs font-bold text-[#9C4221]">
            <Gift className="h-3.5 w-3.5 text-[#FF758F]" />
            TIẾT KIỆM HƠN CHO HỘI BẠN ULSA
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold text-[#4A3525] sm:text-4xl">
            Combo Tiết Kiệm &amp; Set Quà Tặng
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#7D5A44] sm:text-base">
            Mix sẵn những món best-seller của Virgo ULSA — tiện lợi cho buổi ôn
            thi, ăn vặt cùng phòng KTX hay làm quà tặng xinh xắn.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {COMBOS.map((combo) => {
            const discountPercent = Math.round(
              ((combo.originalPrice - combo.price) / combo.originalPrice) * 100
            );
            const badgeText =
              discountPercent > 0
                ? `Tiết kiệm ${discountPercent}%`
                : combo.badge;

            return (
              <div
                key={combo.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#FFB5A7]/40 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF6EA]">
                  <Image
                    src={combo.image}
                    alt={combo.name}
                    fill
                    className={
                      combo.image.endsWith(".svg")
                        ? "object-contain"
                        : "object-cover"
                    }
                  />
                  <ImageWatermark compact />
                  <span className="absolute top-3 left-3 rounded-full bg-[#FF758F] px-3 py-1 text-xs font-bold text-white shadow-xs">
                    {badgeText}
                  </span>
                </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-xl font-bold text-[#4A3525]">
                  {combo.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#FF758F]">
                  {combo.subtitle}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#7D5A44]">
                  {combo.description}
                </p>

                <ul className="mt-4 space-y-1.5 rounded-2xl bg-[#FFFBF5] p-3.5">
                  {combo.itemsIncluded.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[#4A3525]"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#74C69D]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <div>
                    <div className="text-xl font-extrabold text-[#FF758F]">
                      {formatVND(combo.price)}
                    </div>
                    <div className="text-xs text-[#7D5A44] line-through">
                      {formatVND(combo.originalPrice)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addToCart(
                        {
                          id: combo.id,
                          slug: combo.slug,
                          name: combo.name,
                          price: combo.price,
                          unit: "combo",
                          image: combo.image,
                          badge: combo.badge,
                        },
                        1
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-full bg-[#4A3525] px-5 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#FF758F] active:scale-95"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Đặt Combo</span>
                  </button>
                </div>
              </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
