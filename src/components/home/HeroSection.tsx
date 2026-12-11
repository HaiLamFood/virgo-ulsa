import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, Sparkles, Star } from "lucide-react";
import { PRODUCTS, formatVND } from "@/data/products";
import ImageWatermark from "@/components/ImageWatermark";

export default function HeroSection() {
  const showcaseProducts = PRODUCTS.filter((p) => p.featured).slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFBF5] via-[#FFF6EA]/60 to-[#FFFBF5] pt-8 pb-14 sm:pt-12 sm:pb-20">
      {/* Decorative pastel blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#FFE5EC]/70 blur-3xl" />
      <div className="pointer-events-none absolute top-20 -right-24 h-80 w-80 rounded-full bg-[#E6F7EE]/80 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB5A7]/50 bg-[#FFE5EC]/80 px-4 py-1.5 text-xs font-bold text-[#4A3525] shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FF758F]" />
              <span>Tiệm bánh thủ công</span>
            </div>

            <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-[#4A3525] sm:text-5xl">
              Ngọt dịu chuẩn gu,{" "}
              <span className="relative inline-block text-[#FF758F]">
                nạp mood
                <span className="absolute right-0 -bottom-1 left-0 h-2.5 rounded-full bg-[#FFD166]/45 -z-10" />
              </span>{" "}
              mỗi ngày lên giảng đường
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#7D5A44] sm:text-lg">
              Từ <strong className="text-[#4A3525]">Bánh ngọt thủ công</strong>{" "}
              béo mịn (Bánh bò thốt nốt, Tiramisu, Tart trứng, Brownie...) đến{" "}
              <strong className="text-[#4A3525]">
                Bánh hạt dinh dưỡng eat-clean
              </strong>{" "}
              — tất cả đều được nướng mới mỗi ngày với mức giá sinh viên siêu
              hạt dẻ.
            </p>

            {/* Quick trust pills */}
            <div className="flex flex-wrap gap-2.5 text-xs font-semibold text-[#4A3525]">
              <span className="rounded-full bg-[#E6F7EE] px-3.5 py-1.5 text-[#2D6A4F]">
                🌿 Nguyên liệu tự nhiên
              </span>
              <span className="rounded-full bg-[#FFF8E1] px-3.5 py-1.5 text-[#8A5A00]">
                🔥 Làm mới mỗi sáng
              </span>
              <span className="rounded-full bg-[#FFF0EB] px-3.5 py-1.5 text-[#9C4221]">
                🛵 Giao nhanh cổng ULSA &amp; KTX
              </span>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="#menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF758F] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#FF758F]/25 transition-all hover:-translate-y-0.5 hover:bg-[#ff5c7c] active:scale-95"
              >
                <span>Khám phá Menu ngay</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#voucher"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFB5A7] bg-white px-5 py-3.5 text-sm font-bold text-[#4A3525] shadow-xs transition-all hover:bg-[#FFE5EC]/60"
              >
                <Gift className="h-4 w-4 text-[#FF758F]" />
                <span>Săn Voucher Cookies</span>
              </Link>
            </div>
          </div>

          {/* Right Bento Grid Showcase */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              {showcaseProducts.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className={`group relative overflow-hidden rounded-3xl border border-[#FFB5A7]/30 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
                    index % 2 === 1 ? "sm:translate-y-4" : ""
                  }`}
                >
                  <div className="relative mb-3 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#FFF6EA]">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className={`transition-transform duration-300 group-hover:scale-105 ${
                        product.image.endsWith(".svg")
                          ? "object-contain"
                          : "object-cover"
                      }`}
                    />
                    <ImageWatermark compact />
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#4A3525] backdrop-blur-xs">
                      <Star className="h-3 w-3 fill-[#FFD166] text-[#FFD166]" />
                      Best-seller
                    </span>
                  </div>
                  <h3 className="font-display line-clamp-1 text-sm font-bold text-[#4A3525] group-hover:text-[#FF758F]">
                    {product.name}
                  </h3>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-sm font-extrabold text-[#FF758F]">
                      {formatVND(product.price)}
                    </span>
                    <span className="text-[11px] text-[#7D5A44]">
                      /{product.unit.split(" ")[0]}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
