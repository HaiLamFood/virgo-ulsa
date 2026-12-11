"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  HelpCircle,
  MessageSquarePlus,
  Sparkles,
  Star,
} from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { FAQ_ITEMS } from "@/lib/care-constants";
import type { CustomerReview } from "@/types/support";

export default function FaqReviewsTab() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);

  // Form
  const [customerName, setCustomerName] = useState("");
  const [majorOrClass, setMajorOrClass] = useState("");
  const [productName, setProductName] = useState(PRODUCTS[0]?.name || "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.reviews)) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, []);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedOk(false);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          major_or_class: majorOrClass || null,
          product_name: productName,
          rating,
          comment,
          new_flavor_suggestion: suggestion || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.review) {
        setReviews((prev) => [data.review, ...prev]);
        setComment("");
        setSuggestion("");
        setSubmittedOk(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* FAQ Accordion */}
      <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center gap-2.5">
          <HelpCircle className="h-6 w-6 text-[#FF758F]" />
          <div>
            <h2 className="font-display text-xl font-bold text-[#4A3525]">
              Câu hỏi thường gặp (FAQ)
            </h2>
            <p className="text-xs text-[#7D5A44]">
              Thông tin bảo quản, dị ứng, freeship ULSA và đặt bánh sự kiện CLB
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-[#FFB5A7]/30 bg-[#FFFBF5]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                >
                  <div>
                    <span className="mb-1 inline-block rounded-full bg-[#FFE5EC] px-2.5 py-0.5 text-[10px] font-bold text-[#C9184A]">
                      {item.category}
                    </span>
                    <p className="text-sm font-bold text-[#4A3525]">
                      {item.question}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#7D5A44] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#FFB5A7]/20 bg-white px-4 py-3 text-xs leading-relaxed text-[#7D5A44]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviews & New Flavor Suggestions */}
      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleReviewSubmit}
          className="space-y-3.5 rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#FF758F]" />
            <h3 className="font-display text-lg font-bold text-[#4A3525]">
              Gửi đánh giá &amp; Góp ý món mới
            </h3>
          </div>

          {submittedOk && (
            <div className="rounded-xl bg-[#E6F7EE] px-3 py-2 text-xs font-semibold text-[#2D6A4F]">
              Cảm ơn bạn đã gửi đánh giá! Virgo ULSA luôn lắng nghe góp ý của
              bạn.
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Tên của bạn *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="VD: Thảo Nhi"
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Khóa / Ngành tại ULSA
            </label>
            <input
              type="text"
              value={majorOrClass}
              onChange={(e) => setMajorOrClass(e.target.value)}
              placeholder="VD: D19 Quản lí nguồn nhân lực"
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Món bạn đã thưởng thức
            </label>
            <select
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Đánh giá sao
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-[#FFD166] text-[#FFD166]"
                        : "text-[#FFB5A7]/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Cảm nhận của bạn *
            </label>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Bánh có vừa miệng không? Giao hàng có nhanh không?"
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Đề xuất món mới / hương vị mới
            </label>
            <input
              type="text"
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              placeholder="VD: Bánh tart matcha ít đường..."
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-2xl bg-[#FF758F] py-2.5 text-xs font-bold text-white hover:bg-[#ff5c7c] disabled:opacity-60"
          >
            {submitting ? "Đang gửi..." : "Gửi đánh giá"}
          </button>
        </form>

        {/* Reviews list */}
        <div className="space-y-3 lg:col-span-3">
          <h3 className="font-display text-lg font-bold text-[#4A3525]">
            Cảm nhận &amp; Góp ý từ sinh viên ULSA ({reviews.length})
          </h3>
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#4A3525]">{rev.customer_name}</p>
                  {rev.major_or_class && (
                    <p className="text-[11px] text-[#7D5A44]">
                      {rev.major_or_class}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-[#FFD166] text-[#FFD166]"
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 inline-block rounded-full bg-[#FFF6EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#9C4221]">
                {rev.product_name}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#4A3525]">
                {rev.comment}
              </p>
              {rev.new_flavor_suggestion && (
                <p className="mt-2 inline-flex items-center gap-1 rounded-xl bg-[#FFE5EC]/60 px-3 py-1 text-[11px] font-semibold text-[#C9184A]">
                  <Sparkles className="h-3 w-3" />
                  Đề xuất món mới: {rev.new_flavor_suggestion}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
