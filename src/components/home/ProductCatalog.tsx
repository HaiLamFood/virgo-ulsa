"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, PackageCheck, Plus, Search, Sparkles, X } from "lucide-react";
import { PRODUCTS, formatVND } from "@/data/products";
import { OrderType, Product, ProductCategory } from "@/types/product";
import { useCart } from "@/context/CartContext";
import ImageWatermark from "@/components/ImageWatermark";

type CategoryFilter = "all" | ProductCategory;

const ORDER_TYPE_STYLES: Record<
  OrderType,
  { label: string; className: string }
> = {
  daily: {
    label: "Bán hàng ngày",
    className: "bg-[#E6F7EE] text-[#2D6A4F] border-[#74C69D]/40",
  },
  preorder: {
    label: "Đặt trước",
    className: "bg-[#FFE5EC] text-[#C9184A] border-[#FF758F]/40",
  },
  set: {
    label: "Bán theo set",
    className: "bg-[#FFF8E1] text-[#9C4221] border-[#FFD166]/60",
  },
};

export default function ProductCatalog() {
  const { addToCart } = useCart();
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: PRODUCTS.length,
      "banh-ngot": PRODUCTS.filter((p) => p.category === "banh-ngot").length,
      "banh-hat": PRODUCTS.filter((p) => p.category === "banh-hat").length,
    }),
    []
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        product.id,
        product.name,
        product.shortDescription,
        product.categoryLabel,
        ...(product.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [selectedCategory, searchQuery]);

  const handleQuickAdd = (product: Product) => {
    addToCart(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
        badge: product.badge,
      },
      1
    );
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1500);
  };

  return (
    <section id="menu" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE5EC] px-3.5 py-1 text-xs font-bold text-[#FF758F]">
              <Sparkles className="h-3.5 w-3.5" />
              MENU VIRGO ULSA v2
            </span>
            <h2 className="font-display text-3xl font-bold text-[#4A3525] sm:text-4xl">
              Menu Bánh Hôm Nay
            </h2>
            <p className="max-w-2xl text-sm text-[#7D5A44] sm:text-base">
              Đủ vị từ bánh ngọt thủ công mềm mịn đến bánh hạt eat-clean ít
              đường. Bấm vào từng món để xem chi tiết dinh dưỡng &amp; hướng dẫn
              bảo quản.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#7D5A44]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tiramisu, tart trứng, bánh hạt..."
              aria-label="Tìm kiếm sản phẩm"
              className="w-full rounded-full border border-[#FFB5A7]/50 bg-white py-2.5 pr-10 pl-10 text-sm text-[#4A3525] placeholder-[#7D5A44]/60 shadow-xs transition-all focus:border-[#FF758F] focus:ring-2 focus:ring-[#FFE5EC] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa tìm kiếm"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#7D5A44] hover:bg-[#FFE5EC] hover:text-[#FF758F]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-8 flex flex-wrap items-center gap-2.5">
          {(
            [
              { key: "all", label: "Tất cả", count: counts.all },
              { key: "banh-ngot", label: "Bánh ngọt", count: counts["banh-ngot"] },
              {
                key: "banh-hat",
                label: "Bánh hạt dinh dưỡng",
                count: counts["banh-hat"],
              },
            ] as const
          ).map((tab) => {
            const active = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedCategory(tab.key)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all ${
                  active
                    ? "bg-[#FF758F] text-white shadow-sm shadow-[#FF758F]/25"
                    : "border border-[#FFB5A7]/40 bg-white text-[#7D5A44] hover:bg-[#FFE5EC]/60 hover:text-[#4A3525]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-[#FFF6EA] text-[#7D5A44]"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#FFB5A7] bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#4A3525]">
              Không tìm thấy món bánh phù hợp với &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1 text-sm text-[#7D5A44]">
              Thử tìm với từ khóa khác hoặc xem lại toàn bộ menu của Virgo ULSA
              nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
              }}
              className="mt-4 inline-flex items-center rounded-full bg-[#FF758F] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#ff5c7c]"
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const orderStyle = ORDER_TYPE_STYLES[product.orderType];
              const isAdded = recentlyAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#FFB5A7]/30 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Image */}
                  <Link
                    href={`/products/${product.slug}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF6EA]"
                  >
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
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs ${orderStyle.className}`}
                      >
                        {orderStyle.label}
                      </span>
                    </div>
                    <span className="absolute right-3 bottom-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#7D5A44] backdrop-blur-xs">
                      {product.id}
                    </span>
                  </Link>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-1 text-[11px] font-bold tracking-wide text-[#74C69D] uppercase">
                      {product.categoryLabel}
                    </div>

                    <Link
                      href={`/products/${product.slug}`}
                      className="font-display line-clamp-2 text-base font-bold text-[#4A3525] transition-colors group-hover:text-[#FF758F]"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#7D5A44]">
                      {product.shortDescription}
                    </p>

                    {product.priceNote && (
                      <p className="mt-2 rounded-xl bg-[#FFF8E1] px-2.5 py-1.5 text-[11px] font-medium text-[#8A5A00]">
                        💡 {product.priceNote}
                      </p>
                    )}

                    {product.distributor && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-xl bg-[#E6F7EE]/80 px-2.5 py-1.5 text-[11px] font-medium text-[#2D6A4F]">
                        <PackageCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          Đóng gói &amp; PP: Công ty TNHH TM Cường Linh VNA
                        </span>
                      </p>
                    )}

                    <div className="mt-auto pt-4">
                      <div className="mb-3 flex items-baseline justify-between gap-2">
                        <div>
                          <span className="text-lg font-extrabold text-[#FF758F]">
                            {formatVND(product.price)}
                          </span>
                          <span className="ml-1 text-xs text-[#7D5A44]">
                            / {product.unit}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold transition-all active:scale-95 ${
                            isAdded
                              ? "bg-[#74C69D] text-white"
                              : "bg-[#FFE5EC] text-[#4A3525] hover:bg-[#FF758F] hover:text-white"
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã thêm</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Thêm vào giỏ</span>
                            </>
                          )}
                        </button>

                        <Link
                          href={`/products/${product.slug}`}
                          aria-label={`Xem chi tiết ${product.name}`}
                          className="inline-flex items-center justify-center gap-1 rounded-full border border-[#FFB5A7]/50 bg-[#FFFBF5] px-3 py-2.5 text-xs font-bold text-[#7D5A44] transition-colors hover:bg-[#FFF0EB] hover:text-[#4A3525]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Chi tiết</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
