import React from "react";
import Image from "next/image";
import { MessageSquareHeart, Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/products";

const AVATAR_COLORS = [
  "bg-[#FFE5EC] text-[#C9184A]",
  "bg-[#E6F7EE] text-[#2D6A4F]",
  "bg-[#FFF8E1] text-[#9C4221]",
  "bg-[#FFF0EB] text-[#4A3525]",
];

export default function TestimonialsSection() {
  return (
    <section
      id="reviews"
      className="bg-gradient-to-b from-[#FFFBF5] via-[#FFE5EC]/30 to-[#FFFBF5] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE5EC] px-3.5 py-1 text-xs font-bold text-[#FF758F]">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            FEEDBACK TỪ SINH VIÊN ULSA
          </span>
          <h2 className="font-display mt-3 text-3xl font-bold text-[#4A3525] sm:text-4xl">
            Các bạn ULSA nói gì về Virgo?
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {TESTIMONIALS.map((t, index) => (
            <div
              key={t.id}
              className="flex w-full flex-col justify-between rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <div>
                <div className="mb-3 flex items-center gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-[#FFD166] text-[#FFD166]"
                    />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-[#4A3525]">
                  &ldquo;{t.comment}&rdquo;
                </p>
              </div>

              <div className="mt-5 border-t border-[#FFB5A7]/20 pt-4">
                <div className="flex items-center gap-3">
                  {t.avatarImage ? (
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#FFE5EC] bg-[#FFF6EA] shadow-xs">
                      <Image
                        src={t.avatarImage}
                        alt={t.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        AVATAR_COLORS[index % AVATAR_COLORS.length]
                      }`}
                    >
                      {t.avatarText}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-display truncate text-sm font-bold text-[#4A3525]">
                      {t.name}
                    </div>
                    <div className="truncate text-[11px] font-medium text-[#7D5A44]">
                      {t.major}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 inline-block rounded-full bg-[#FFF6EA] px-2.5 py-1 text-[11px] font-semibold text-[#7D5A44]">
                  Đã mua: {t.productPurchased}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
