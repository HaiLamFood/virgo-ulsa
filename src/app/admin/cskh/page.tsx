"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Cookie,
  Eye,
  EyeOff,
  Lock,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Ticket,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { formatVND } from "@/data/products";
import {
  ORDER_STATUS_META,
  TICKET_CATEGORY_LABELS,
  TICKET_RESOLUTION_LABELS,
  TICKET_STATUS_META,
} from "@/lib/care-constants";
import type {
  CustomerReview,
  LoyaltyAccount,
  OrderRecord,
  OrderStatus,
  SupportTicket,
  TicketStatus,
  VoucherRecord,
  VoucherStatus,
} from "@/types/support";

type AdminTab = "orders" | "tickets" | "loyalty" | "vouchers" | "reviews";

export default function AdminCskhPage() {
  const [password, setPassword] = useState("");
  const [authedPassword, setAuthedPassword] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loyaltyAccounts, setLoyaltyAccounts] = useState<LoyaltyAccount[]>([]);
  const [loyaltySearch, setLoyaltySearch] = useState("");
  const [pointsDrafts, setPointsDrafts] = useState<Record<string, number>>({});
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [voucherSearch, setVoucherSearch] = useState("");
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAllData = useCallback(async (adminPass: string) => {
    setLoadingData(true);
    setDataError(null);
    try {
      const headers = { "x-admin-password": adminPass };
      const [ordRes, tkRes, loyRes, vouRes, revRes] = await Promise.all([
        fetch("/api/orders?admin=true", { headers }),
        fetch("/api/tickets?admin=true", { headers }),
        fetch("/api/loyalty?admin=true", { headers }),
        fetch("/api/vouchers?admin=true", { headers }),
        fetch("/api/reviews?admin=true", { headers }),
      ]);

      const [ordData, tkData, loyData, vouData, revData] = await Promise.all([
        ordRes.json(),
        tkRes.json(),
        loyRes.json(),
        vouRes.json(),
        revRes.json(),
      ]);

      const firstErr =
        ordData?.error ||
        tkData?.error ||
        loyData?.error ||
        vouData?.error ||
        revData?.error;
      if (firstErr) {
        setDataError(firstErr);
      }

      if (Array.isArray(ordData?.orders)) setOrders(ordData.orders);
      if (Array.isArray(tkData?.tickets)) {
        setTickets(tkData.tickets);
        const drafts: Record<string, string> = {};
        tkData.tickets.forEach((t: SupportTicket) => {
          drafts[t.id] = t.admin_reply || "";
        });
        setReplyDrafts(drafts);
      }
      if (Array.isArray(loyData?.accounts)) {
        setLoyaltyAccounts(loyData.accounts);
        const pDrafts: Record<string, number> = {};
        loyData.accounts.forEach((a: LoyaltyAccount) => {
          pDrafts[a.id] = a.points;
        });
        setPointsDrafts(pDrafts);
      }
      if (Array.isArray(vouData?.vouchers)) setVouchers(vouData.vouchers);
      if (Array.isArray(revData?.reviews)) setReviews(revData.reviews);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        setAuthError(data?.error || "Sai mật khẩu.");
        return;
      }
      setAuthedPassword(password);
      await fetchAllData(password);
    } finally {
      setLoggingIn(false);
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    if (!authedPassword) return;
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": authedPassword,
      },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status } : o))
      );
      showToast("Đã cập nhật trạng thái đơn hàng!");
    }
  };

  const updateTicket = async (id: string, status: TicketStatus) => {
    if (!authedPassword) return;
    const adminReply = replyDrafts[id] || "";
    const res = await fetch("/api/tickets", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": authedPassword,
      },
      body: JSON.stringify({ id, status, admin_reply: adminReply }),
    });
    if (res.ok) {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status, admin_reply: adminReply } : t
        )
      );
      showToast("Đã lưu phản hồi & trạng thái ticket!");
    }
  };

  const toggleReviewApproval = async (id: string, current: boolean) => {
    if (!authedPassword) return;
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": authedPassword,
      },
      body: JSON.stringify({ id, is_approved: !current }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_approved: !current } : r))
      );
      showToast(!current ? "Đã hiển thị đánh giá." : "Đã ẩn đánh giá.");
    }
  };

  const updateLoyaltyPoints = async (id: string, newPoints: number) => {
    if (!authedPassword) return;
    const clamped = Math.max(0, Math.floor(newPoints));
    const res = await fetch("/api/loyalty", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": authedPassword,
      },
      body: JSON.stringify({ id, points: clamped }),
    });
    if (res.ok) {
      setLoyaltyAccounts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, points: clamped } : a))
      );
      setPointsDrafts((prev) => ({ ...prev, [id]: clamped }));
      showToast(`Đã cập nhật điểm thành viên (${clamped} điểm)!`);
    }
  };

  const toggleVoucherStatus = async (id: string, current: VoucherStatus) => {
    if (!authedPassword) return;
    const nextStatus: VoucherStatus = current === "active" ? "used" : "active";
    const res = await fetch("/api/vouchers", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": authedPassword,
      },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    if (res.ok) {
      setVouchers((prev) =>
        prev.map((v) =>
          v.id === id
            ? {
                ...v,
                status: nextStatus,
                used_at:
                  nextStatus === "used" ? new Date().toISOString() : null,
              }
            : v
        )
      );
      showToast(
        nextStatus === "used"
          ? "Đã đánh dấu voucher đã sử dụng!"
          : "Đã khôi phục voucher chưa dùng!"
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFBF5] text-[#4A3525]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!authedPassword ? (
          <div className="mx-auto max-w-md rounded-3xl border border-[#FFB5A7]/40 bg-white p-8 shadow-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFE5EC] text-[#FF758F]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-display text-center text-2xl font-bold text-[#4A3525]">
              Quản trị CSKH Virgo ULSA
            </h1>
            <p className="mt-1 text-center text-xs text-[#7D5A44]">
              Dành cho nhân viên tiệm cập nhật đơn hàng, xử lý ticket khiếu nại
              và duyệt đánh giá.
            </p>

            {authError && (
              <div className="mt-4 rounded-xl bg-[#FFE5EC] px-3 py-2 text-center text-xs font-semibold text-[#C9184A]">
                {authError}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                  Mật khẩu quản trị
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu quản trị..."
                  className="w-full rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-4 py-2.5 text-sm focus:border-[#FF758F] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-2xl bg-[#FF758F] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#ff5c7c] disabled:opacity-60"
              >
                {loggingIn ? "Đang xác thực..." : "Đăng nhập Admin"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#4A3525] sm:text-3xl">
                  Bảng điều khiển CSKH Virgo ULSA
                </h1>
                <p className="text-xs text-[#7D5A44]">
                  Quản lý đơn hàng, phản hồi khiếu nại và duyệt đánh giá khách
                  hàng.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#FFB5A7]/50 bg-[#FFF6EA] px-3.5 py-2 text-xs font-bold text-[#9C4221]">
                  Suất Cookies giới thiệu:{" "}
                  {Math.min(
                    10,
                    orders.filter(
                      (o) => o.referral_code && o.status !== "cancelled"
                    ).length
                  )}
                  /10
                </span>
                <button
                  type="button"
                  onClick={() => fetchAllData(authedPassword)}
                  disabled={loadingData}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB5A7]/50 bg-white px-4 py-2 text-xs font-bold text-[#4A3525] hover:bg-[#FFE5EC]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                  />
                  Làm mới
                </button>
                <Link
                  href="/cham-soc-khach-hang"
                  className="rounded-full bg-[#4A3525] px-4 py-2 text-xs font-bold text-white hover:bg-[#FF758F]"
                >
                  Xem cổng KH
                </Link>
              </div>
            </div>

            {dataError && (
              <div className="rounded-2xl border border-[#FF758F]/40 bg-[#FFE5EC] px-4 py-3 text-xs font-semibold text-[#C9184A]">
                Lỗi tải dữ liệu Supabase: {dataError} (Hãy chạy{" "}
                <code>supabase/schema.sql</code> trong Supabase SQL Editor và
                kiểm tra <code>SUPABASE_SERVICE_ROLE_KEY</code> trong{" "}
                <code>.env.local</code>).
              </div>
            )}

            {toast && (
              <div className="flex items-center gap-2 rounded-2xl bg-[#E6F7EE] px-4 py-2.5 text-xs font-bold text-[#2D6A4F]">
                <CheckCircle2 className="h-4 w-4" />
                {toast}
              </div>
            )}

            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab("orders")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                  tab === "orders"
                    ? "bg-[#FF758F] text-white"
                    : "bg-white text-[#7D5A44] border border-[#FFB5A7]/40"
                }`}
              >
                <Package className="h-4 w-4" />
                Đơn hàng ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("tickets")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                  tab === "tickets"
                    ? "bg-[#FF758F] text-white"
                    : "bg-white text-[#7D5A44] border border-[#FFB5A7]/40"
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                Ticket CSKH ({tickets.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("loyalty")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                  tab === "loyalty"
                    ? "bg-[#FF758F] text-white"
                    : "bg-white text-[#7D5A44] border border-[#FFB5A7]/40"
                }`}
              >
                <Award className="h-4 w-4" />
                Thành viên &amp; Điểm ({loyaltyAccounts.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("vouchers")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                  tab === "vouchers"
                    ? "bg-[#FF758F] text-white"
                    : "bg-white text-[#7D5A44] border border-[#FFB5A7]/40"
                }`}
              >
                <Ticket className="h-4 w-4" />
                Voucher đã phát ({vouchers.length})
              </button>
              <button
                type="button"
                onClick={() => setTab("reviews")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold ${
                  tab === "reviews"
                    ? "bg-[#FF758F] text-white"
                    : "bg-white text-[#7D5A44] border border-[#FFB5A7]/40"
                }`}
              >
                <Star className="h-4 w-4" />
                Đánh giá ({reviews.length})
              </button>
            </div>

            {/* Orders tab */}
            {tab === "orders" && (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between gap-4 rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs md:flex-row md:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-extrabold text-[#4A3525]">
                          {order.order_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            ORDER_STATUS_META[order.status].color
                          }`}
                        >
                          {ORDER_STATUS_META[order.status].label}
                        </span>
                      </div>
                      <p className="text-[#7D5A44]">
                        <strong>{order.customer_name}</strong> •{" "}
                        {order.customer_phone} • {order.delivery_address}
                      </p>
                      <p className="text-[#7D5A44]">
                        Khung giờ: {order.delivery_slot} • Tổng:{" "}
                        <strong className="text-[#FF758F]">
                          {formatVND(order.subtotal)}
                        </strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-3 py-2 text-xs font-bold text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
                      >
                        {Object.entries(ORDER_STATUS_META).map(([k, meta]) => (
                          <option key={k} value={k}>
                            {meta.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tickets tab */}
            {tab === "tickets" && (
              <div className="space-y-4">
                {tickets.map((tk) => (
                  <div
                    key={tk.id}
                    className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-extrabold text-[#4A3525]">
                          {tk.ticket_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            TICKET_STATUS_META[tk.status].color
                          }`}
                        >
                          {TICKET_STATUS_META[tk.status].label}
                        </span>
                        {tk.order_code && (
                          <span className="rounded-full bg-[#FFF6EA] px-2.5 py-0.5 font-semibold text-[#9C4221]">
                            Đơn: {tk.order_code}
                          </span>
                        )}
                      </div>
                      <span className="text-[#7D5A44]">
                        {tk.customer_name} • {tk.customer_phone}
                      </span>
                    </div>

                    <p className="font-semibold text-[#7D5A44]">
                      {TICKET_CATEGORY_LABELS[tk.category]} • Mong muốn:{" "}
                      {TICKET_RESOLUTION_LABELS[tk.resolution_preference]}
                    </p>
                    <p className="rounded-2xl bg-[#FFFBF5] p-3 text-[#4A3525]">
                      {tk.description}
                    </p>

                    {tk.image_urls && tk.image_urls.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {tk.image_urls.map((url, idx) => (
                          <a
                            key={`${tk.id}-img-${idx}`}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block h-16 w-16 overflow-hidden rounded-xl border border-[#FFB5A7]/50"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Ticket ${tk.ticket_code}`}
                              className="h-full w-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                      <input
                        type="text"
                        value={replyDrafts[tk.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [tk.id]: e.target.value,
                          }))
                        }
                        placeholder="Nhập phản hồi cho khách hàng..."
                        className="flex-1 rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3 py-2 text-xs focus:border-[#FF758F] focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => updateTicket(tk.id, "processing")}
                          className="rounded-xl bg-[#E0F2FE] px-3 py-2 font-bold text-[#0369A1] hover:opacity-90"
                        >
                          Đang xử lý
                        </button>
                        <button
                          type="button"
                          onClick={() => updateTicket(tk.id, "resolved")}
                          className="rounded-xl bg-[#2D6A4F] px-3 py-2 font-bold text-white hover:opacity-90"
                        >
                          Hoàn tất
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Loyalty tab */}
            {tab === "loyalty" && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7D5A44]/60" />
                  <input
                    type="text"
                    value={loyaltySearch}
                    onChange={(e) => setLoyaltySearch(e.target.value)}
                    placeholder="Tìm theo tên, SĐT, mã SV hoặc mã giới thiệu..."
                    className="w-full rounded-2xl border border-[#FFB5A7]/40 bg-white py-2.5 pr-4 pl-10 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
                  />
                </div>

                {loyaltyAccounts
                  .filter((acc) => {
                    const q = loyaltySearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      acc.student_name.toLowerCase().includes(q) ||
                      (acc.phone || "").toLowerCase().includes(q) ||
                      (acc.student_id || "").toLowerCase().includes(q) ||
                      acc.referral_code.toLowerCase().includes(q)
                    );
                  })
                  .map((acc) => {
                    const draftVal = pointsDrafts[acc.id] ?? acc.points;
                    return (
                      <div
                        key={acc.id}
                        className="flex flex-col justify-between gap-4 rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs md:flex-row md:items-center"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-extrabold text-[#4A3525]">
                              {acc.student_name}
                            </span>
                            <span className="rounded-full bg-[#FFE5EC] px-2.5 py-0.5 font-bold text-[#C9184A]">
                              {acc.referral_code}
                            </span>
                            {acc.student_id && (
                              <span className="rounded-full bg-[#FFF6EA] px-2.5 py-0.5 font-semibold text-[#7D5A44]">
                                {acc.student_id}
                              </span>
                            )}
                          </div>
                          <p className="text-[#7D5A44]">
                            SĐT: <strong>{acc.phone || "—"}</strong> • Đã giới
                            thiệu: <strong>{acc.referral_count}</strong> bạn •{" "}
                            <span className="inline-flex items-center gap-1 text-[#2D6A4F]">
                              <Cookie className="h-3.5 w-3.5" />
                              Cookies: <strong>{acc.free_cookies_earned}</strong>
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              updateLoyaltyPoints(acc.id, acc.points - 1)
                            }
                            className="rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-2.5 py-1.5 font-bold text-[#4A3525] hover:bg-[#FFE5EC]"
                          >
                            -1
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={draftVal}
                            onChange={(e) =>
                              setPointsDrafts((prev) => ({
                                ...prev,
                                [acc.id]: Math.max(
                                  0,
                                  parseInt(e.target.value || "0", 10)
                                ),
                              }))
                            }
                            className="w-20 rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-2.5 py-1.5 text-center font-bold text-[#FF758F] focus:border-[#FF758F] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateLoyaltyPoints(acc.id, acc.points + 1)
                            }
                            className="rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-2.5 py-1.5 font-bold text-[#4A3525] hover:bg-[#E6F7EE]"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLoyaltyPoints(acc.id, acc.points + 5)
                            }
                            className="rounded-xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-2.5 py-1.5 font-bold text-[#4A3525] hover:bg-[#E6F7EE]"
                          >
                            +5
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLoyaltyPoints(acc.id, draftVal)
                            }
                            className="rounded-xl bg-[#4A3525] px-3.5 py-1.5 font-bold text-white hover:bg-[#FF758F]"
                          >
                            Lưu điểm
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Vouchers tab */}
            {tab === "vouchers" && (
              <div className="space-y-4">
                {/* Summary stats */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-[#7D5A44]">
                      Tổng voucher đã tung ra
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-[#4A3525]">
                      {vouchers.length}
                    </p>
                  </div>
                  <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-[#7D5A44]">
                      Cookies mềm (10 điểm)
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-[#FF758F]">
                      {
                        vouchers.filter((v) => v.reward_type === "cookies")
                          .length
                      }
                    </p>
                  </div>
                  <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-[#7D5A44]">
                      Voucher 15k (15 điểm)
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-[#9C4221]">
                      {
                        vouchers.filter((v) => v.reward_type === "voucher15k")
                          .length
                      }
                    </p>
                  </div>
                  <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-4 shadow-xs">
                    <p className="text-xs font-semibold text-[#7D5A44]">
                      Chưa dùng / Đã dùng
                    </p>
                    <p className="font-display mt-1 text-2xl font-extrabold text-[#2D6A4F]">
                      {vouchers.filter((v) => v.status === "active").length} /{" "}
                      <span className="text-[#7D5A44]">
                        {vouchers.filter((v) => v.status === "used").length}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="relative max-w-md">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7D5A44]/60" />
                  <input
                    type="text"
                    value={voucherSearch}
                    onChange={(e) => setVoucherSearch(e.target.value)}
                    placeholder="Tìm theo mã voucher, tên hoặc SĐT..."
                    className="w-full rounded-2xl border border-[#FFB5A7]/40 bg-white py-2.5 pr-4 pl-10 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
                  />
                </div>

                {vouchers
                  .filter((v) => {
                    const q = voucherSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      v.voucher_code.toLowerCase().includes(q) ||
                      v.student_name.toLowerCase().includes(q) ||
                      (v.phone || "").toLowerCase().includes(q)
                    );
                  })
                  .map((v) => (
                    <div
                      key={v.id}
                      className="flex flex-col justify-between gap-3 rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-extrabold text-[#4A3525]">
                            {v.voucher_code}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                              v.status === "active"
                                ? "border-[#74C69D]/50 bg-[#E6F7EE] text-[#2D6A4F]"
                                : "border-[#D1D5DB] bg-[#F3F4F6] text-[#4B5563]"
                            }`}
                          >
                            {v.status === "active" ? "Chưa dùng" : "Đã sử dụng"}
                          </span>
                          <span className="rounded-full bg-[#FFE5EC] px-2.5 py-0.5 font-semibold text-[#C9184A]">
                            {v.reward_label} ({v.points_cost}đ)
                          </span>
                        </div>
                        <p className="text-[#7D5A44]">
                          Khách hàng: <strong>{v.student_name}</strong> • SĐT:{" "}
                          <strong>{v.phone || "—"}</strong>
                          {v.min_order_amount > 0 &&
                            ` • Áp dụng đơn từ ${formatVND(v.min_order_amount)}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleVoucherStatus(v.id, v.status)}
                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                          v.status === "active"
                            ? "bg-[#4A3525] text-white hover:bg-[#FF758F]"
                            : "border border-[#FFB5A7]/50 bg-[#FFF6EA] text-[#7D5A44] hover:bg-[#FFE5EC]"
                        }`}
                      >
                        {v.status === "active"
                          ? "Đánh dấu đã dùng"
                          : "Khôi phục chưa dùng"}
                      </button>
                    </div>
                  ))}
              </div>
            )}

            {/* Reviews tab */}
            {tab === "reviews" && (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between gap-3 rounded-3xl border border-[#FFB5A7]/30 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-[#4A3525]">
                          {rev.customer_name}
                        </strong>
                        <span className="text-[#FFD166]">
                          {"★".repeat(rev.rating)}
                        </span>
                        <span className="rounded-full bg-[#FFF6EA] px-2.5 py-0.5 font-semibold text-[#9C4221]">
                          {rev.product_name}
                        </span>
                      </div>
                      <p className="text-[#4A3525]">{rev.comment}</p>
                      {rev.new_flavor_suggestion && (
                        <p className="font-semibold text-[#C9184A]">
                          Đề xuất món mới: {rev.new_flavor_suggestion}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleReviewApproval(rev.id, rev.is_approved)
                      }
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                        rev.is_approved
                          ? "bg-[#E6F7EE] text-[#2D6A4F]"
                          : "bg-[#F3F4F6] text-[#4B5563]"
                      }`}
                    >
                      {rev.is_approved ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Đang hiển thị
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Đang ẩn
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
