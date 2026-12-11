"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Search,
  Sparkles,
} from "lucide-react";
import { formatVND } from "@/data/products";
import { ORDER_STATUS_META } from "@/lib/care-constants";
import type { OrderRecord } from "@/types/support";

const PROGRESS_STEPS = [
  "Chờ xác nhận",
  "Đã xác nhận",
  "Đang làm bánh",
  "Đang giao",
  "Hoàn tất",
];

export default function OrderLookupTab({
  initialQuery = "",
  onRequestSupport,
}: {
  initialQuery?: string;
  onRequestSupport: (orderCode: string, phone: string) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const runSearch = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setLoading(true);
    setSearched(true);
    setApiError(null);
    try {
      const res = await fetch(
        `/api/orders?q=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setApiError(data?.error || "Không thể tra cứu đơn hàng từ máy chủ.");
      }
      let found: OrderRecord[] = Array.isArray(data?.orders) ? data.orders : [];

      // Merge localStorage orders for demo / immediate checkout feedback
      try {
        const localOrders: OrderRecord[] = JSON.parse(
          localStorage.getItem("virgo_ulsa_orders") || "[]"
        );
        const cleanQ = trimmed.replace(/\s+/g, "").toLowerCase();
        const localMatches = localOrders.filter(
          (o) =>
            o.order_code.toLowerCase() === cleanQ ||
            o.customer_phone.replace(/\s+/g, "").toLowerCase() === cleanQ
        );
        const existingCodes = new Set(found.map((o) => o.order_code));
        found = [
          ...localMatches.filter((o) => !existingCodes.has(o.order_code)),
          ...found,
        ];
      } catch {
        // ignore localStorage errors
      }

      setOrders(found);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      runSearch(initialQuery);
    }
  }, [initialQuery]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
        <h2 className="font-display text-xl font-bold text-[#4A3525]">
          Tra cứu đơn hàng &amp; Lịch giao tại ULSA
        </h2>
        <p className="mt-1 text-sm text-[#7D5A44]">
          Nhập <strong>Mã đơn hàng</strong> (VD: <code>VU-1024</code>) hoặc{" "}
          <strong>Số điện thoại</strong> đặt bánh (VD: <code>0987654321</code>)
          để xem tiến độ làm bánh và khung giờ giao.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#7D5A44]/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập mã đơn VU-xxxx hoặc SĐT..."
              className="w-full rounded-2xl border border-[#FFB5A7]/50 bg-[#FFFBF5] py-3 pr-4 pl-10 text-sm text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF758F] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#ff5c7c] disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? "Đang tìm..." : "Tra cứu ngay"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#7D5A44]">
          <span>Thử nhanh:</span>
          <button
            type="button"
            onClick={() => {
              setQuery("VU-1024");
              runSearch("VU-1024");
            }}
            className="rounded-full bg-[#FFE5EC] px-3 py-1 font-semibold text-[#C9184A] hover:bg-[#FF758F] hover:text-white"
          >
            VU-1024
          </button>
          <button
            type="button"
            onClick={() => {
              setQuery("0912345678");
              runSearch("0912345678");
            }}
            className="rounded-full bg-[#FFF6EA] px-3 py-1 font-semibold text-[#4A3525] hover:bg-[#FFE5EC]"
          >
            0912345678
          </button>
        </div>
      </div>

      {/* Error banner */}
      {apiError && (
        <div className="rounded-2xl border border-[#FF758F]/40 bg-[#FFE5EC] px-4 py-3 text-xs font-semibold text-[#C9184A]">
          Lỗi kết nối dữ liệu: {apiError} (Hãy kiểm tra đã chạy{" "}
          <code>supabase/schema.sql</code> và cấp quyền bảng trên Supabase chưa).
        </div>
      )}

      {/* Results */}
      {searched && !loading && !apiError && orders.length === 0 && (
        <div className="rounded-3xl border border-dashed border-[#FFB5A7]/60 bg-[#FFF6EA] p-8 text-center">
          <Package className="mx-auto h-10 w-10 text-[#FF758F]" />
          <h3 className="font-display mt-3 text-lg font-bold text-[#4A3525]">
            Chưa tìm thấy đơn hàng phù hợp
          </h3>
          <p className="mt-1 text-sm text-[#7D5A44]">
            Nếu bạn vừa đặt qua Messenger và chưa có mã đơn trên web, hãy nhắn
            Trợ lý AI hoặc gửi yêu cầu hỗ trợ để tiệm kiểm tra giúp bạn nhé.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const meta = ORDER_STATUS_META[order.status];
          return (
            <div
              key={order.id}
              className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#FFB5A7]/20 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-lg font-extrabold text-[#4A3525]">
                      {order.order_code}
                    </span>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold ${meta.color}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#7D5A44]">
                    Khách hàng: <strong>{order.customer_name}</strong> •{" "}
                    {order.customer_phone}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-display text-lg font-extrabold text-[#FF758F]">
                    {formatVND(order.subtotal)}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#2D6A4F]">
                    <Sparkles className="h-3.5 w-3.5" />+{order.points_earned}{" "}
                    điểm Virgo
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              {meta.stepIndex >= 0 && (
                <div className="my-5 grid grid-cols-5 gap-1.5 sm:gap-2">
                  {PROGRESS_STEPS.map((label, idx) => {
                    const active = idx <= meta.stepIndex;
                    return (
                      <div key={label} className="text-center">
                        <div
                          className={`mx-auto mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                            active
                              ? "bg-[#FF758F] text-white"
                              : "bg-[#FFF6EA] text-[#7D5A44]/60"
                          }`}
                        >
                          {active ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <span
                          className={`block text-[10px] font-semibold sm:text-xs ${
                            active ? "text-[#4A3525]" : "text-[#7D5A44]/60"
                          }`}
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Delivery details */}
              <div className="grid gap-3 rounded-2xl bg-[#FFFBF5] p-4 text-xs text-[#7D5A44] sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF758F]" />
                  <div>
                    <span className="font-bold text-[#4A3525]">Địa điểm:</span>{" "}
                    {order.delivery_address}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF758F]" />
                  <div>
                    <span className="font-bold text-[#4A3525]">Khung giờ:</span>{" "}
                    {order.delivery_slot}
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="mt-4 space-y-1.5">
                {order.items.map((item, idx) => (
                  <div
                    key={`${order.id}-item-${idx}`}
                    className="flex items-center justify-between text-xs text-[#4A3525]"
                  >
                    <span>
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-semibold">
                      {formatVND(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action */}
              <div className="mt-4 flex justify-end border-t border-[#FFB5A7]/20 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    onRequestSupport(order.order_code, order.customer_phone)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB5A7]/60 bg-[#FFF6EA] px-4 py-1.5 text-xs font-bold text-[#4A3525] transition hover:bg-[#FFE5EC] hover:text-[#C9184A]"
                >
                  <AlertCircle className="h-3.5 w-3.5 text-[#FF758F]" />
                  Báo lỗi / Đổi trả đơn này
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
