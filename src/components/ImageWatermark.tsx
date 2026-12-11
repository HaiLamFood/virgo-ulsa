import React from "react";

interface ImageWatermarkProps {
  compact?: boolean;
}

export default function ImageWatermark({
  compact = false,
}: ImageWatermarkProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-[12%] bottom-[18%] z-10 flex select-none items-center gap-1.5 opacity-30"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.png"
        alt=""
        draggable={false}
        className={`${
          compact ? "h-4 w-4" : "h-5 w-5"
        } rounded-full object-contain drop-shadow-[0_1px_2px_rgba(255,255,255,0.85)]`}
      />
      <span
        className={`font-display font-extrabold tracking-wide text-[#4A3525] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] ${
          compact ? "text-[10px]" : "text-xs sm:text-sm"
        }`}
      >
        Virgo ULSA Bakery
      </span>
    </div>
  );
}
