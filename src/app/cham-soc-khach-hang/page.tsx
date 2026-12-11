"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  HeadphonesIcon,
  HelpCircle,
  MessageCircle,
  PackageSearch,
  ShieldAlert,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OrderLookupTab from "@/components/support/OrderLookupTab";
import SupportTicketTab from "@/components/support/SupportTicketTab";
import LoyaltyReferralTab from "@/components/support/LoyaltyReferralTab";
import FaqReviewsTab from "@/components/support/FaqReviewsTab";

type TabId = "orders" | "tickets" | "loyalty" | "faq";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "orders", label: "Tra cứu đơn hàng", icon: PackageSearch },
  { id: "tickets", label: "Khiếu nại & Đổi trả", icon: ShieldAlert },
  { id: "loyalty", label: "Điểm & Mã giới thiệu", icon: Award },
  { id: "faq", label: "FAQ & Đánh giá", icon: HelpCircle },
];

function CustomerCareContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabId>("orders");
  const [orderQuery, setOrderQuery] = useState("");
  const [ticketPrefillOrder, setTicketPrefillOrder] = useState("");
  const [ticketPrefillPhone, setTicketPrefillPhone] = useState("");

  useEffect(() => {
    const tabParam = searchParams.get("tab") as TabId | null;
    const qParam = searchParams.get("q") || "";
    if (tabParam && TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
    if (qParam) {
      setOrderQuery(qParam);
    }
  }, [searchParams]);

  const handleRequestSupport = (orderCode: string, phone: string) => {
    setTicketPrefillOrder(orderCode);
    setTicketPrefillPhone(phone);
    setActiveTab("tickets");
  };

  return (
    <main className="flex-1">
      {/* Hero Banner */}
      <section className="border-b border-[#FFB5A7]/30 bg-gradient-to-br from-[#FFE5EC] via-[#FFFBF5] to-[#FFF6EA] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#FF758F] shadow-xs">
                <HeadphonesIcon className="h-3.5 w-3.5" />
                TRUNG TÂM CHĂM SÓC KHÁCH HÀNG VIRGO ULSA
              </span>
              <h1 className="font-display text-3xl font-extrabold text-[#4A3525] sm:text-4xl">
                Tụi mình luôn ở đây lắng nghe &amp; hỗ trợ bạn 🧁
              </h1>
              <p className="text-sm leading-relaxed text-[#7D5A44] sm:text-base">
                Tra cứu tiến độ giao bánh quanh ULSA, gửi yêu cầu đổi trả bảo
                hành bánh tươi, kiểm tra điểm thành viên &amp; mã giới thiệu nhận
                cookies miễn phí.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href="https://m.me/virgoulsabakery"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF758F] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#ff5c7c]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat Messenger ngay
              </a>
              <a
                href="https://www.facebook.com/virgoulsabakery"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFB5A7]/60 bg-white px-5 py-2.5 text-xs font-bold text-[#4A3525] transition hover:bg-[#FFE5EC]"
              >
                Fanpage Virgo ULSA
              </a>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-[#4A3525] text-white shadow-sm"
                      : "border border-[#FFB5A7]/40 bg-white text-[#7D5A44] hover:bg-[#FFE5EC] hover:text-[#4A3525]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Tab Body */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {activeTab === "orders" && (
          <OrderLookupTab
            initialQuery={orderQuery}
            onRequestSupport={handleRequestSupport}
          />
        )}
        {activeTab === "tickets" && (
          <SupportTicketTab
            prefillOrderCode={ticketPrefillOrder}
            prefillPhone={ticketPrefillPhone}
          />
        )}
        {activeTab === "loyalty" && <LoyaltyReferralTab />}
        {activeTab === "faq" && <FaqReviewsTab />}
      </section>
    </main>
  );
}

export default function CustomerCarePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFBF5] text-[#4A3525]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center py-20 text-sm text-[#7D5A44]">
            Đang tải cổng chăm sóc khách hàng...
          </div>
        }
      >
        <CustomerCareContent />
      </Suspense>
      <Footer />
    </div>
  );
}
