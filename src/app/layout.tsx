import type { Metadata } from "next";
import { Be_Vietnam_Pro, Nunito, Quicksand } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import SupportChatWidget from "@/components/support/SupportChatWidget";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Virgo ULSA — Bánh Ngọt Thủ Công & Bánh Hạt Dinh Dưỡng",
  description:
    "Tiệm bánh pastel dành cho sinh viên ULSA: Bánh ngọt thủ công làm mới mỗi ngày, bánh hạt dinh dưỡng eat-clean, giá sinh viên và ưu đãi giới thiệu bạn bè.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${nunito.variable} ${quicksand.variable}`}
    >
      <body className="min-h-screen bg-[#FFFBF5] text-[#4A3525] antialiased selection:bg-[#FFE5EC] selection:text-[#4A3525]">
        <CartProvider>
          {children}
          <CartDrawer />
          <SupportChatWidget />
        </CartProvider>
      </body>
    </html>
  );
}
