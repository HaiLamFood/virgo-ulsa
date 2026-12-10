import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/home/HeroSection";
import VoucherBanner from "@/components/home/VoucherBanner";
import ProductCatalog from "@/components/home/ProductCatalog";
import ComboSection from "@/components/home/ComboSection";
import BrandStory from "@/components/home/BrandStory";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import OrderGuide from "@/components/home/OrderGuide";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFBF5] text-[#4A3525]">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <VoucherBanner />
        <ProductCatalog />
        <ComboSection />
        <BrandStory />
        <TestimonialsSection />
        <OrderGuide />
      </main>
      <Footer />
    </div>
  );
}
