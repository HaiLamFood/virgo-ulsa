"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  FileWarning,
  Search,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  TICKET_CATEGORY_LABELS,
  TICKET_RESOLUTION_LABELS,
  TICKET_STATUS_META,
} from "@/lib/care-constants";
import type {
  SupportTicket,
  TicketCategory,
  TicketProductType,
  TicketResolution,
} from "@/types/support";

export default function SupportTicketTab({
  prefillOrderCode = "",
  prefillPhone = "",
}: {
  prefillOrderCode?: string;
  prefillPhone?: string;
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState(prefillPhone);
  const [orderCode, setOrderCode] = useState(prefillOrderCode);
  const [category, setCategory] =
    useState<TicketCategory>("quality_complaint");
  const [productType, setProductType] =
    useState<TicketProductType>("banh-ngot");
  const [resolution, setResolution] = useState<TicketResolution>("replace");
  const [description, setDescription] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(
    null
  );

  // Ticket lookup
  const [lookupQuery, setLookupQuery] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    if (prefillOrderCode) setOrderCode(prefillOrderCode);
    if (prefillPhone) setCustomerPhone(prefillPhone);
  }, [prefillOrderCode, prefillPhone]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const remainingSlots = 3 - imageUrls.length;
    if (remainingSlots <= 0) {
      setErrorMsg("Tối đa 3 ảnh cho mỗi yêu cầu hỗ trợ.");
      return;
    }

    const filesToUpload = selected.slice(0, remainingSlots);
    const formData = new FormData();
    filesToUpload.forEach((file) => formData.append("files", file));

    setUploading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/tickets/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Không thể tải ảnh lên.");
        return;
      }
      if (Array.isArray(data?.urls)) {
        setImageUrls((prev) => [...prev, ...data.urls].slice(0, 3));
      }
    } catch {
      setErrorMsg("Lỗi kết nối khi tải ảnh.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          order_code: orderCode || null,
          category,
          product_type: productType,
          resolution_preference: resolution,
          description,
          image_urls: imageUrls,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Không thể gửi yêu cầu.");
        return;
      }

      const ticket: SupportTicket = data.ticket;
      setCreatedTicket(ticket);
      setDescription("");
      setImageUrls([]);

      try {
        const existing = JSON.parse(
          localStorage.getItem("virgo_ulsa_tickets") || "[]"
        );
        localStorage.setItem(
          "virgo_ulsa_tickets",
          JSON.stringify([ticket, ...existing].slice(0, 20))
        );
      } catch {
        // ignore
      }
    } catch {
      setErrorMsg("Có lỗi xảy ra, vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupQuery.trim();
    if (!q) return;

    setLookupLoading(true);
    setLookupError(null);
    try {
      const res = await fetch(`/api/tickets?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data?.error || "Không thể tra cứu ticket.");
      }
      let found: SupportTicket[] = Array.isArray(data?.tickets)
        ? data.tickets
        : [];

      try {
        const localTickets: SupportTicket[] = JSON.parse(
          localStorage.getItem("virgo_ulsa_tickets") || "[]"
        );
        const cleanQ = q.replace(/\s+/g, "").toLowerCase();
        const localMatches = localTickets.filter(
          (t) =>
            t.ticket_code.toLowerCase() === cleanQ ||
            t.customer_phone.replace(/\s+/g, "").toLowerCase() === cleanQ
        );
        const existingCodes = new Set(found.map((t) => t.ticket_code));
        found = [
          ...localMatches.filter((t) => !existingCodes.has(t.ticket_code)),
          ...found,
        ];
      } catch {
        // ignore
      }
      setTickets(found);
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Left: Form */}
      <div className="space-y-5 lg:col-span-3">
        {/* Bakery warranty policy banner */}
        <div className="flex items-start gap-3 rounded-3xl border border-[#74C69D]/40 bg-[#E6F7EE] p-4 text-xs text-[#2D6A4F]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-bold">
              Cam kết bảo hành bánh tươi 100% của Virgo ULSA
            </p>
            <p className="mt-1 leading-relaxed">
              Hỗ trợ đổi bánh mới miễn phí hoặc hoàn tiền khi gửi yêu cầu trong{" "}
              <strong>2 giờ</strong> với bánh ngọt tươi và{" "}
              <strong>24 giờ</strong> với bánh hạt dinh dưỡng.
            </p>
          </div>
        </div>

        {createdTicket && (
          <div className="rounded-3xl border border-[#74C69D] bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-[#2D6A4F]">
              <CheckCircle2 className="h-5 w-5" />
              <h3 className="font-display text-base font-bold">
                Đã tiếp nhận yêu cầu {createdTicket.ticket_code}!
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#7D5A44]">
              Tụi mình đã ghi nhận yêu cầu và sẽ phản hồi qua SĐT{" "}
              <strong>{createdTicket.customer_phone}</strong> trong vòng 15–30
              phút. Bạn có thể dùng mã{" "}
              <strong>{createdTicket.ticket_code}</strong> để tra cứu ở cột bên
              cạnh.
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs"
        >
          <h2 className="font-display text-xl font-bold text-[#4A3525]">
            Gửi yêu cầu hỗ trợ / Khiếu nại
          </h2>

          {errorMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-[#FFE5EC] px-4 py-2.5 text-xs font-semibold text-[#C9184A]">
              <FileWarning className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Họ tên của bạn *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="VD: Minh Anh"
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Số điện thoại *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="VD: 0987654321"
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Mã đơn hàng (nếu có)
              </label>
              <input
                type="text"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                placeholder="VD: VU-1024"
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Dòng sản phẩm
              </label>
              <select
                value={productType}
                onChange={(e) =>
                  setProductType(e.target.value as TicketProductType)
                }
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              >
                <option value="banh-ngot">Bánh ngọt tươi (hỗ trợ 2h)</option>
                <option value="banh-hat">
                  Bánh hạt dinh dưỡng (hỗ trợ 24h)
                </option>
                <option value="combo">Combo / Set quà sự kiện</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Vấn đề cần hỗ trợ
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TicketCategory)}
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              >
                {Object.entries(TICKET_CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                Hướng xử lý mong muốn
              </label>
              <select
                value={resolution}
                onChange={(e) =>
                  setResolution(e.target.value as TicketResolution)
                }
                className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
              >
                {Object.entries(TICKET_RESOLUTION_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Mô tả chi tiết *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả tình trạng bánh hoặc yêu cầu đặt bánh số lượng lớn..."
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>

          {/* Image upload */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#7D5A44]">
              Đính kèm ảnh minh họa (tối đa 3 ảnh)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {imageUrls.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative h-16 w-16 overflow-hidden rounded-2xl border border-[#FFB5A7]/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Ảnh đính kèm ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {imageUrls.length < 3 && (
                <label className="flex h-16 w-24 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#FF758F]/60 bg-[#FFF6EA] text-[11px] font-semibold text-[#FF758F] transition hover:bg-[#FFE5EC]">
                  <Camera className="mb-1 h-4 w-4" />
                  <span>{uploading ? "Đang tải..." : "Thêm ảnh"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || uploading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF758F] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#ff5c7c] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Đang gửi yêu cầu..." : "Gửi yêu cầu hỗ trợ"}
          </button>
        </form>
      </div>

      {/* Right: Ticket Status Lookup */}
      <div className="space-y-4 lg:col-span-2">
        <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#4A3525]">
            Kiểm tra tiến độ Ticket
          </h3>
          <p className="mt-1 text-xs text-[#7D5A44]">
            Nhập mã ticket (VD: <code>TK-2048</code>) hoặc SĐT đã gửi.
          </p>

          <form onSubmit={handleLookup} className="mt-3 flex gap-2">
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="TK-2048 hoặc SĐT..."
              className="flex-1 rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={lookupLoading}
              className="inline-flex items-center gap-1 rounded-xl bg-[#4A3525] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#FF758F]"
            >
              <Search className="h-3.5 w-3.5" />
              Tìm
            </button>
          </form>

          <button
            type="button"
            onClick={() => setLookupQuery("TK-2048")}
            className="mt-2 text-[11px] font-semibold text-[#FF758F] hover:underline"
          >
            Điền thử mã mẫu: TK-2048
          </button>

          {lookupError && (
            <div className="mt-3 rounded-xl bg-[#FFE5EC] px-3 py-2 text-xs font-semibold text-[#C9184A]">
              Lỗi kết nối dữ liệu: {lookupError}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {tickets.map((tk) => {
              const statusMeta = TICKET_STATUS_META[tk.status];
              return (
                <div
                  key={tk.id}
                  className="rounded-2xl border border-[#FFB5A7]/30 bg-[#FFFBF5] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-[#4A3525]">
                      {tk.ticket_code}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.color}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-[#7D5A44]">
                    {TICKET_CATEGORY_LABELS[tk.category]}
                  </p>
                  <p className="mt-1 text-[#4A3525]">{tk.description}</p>
                  {tk.admin_reply && (
                    <div className="mt-2.5 rounded-xl bg-[#E6F7EE] p-2.5 text-[#2D6A4F]">
                      <strong>Phản hồi từ Virgo ULSA:</strong> {tk.admin_reply}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
