"use client";

import React, { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/data/products";
import { Product } from "@/types/product";

interface ProductDetailActionsProps {
  product: Product;
}

export function ProductDetailActions({ product }: ProductDetailActionsProps) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [draftQty, setDraftQty] = useState("1");
  const [justAdded, setJustAdded] = useState(false);

  const handleDecrement = () => {
    const next = Math.max(1, quantity - 1);
    setQuantity(next);
    setDraftQty(String(next));
  };

  const handleIncrement = () => {
    const next = Math.min(999, quantity + 1);
    setQuantity(next);
    setDraftQty(String(next));
  };

  const handleQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "");
    setDraftQty(digits);
    if (digits !== "") {
      const parsed = Math.min(999, parseInt(digits, 10));
      if (parsed >= 1) {
        setQuantity(parsed);
      }
    }
  };

  const handleQtyBlur = () => {
    const parsed = parseInt(draftQty, 10);
    if (!draftQty || Number.isNaN(parsed) || parsed < 1) {
      setQuantity(1);
      setDraftQty("1");
      return;
    }
    const clamped = Math.min(999, parsed);
    setQuantity(clamped);
    setDraftQty(String(clamped));
  };

  const handleAdd = () => {
    addToCart(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        unit: product.unit,
        image: product.image,
        badge: product.badge,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* Quantity Selector */}
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFB5A7]/50 bg-white px-2 py-1.5 shadow-xs">
          <button
            type="button"
            onClick={handleDecrement}
            aria-label="Giảm số lượng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF6EA] text-[#4A3525] transition hover:bg-[#FFE5EC] hover:text-[#FF758F]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            aria-label="Số lượng sản phẩm"
            value={draftQty}
            onChange={handleQtyChange}
            onBlur={handleQtyBlur}
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            className="w-12 bg-transparent text-center font-display text-base font-bold text-[#4A3525] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleIncrement}
            aria-label="Tăng số lượng"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF6EA] text-[#4A3525] transition hover:bg-[#E6F7EE] hover:text-[#40916c]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#FF758F] px-6 py-3.5 text-sm font-extrabold text-white shadow-md shadow-[#FF758F]/25 transition hover:bg-[#ff5c7c] active:scale-[0.99]"
        >
          {justAdded ? (
            <>
              <Check className="h-5 w-5" />
              <span>Đã thêm vào giỏ!</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-5 w-5" />
              <span>
                Thêm vào giỏ • {formatVND(product.price * quantity)}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export function RelatedAddButton({ product }: { product: Product }) {
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      onClick={() =>
        addToCart(
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            unit: product.unit,
            image: product.image,
            badge: product.badge,
          },
          1
        )
      }
      className="inline-flex items-center gap-1 rounded-full bg-[#FFE5EC] px-3 py-1.5 text-xs font-bold text-[#FF758F] transition hover:bg-[#FF758F] hover:text-white"
    >
      <Plus className="h-3.5 w-3.5" />
      <span>Thêm</span>
    </button>
  );
}
