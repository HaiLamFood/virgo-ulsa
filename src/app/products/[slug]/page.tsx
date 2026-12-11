import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Building2,
  ChevronRight,
  Clock,
  Flame,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  UtensilsCrossed,
} from "lucide-react";
import {
  PRODUCTS,
  formatVND,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/products";
import ImageWatermark from "@/components/ImageWatermark";
import { OrderType } from "@/types/product";
import ProductTopBar from "@/components/product/ProductTopBar";
import {
  ProductDetailActions,
  RelatedAddButton,
} from "@/components/product/ProductDetailActions";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

const ORDER_TYPE_STYLES: Record<OrderType, string> = {
  daily: "bg-[#E6F7EE] text-[#2d6a4f] border-[#74C69D]/50",
  preorder: "bg-[#FFF8E1] text-[#8a5a00] border-[#FFD166]/60",
  set: "bg-[#FFE5EC] text-[#c9184a] border-[#FF758F]/40",
};

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm — Virgo ULSA",
    };
  }

  return {
    title: `${product.name} — Virgo ULSA`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product, 4);

  const nutritionCards = [
    {
      label: "Năng lượng",
      value: product.nutrition.calories,
      accent: "bg-[#FFE5EC] text-[#c9184a]",
    },
    {
      label: "Chất đạm (Protein)",
      value: product.nutrition.protein,
      accent: "bg-[#E6F7EE] text-[#2d6a4f]",
    },
    {
      label: "Tinh bột (Carbs)",
      value: product.nutrition.carbs,
      accent: "bg-[#FFF8E1] text-[#8a5a00]",
    },
    {
      label: "Chất béo (Fat)",
      value: product.nutrition.fat,
      accent: "bg-[#FFF0EB] text-[#9c4221]",
    },
    ...(product.nutrition.fiber
      ? [
          {
            label: "Chất xơ (Fiber)",
            value: product.nutrition.fiber,
            accent: "bg-[#E6F7EE] text-[#2d6a4f]",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#4A3525]">
      <ProductTopBar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#7D5A44]"
        >
          <Link href="/" className="hover:text-[#FF758F]">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/#menu" className="hover:text-[#FF758F]">
            {product.categoryLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-bold text-[#4A3525]">{product.name}</span>
        </nav>

        {/* Product Showcase */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Image Column */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#FFB5A7]/30 bg-gradient-to-br from-[#FFF6EA] via-[#FFFBF5] to-[#FFE5EC]/50 p-6 sm:p-10 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#7D5A44] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF758F]" />
                  {product.id} • {product.categoryLabel}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${ORDER_TYPE_STYLES[product.orderType]}`}
                >
                  {product.badge}
                </span>
              </div>

              <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white/70 p-4 flex items-center justify-center">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-contain transition duration-300 hover:scale-105"
                />
                <ImageWatermark />
              </div>

              {product.tags && product.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#7D5A44] border border-[#FFB5A7]/30"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h1 className="font-display text-2xl font-extrabold leading-tight text-[#4A3525] sm:text-3xl">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-3xl font-extrabold text-[#FF758F]">
                  {formatVND(product.price)}
                </span>
                <span className="rounded-full bg-[#FFF6EA] px-3 py-1 text-sm font-semibold text-[#7D5A44]">
                  / {product.unit}
                </span>
              </div>

              {product.priceNote && (
                <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-2xl border border-[#FFD166]/60 bg-[#FFF8E1] px-3.5 py-2 text-xs font-semibold text-[#8a5a00]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  {product.priceNote}
                </p>
              )}
            </div>

            <p className="text-base leading-relaxed text-[#7D5A44]">
              {product.shortDescription}
            </p>

            {/* Quantity & Add to Cart */}
            <div className="rounded-3xl border border-[#FFB5A7]/30 bg-[#FFF6EA]/70 p-5">
              <ProductDetailActions product={product} />
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#7D5A44]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#74C69D]" />
                  Làm mới mỗi ngày tại bếp Virgo ULSA
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PackageCheck className="h-4 w-4 text-[#FF758F]" />
                  Giao nhanh quanh ULSA & KTX
                </span>
              </div>
            </div>

            {/* Storage & Shelf Life Highlights */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-[#74C69D]/40 bg-[#E6F7EE]/60 p-4">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#2d6a4f]">
                  <ThermometerSnowflake className="h-4 w-4 shrink-0" />
                  <span>Hướng dẫn bảo quản</span>
                </div>
                <p className="text-xs leading-relaxed text-[#4A3525]">
                  {product.storageInstructions}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#FFD166]/60 bg-[#FFF8E1]/80 p-4">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#8a5a00]">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>Hạn sử dụng</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-[#4A3525]">
                  {product.shelfLife}
                </p>
              </div>
            </div>

            {product.distributor && (
              <div className="rounded-2xl border-2 border-[#FFB5A7]/50 bg-[#FFF0EB]/80 p-4">
                <div className="mb-1.5 flex items-center gap-2 text-sm font-bold text-[#9c4221]">
                  <Building2 className="h-4 w-4 shrink-0 text-[#FF758F]" />
                  <span>Đơn vị đóng gói &amp; phân phối</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed text-[#4A3525]">
                  {product.distributor}
                </p>
                {product.packagingDetails && (
                  <p className="mt-1 text-xs leading-relaxed text-[#7D5A44]">
                    {product.packagingDetails}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Ingredients & Nutrition Section */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Ingredients */}
          <div className="lg:col-span-5 rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE5EC] text-[#FF758F]">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#4A3525]">
                  Thành phần nguyên liệu
                </h2>
                <p className="text-xs text-[#7D5A44]">
                  Nguyên liệu chọn lọc, rõ nguồn gốc
                </p>
              </div>
            </div>

            <ul className="space-y-2.5">
              {product.ingredients.map((ingredient, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl bg-[#FFFBF5] px-3.5 py-2.5 text-sm text-[#4A3525]"
                >
                  <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-[#74C69D]" />
                  <span>{ingredient}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Nutrition Info */}
          <div className="lg:col-span-7 rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E6F7EE] text-[#2d6a4f]">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#4A3525]">
                  Thông tin dinh dưỡng (Ước tính)
                </h2>
                <p className="text-xs text-[#7D5A44]">
                  Giúp bạn cân đối năng lượng mỗi ngày
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {nutritionCards.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#FFB5A7]/25 bg-[#FFFBF5] p-3.5"
                >
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${item.accent}`}
                  >
                    {item.label}
                  </span>
                  <p className="mt-2 font-display text-base font-extrabold text-[#4A3525]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {product.nutrition.notes && (
              <div className="mt-4 rounded-2xl border border-[#74C69D]/40 bg-[#E6F7EE]/50 px-4 py-3 text-xs leading-relaxed text-[#2d6a4f]">
                <span className="font-bold">Ghi chú healthy: </span>
                {product.nutrition.notes}
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#4A3525] sm:text-2xl">
                Có thể bạn cũng thích
              </h2>
              <p className="text-xs text-[#7D5A44] sm:text-sm">
                Kết hợp thêm món khác để đủ freeship quanh ULSA nhé!
              </p>
            </div>
            <Link
              href="/#menu"
              className="text-xs font-bold text-[#FF758F] hover:underline sm:text-sm"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <div
                key={rel.id}
                className="group flex flex-col justify-between rounded-3xl border border-[#FFB5A7]/30 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <Link
                    href={`/products/${rel.slug}`}
                    className="block overflow-hidden rounded-2xl bg-[#FFF6EA] p-3"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="aspect-square w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${ORDER_TYPE_STYLES[rel.orderType]}`}
                    >
                      {rel.badge}
                    </span>
                    <span className="text-[11px] font-medium text-[#7D5A44]">
                      {rel.unit}
                    </span>
                  </div>

                  <Link
                    href={`/products/${rel.slug}`}
                    className="mt-2 block font-display text-sm font-bold text-[#4A3525] line-clamp-2 hover:text-[#FF758F]"
                  >
                    {rel.name}
                  </Link>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#FFB5A7]/20 pt-3">
                  <span className="font-display text-base font-extrabold text-[#FF758F]">
                    {formatVND(rel.price)}
                  </span>
                  <RelatedAddButton product={rel} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
