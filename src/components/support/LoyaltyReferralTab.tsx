"use client";

import React, { useState } from "react";
import {
  Award,
  Check,
  Cookie,
  Copy,
  Gift,
  Phone,
  Search,
  Sparkles,
  UserPlus,
} from "lucide-react";
import type { LoyaltyAccount } from "@/types/support";

export default function LoyaltyReferralTab() {
  const [query, setQuery] = useState("");
  const [account, setAccount] = useState<LoyaltyAccount | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [redeemResult, setRedeemResult] = useState<{
    code: string;
    label: string;
    note: string;
  } | null>(null);

  // Register form
  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [studentId, setStudentId] = useState("");
  const [registering, setRegistering] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lookupAccount = async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setNotFound(false);
    setLookupError(null);
    setRedeemResult(null);

    try {
      const res = await fetch(
        `/api/loyalty?q=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data?.error || "Không thể tra cứu tài khoản thành viên.");
        return;
      }
      if (data?.account) {
        setAccount(data.account);
        return;
      }

      // Check localStorage fallback
      try {
        const localAccs: LoyaltyAccount[] = JSON.parse(
          localStorage.getItem("virgo_ulsa_loyalty") || "[]"
        );
        const clean = trimmed.replace(/\s+/g, "").toLowerCase();
        const found = localAccs.find(
          (a) =>
            a.phone?.toLowerCase() === clean ||
            a.email?.toLowerCase() === clean ||
            a.referral_code.toLowerCase() === clean ||
            a.student_id?.toLowerCase() === clean
        );
        if (found) {
          setAccount(found);
          return;
        }
      } catch {
        // ignore
      }

      setAccount(null);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegistering(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/loyalty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          student_name: studentName,
          phone,
          student_id: studentId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Không thể đăng ký thẻ thành viên.");
        return;
      }
      const created: LoyaltyAccount = data.account;
      setAccount(created);
      setNotFound(false);
      try {
        const existing = JSON.parse(
          localStorage.getItem("virgo_ulsa_loyalty") || "[]"
        );
        localStorage.setItem(
          "virgo_ulsa_loyalty",
          JSON.stringify([created, ...existing].slice(0, 10))
        );
      } catch {
        // ignore
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleRedeem = async (rewardType: "cookies" | "voucher15k") => {
    const cost = rewardType === "voucher15k" ? 15 : 10;
    if (!account || account.points < cost) return;
    const res = await fetch("/api/loyalty", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "redeem",
        id: account.id,
        rewardType,
        cost,
      }),
    });
    const data = await res.json();
    if (res.ok && data?.voucherCode) {
      setRedeemResult({
        code: data.voucherCode,
        label:
          rewardType === "voucher15k"
            ? "Voucher giảm 15.000đ"
            : "1 Bánh Cookies mềm",
        note:
          rewardType === "voucher15k"
            ? "Áp dụng cho đơn từ 70.000đ. Nhập mã vào ô ghi chú khi đặt bánh."
            : "Nhập mã vào ô ghi chú khi đặt bánh để nhận Cookies miễn phí.",
      });
      setAccount((prev) =>
        prev ? { ...prev, points: Math.max(0, prev.points - cost) } : null
      );
    }
  };

  const handleCopyReferral = async () => {
    if (!account) return;
    await navigator.clipboard.writeText(account.referral_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Left: Lookup & Student Card */}
      <div className="space-y-5">
        <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#4A3525]">
              Thẻ thành viên &amp; Điểm thưởng ULSA
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE5EC] px-3 py-1 text-xs font-bold text-[#C9184A]">
              <Phone className="h-3.5 w-3.5" />
              Tra cứu bằng SĐT
            </span>
          </div>

          <p className="mt-1 text-xs text-[#7D5A44]">
            Tích <strong>1 điểm cho mỗi 10.000đ</strong> mua bánh. Nhập SĐT,
            Mã SV ULSA hoặc Mã giới thiệu để kiểm tra điểm.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupAccount(query);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SĐT (VD: 0987654321) hoặc VIRGO-MINHANH..."
              className="flex-1 rounded-2xl border border-[#FFB5A7]/50 bg-[#FFFBF5] px-4 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FF758F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#ff5c7c]"
            >
              <Search className="h-3.5 w-3.5" />
              Kiểm tra
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setQuery("0987654321");
              lookupAccount("0987654321");
            }}
            className="mt-2 text-[11px] font-semibold text-[#FF758F] hover:underline"
          >
            Xem thử tài khoản mẫu: 0987654321
          </button>
        </div>

        {/* Account Card */}
        {account && (
          <div className="rounded-3xl border-2 border-[#FF758F]/30 bg-gradient-to-br from-[#FFE5EC] via-[#FFF6EA] to-[#FFF8E1] p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#C9184A]">
                  <Award className="h-3.5 w-3.5" />
                  Thành viên Virgo ULSA
                </span>
                <h3 className="font-display mt-2 text-2xl font-extrabold text-[#4A3525]">
                  {account.student_name}
                </h3>
                <p className="text-xs text-[#7D5A44]">
                  {account.student_id || account.phone || account.email}
                </p>
              </div>
              <div className="rounded-2xl bg-white px-4 py-2.5 text-center shadow-xs">
                <p className="text-[11px] font-semibold text-[#7D5A44]">
                  Điểm tích lũy
                </p>
                <p className="font-display text-2xl font-extrabold text-[#FF758F]">
                  {account.points}
                </p>
              </div>
            </div>

            {/* Referral box */}
            <div className="mt-5 rounded-2xl bg-white/90 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#7D5A44]">
                    Mã giới thiệu bạn bè của bạn
                  </p>
                  <p className="font-display text-lg font-extrabold text-[#4A3525]">
                    {account.referral_code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE5EC] px-3.5 py-1.5 text-xs font-bold text-[#C9184A] hover:bg-[#FF758F] hover:text-white"
                >
                  {copiedCode ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Đã chép
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Chép mã
                    </>
                  )}
                </button>
              </div>
              <div className="mt-3 flex items-center gap-4 border-t border-[#FFB5A7]/20 pt-2.5 text-xs text-[#7D5A44]">
                <span>
                  Đã giới thiệu: <strong>{account.referral_count}</strong> bạn
                </span>
                <span className="inline-flex items-center gap-1 text-[#2D6A4F]">
                  <Cookie className="h-3.5 w-3.5" />
                  Cookies đã nhận:{" "}
                  <strong>{account.free_cookies_earned}</strong>
                </span>
              </div>
            </div>

            {/* Redeem 2 tiers */}
            <div className="mt-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 px-3.5 py-2.5">
                <div className="text-xs">
                  <p className="font-bold text-[#4A3525]">
                    🍪 10 điểm → Đổi 1 Cookies mềm
                  </p>
                  <p className="text-[11px] text-[#7D5A44]">
                    Đổi nhanh, thưởng thức ngay vị bơ socola
                  </p>
                </div>
                <button
                  type="button"
                  disabled={account.points < 10}
                  onClick={() => handleRedeem("cookies")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF758F] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#ff5c7c] disabled:opacity-40"
                >
                  <Cookie className="h-3.5 w-3.5" />
                  Đổi 10 điểm
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 px-3.5 py-2.5">
                <div className="text-xs">
                  <p className="font-bold text-[#4A3525]">
                    🎟️ 15 điểm → Đổi Voucher 15.000đ
                  </p>
                  <p className="text-[11px] text-[#7D5A44]">
                    Áp dụng cho đơn từ 70.000đ trở lên
                  </p>
                </div>
                <button
                  type="button"
                  disabled={account.points < 15}
                  onClick={() => handleRedeem("voucher15k")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4A3525] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#FF758F] disabled:opacity-40"
                >
                  <Gift className="h-3.5 w-3.5" />
                  Đổi 15 điểm
                </button>
              </div>
            </div>

            {redeemResult && (
              <div className="mt-3 rounded-2xl bg-[#E6F7EE] p-3 text-xs font-semibold text-[#2D6A4F]">
                Đổi thành công <strong>{redeemResult.label}</strong>! Mã của bạn:{" "}
                <strong className="underline">{redeemResult.code}</strong>.{" "}
                {redeemResult.note}
              </div>
            )}
          </div>
        )}

        {lookupError && (
          <div className="rounded-2xl border border-[#FF758F]/40 bg-[#FFE5EC] px-4 py-3 text-xs font-semibold text-[#C9184A]">
            Lỗi kết nối dữ liệu: {lookupError}
          </div>
        )}

        {notFound && !lookupError && (
          <div className="rounded-3xl border border-dashed border-[#FFB5A7]/60 bg-[#FFF6EA] p-5 text-xs text-[#7D5A44]">
            Chưa tìm thấy tài khoản thành viên với thông tin trên. Bạn có thể
            đăng ký nhanh ngay ở form bên cạnh để nhận{" "}
            <strong>+5 điểm chào mừng</strong> và mã giới thiệu riêng nhé!
          </div>
        )}
      </div>

      {/* Right: Quick Register */}
      <div className="rounded-3xl border border-[#FFB5A7]/30 bg-white p-6 shadow-xs">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE5EC] px-3 py-1 text-xs font-bold text-[#C9184A]">
          <Sparkles className="h-3.5 w-3.5" />
          Tặng ngay +5 điểm khi tạo thẻ
        </div>
        <h3 className="font-display mt-3 text-xl font-bold text-[#4A3525]">
          Đăng ký thẻ thành viên Virgo ULSA
        </h3>
        <p className="mt-1 text-xs text-[#7D5A44]">
          Tạo mã giới thiệu riêng để rủ bạn cùng lớp / cùng phòng KTX nhận
          cookies mềm miễn phí.
        </p>

        {errorMsg && (
          <div className="mt-3 rounded-xl bg-[#FFE5EC] px-3 py-2 text-xs font-semibold text-[#C9184A]">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Họ và tên *
            </label>
            <input
              type="text"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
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
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="VD: 09xx xxx xxx"
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
              Mã sinh viên / Lớp ULSA (không bắt buộc)
            </label>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="VD: K19-QTNL hoặc 2111..."
              className="w-full rounded-xl border border-[#FFB5A7]/40 bg-[#FFFBF5] px-3.5 py-2.5 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={registering}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF758F] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#ff5c7c] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {registering ? "Đang tạo thẻ..." : "Tạo thẻ & Nhận mã giới thiệu"}
          </button>
        </form>
      </div>
    </div>
  );
}
