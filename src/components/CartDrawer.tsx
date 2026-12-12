"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Gift,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { CustomerOrderInfo, useCart } from "@/context/CartContext";
import { formatVND } from "@/data/products";
import { DELIVERY_SLOTS } from "@/lib/care-constants";

const MESSENGER_URL = "https://m.me/virgoulsabakery";
const FACEBOOK_URL = "https://www.facebook.com/virgoulsabakery";

function CartQuantityInput({
  value,
  onChange,
  itemName,
}: {
  value: number;
  onChange: (qty: number) => void;
  itemName: string;
}) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    setDraft(digits);
    if (digits !== "") {
      const parsed = Math.min(999, parseInt(digits, 10));
      if (parsed >= 1) {
        onChange(parsed);
      }
    }
  };

  const handleBlur = () => {
    const parsed = parseInt(draft, 10);
    if (!draft || Number.isNaN(parsed) || parsed < 1) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.min(999, parsed);
    setDraft(String(clamped));
    if (clamped !== value) {
      onChange(clamped);
    }
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      aria-label={`Số lượng ${itemName}`}
      value={draft}
      onChange={handleChange}
      onBlur={handleBlur}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur();
        }
      }}
      className="w-10 bg-transparent text-center text-xs font-bold text-[#4A3525] focus:outline-none"
    />
  );
}

export default function CartDrawer() {
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    formatOrderMessage,
  } = useCart();

  const [customer, setCustomer] = useState<CustomerOrderInfo>({
    name: "",
    phone: "",
    address: "",
    referralCode: "",
    note: "",
  });

  const [copied, setCopied] = useState(false);
  const [channelHint, setChannelHint] = useState<string | null>(null);
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [createdOrderCode, setCreatedOrderCode] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [voucherStatus, setVoucherStatus] = useState<{
    remaining: number;
    limit: number;
    isExhausted: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/voucher-status")
      .then((r) => r.json())
      .then((data) => {
        if (typeof data?.limit === "number") {
          setVoucherStatus({
            remaining: Number(data.remaining ?? data.limit),
            limit: data.limit,
            isExhausted: Boolean(data.isExhausted),
          });
        }
      })
      .catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  const orderText = useMemo(
    () => formatOrderMessage(customer),
    [formatOrderMessage, customer]
  );

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement("textarea");
      textarea.value = orderText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const saveOrderToPortal = async (): Promise<string | null> => {
    const name = customer.name?.trim() || "";
    const phone = customer.phone?.trim() || "";
    const address = customer.address?.trim() || "";
    if (!name || !phone || !address || items.length === 0) {
      return null;
    }

    setSavingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          delivery_address: address,
          delivery_slot: deliverySlot,
          referral_code: customer.referralCode?.trim() || "",
          note: customer.note?.trim() || "",
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
          })),
          subtotal,
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.order?.order_code) {
        const code = String(data.order.order_code);
        setCreatedOrderCode(code);
        try {
          const existing = JSON.parse(
            localStorage.getItem("virgo_ulsa_orders") || "[]"
          );
          localStorage.setItem(
            "virgo_ulsa_orders",
            JSON.stringify([data.order, ...existing].slice(0, 20))
          );
        } catch {
          // ignore localStorage errors
        }
        return code;
      }
      return null;
    } catch {
      return null;
    } finally {
      setSavingOrder(false);
    }
  };

  const handleSendChannel = async (channelName: string, url: string) => {
    const code = createdOrderCode || (await saveOrderToPortal());
    const finalMessage = code
      ? `Mã đơn: ${code}\nKhung giờ giao: ${deliverySlot}\n${orderText}`
      : orderText;

    try {
      await navigator.clipboard.writeText(finalMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      await handleCopyOrder();
    }

    setChannelHint(
      code
        ? `Đã lưu đơn ${code} & sao chép tin nhắn! Hãy dán vào ${channelName} nhé.`
        : `Đã sao chép đơn hàng! Bạn chỉ cần dán vào khung chat ${channelName} nhé.`
    );
    setTimeout(() => setChannelHint(null), 5000);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const updateField = (field: keyof CustomerOrderInfo, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ bánh Virgo ULSA"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#4A3525]/35 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFBF5] text-[#4A3525] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#FFB5A7]/30 bg-[#FFF6EA] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE5EC] text-[#FF758F]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#4A3525]">
                Giỏ bánh của bạn
              </h2>
              <p className="text-xs text-[#7D5A44]">
                {totalItems > 0
                  ? `${totalItems} món đang chờ đặt`
                  : "Chưa có bánh nào trong giỏ"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#7D5A44] transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
              >
                Xóa hết
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              aria-label="Đóng giỏ hàng"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#4A3525] shadow-xs transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FFE5EC] text-[#FF758F]">
                <ShoppingBag className="h-10 w-10" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#4A3525]">
                Giỏ bánh đang trống trơn nè!
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#7D5A44]">
                Chọn vài chiếc bánh ngọt thủ công hoặc bánh hạt dinh dưỡng để
                lên đơn nhanh qua Facebook / Messenger nhé.
              </p>
              <Link
                href="/#menu"
                onClick={closeCart}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#FF758F] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#ff5c7c]"
              >
                <Sparkles className="h-4 w-4" />
                Khám phá menu ngay
              </Link>
            </div>
          ) : (
            <>
              {/* Referral promo banner */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#FFD166]/60 bg-[#FFF8E1] p-3 text-xs text-[#4A3525]">
                <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#FF758F]" />
                <p>
                  <span className="font-bold">Ưu đãi ULSA:</span> Nhập mã người
                  giới thiệu ở dưới để được{" "}
                  <span className="font-bold text-[#FF758F]">
                    tặng ngay 1 bánh cookies mềm
                  </span>{" "}
                  (áp dụng cho 10 voucher đầu tiên).
                </p>
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-2xl border border-[#FFB5A7]/30 bg-white p-3 shadow-xs"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-18 w-18 shrink-0 rounded-xl bg-[#FFF6EA] object-cover p-1"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-sm font-bold text-[#4A3525] hover:text-[#FF758F]"
                          >
                            {item.name}
                          </Link>
                          {item.unit && (
                            <p className="mt-0.5 text-xs text-[#7D5A44]">
                              {item.unit} • {formatVND(item.price)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Xóa ${item.name}`}
                          className="rounded-lg p-1 text-[#7D5A44]/70 transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#FFB5A7]/40 bg-[#FFFBF5] p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label="Giảm số lượng"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#4A3525] transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <CartQuantityInput
                            value={item.quantity}
                            onChange={(qty) => updateQuantity(item.id, qty)}
                            itemName={item.name}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label="Tăng số lượng"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#4A3525] transition hover:bg-[#E6F7EE] hover:text-[#40916c]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-extrabold text-[#FF758F]">
                          {formatVND(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Info Form */}
              <div className="rounded-2xl border border-[#FFB5A7]/30 bg-[#FFF6EA]/70 p-4 space-y-3">
                <h3 className="font-display text-sm font-bold text-[#4A3525]">
                  Thông tin nhận bánh (tùy chọn nhanh)
                </h3>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                      Tên của bạn
                    </label>
                    <input
                      type="text"
                      value={customer.name ?? ""}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="VD: Minh Anh"
                      className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      value={customer.phone ?? ""}
                      onChange={(e) => updateField("phone", e.target.value)}
                      placeholder="VD: 09xx xxx xxx"
                      className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                    Địa chỉ / KTX / Lớp tại ULSA
                  </label>
                  <input
                    type="text"
                    value={customer.address ?? ""}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="VD: KTX Phòng 304 hoặc Sân trường ULSA 12h"
                    className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                    Khung giờ nhận bánh
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] focus:border-[#FF758F] focus:outline-none"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                      Mã người giới thiệu (nếu có)
                    </label>
                    <input
                      type="text"
                      value={customer.referralCode ?? ""}
                      onChange={(e) =>
                        updateField("referralCode", e.target.value)
                      }
                      placeholder={
                        voucherStatus?.isExhausted
                          ? "Đã hết 10/10 suất Cookies"
                          : "VD: ULSA-BANBE"
                      }
                      className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
                    />
                    {voucherStatus && (
                      <p
                        className={`mt-1 text-[10px] font-semibold ${
                          voucherStatus.isExhausted
                            ? "text-[#C9184A]"
                            : "text-[#2D6A4F]"
                        }`}
                      >
                        {voucherStatus.isExhausted
                          ? `Ưu đãi Cookies đã hết ${voucherStatus.limit}/${voucherStatus.limit} suất (đơn vẫn tích điểm bình thường).`
                          : `Còn ${voucherStatus.remaining}/${voucherStatus.limit} suất tặng Cookies miễn phí.`}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#7D5A44]">
                      Ghi chú
                    </label>
                    <input
                      type="text"
                      value={customer.note ?? ""}
                      onChange={(e) => updateField("note", e.target.value)}
                      placeholder="VD: Giao giờ ra chơi..."
                      className="w-full rounded-xl border border-[#FFB5A7]/40 bg-white px-3 py-2 text-xs text-[#4A3525] placeholder:text-[#7D5A44]/50 focus:border-[#FF758F] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Order Preview */}
              <div className="rounded-2xl border border-[#74C69D]/40 bg-[#E6F7EE]/50 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2d6a4f]">
                    Xem trước tin nhắn đặt bánh
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#4A3525] shadow-xs transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#40916c]" />
                        <span className="text-[#40916c]">Đã sao chép!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Sao chép đơn hàng</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl bg-white/90 p-3 font-sans text-xs leading-relaxed text-[#4A3525]">
                  {orderText}
                </pre>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="border-t border-[#FFB5A7]/30 bg-white px-5 py-4 space-y-3">
            {createdOrderCode && (
              <div className="flex items-center justify-between rounded-xl border border-[#74C69D]/50 bg-[#E6F7EE] px-3 py-2 text-xs text-[#2D6A4F]">
                <span>
                  Mã đơn của bạn: <strong>{createdOrderCode}</strong>
                </span>
                <Link
                  href={`/cham-soc-khach-hang?tab=orders&q=${createdOrderCode}`}
                  onClick={closeCart}
                  className="font-bold underline hover:text-[#4A3525]"
                >
                  Theo dõi đơn →
                </Link>
              </div>
            )}

            {channelHint && (
              <div className="rounded-xl bg-[#E6F7EE] px-3 py-2 text-center text-xs font-semibold text-[#2d6a4f]">
                {channelHint}
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#7D5A44]">
                Tạm tính ({totalItems} món)
              </span>
              <span className="font-display text-xl font-extrabold text-[#FF758F]">
                {formatVND(subtotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={savingOrder}
                onClick={() => handleSendChannel("Messenger", MESSENGER_URL)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF758F] to-[#FF8FA3] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {savingOrder ? "Đang lưu đơn..." : "Gửi qua Messenger"}
              </button>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#FFB5A7]/50 bg-[#FFF6EA] px-4 py-3 text-xs font-bold text-[#4A3525] shadow-xs transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
              >
                <MessageCircle className="h-4 w-4 text-[#FF758F]" />
                Fanpage Facebook
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
