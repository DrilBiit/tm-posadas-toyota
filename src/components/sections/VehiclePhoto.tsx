"use client";

import { useState } from "react";
import Image from "next/image";

interface VehiclePhotoProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  fallbackSublabel?: string;
  fit?: "contain" | "cover";
  variant?: "light" | "dark" | "bento";
  sizes?: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Next.js <Image /> wrapper with graceful studio-grade fallback when local .webp
 * assets have not been copied into public/images/... yet. Never renders a broken icon.
 */
export function VehiclePhoto({
  src,
  alt,
  fallbackLabel,
  fallbackSublabel,
  fit = "contain",
  variant = "light",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  className = "",
  imgClassName = "",
}: VehiclePhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (variant === "bento") {
      return (
        <div
          aria-hidden="true"
          className={`h-full w-full bg-[radial-gradient(circle_at_75%_25%,rgba(235,10,30,0.22)_0%,rgba(26,29,36,0.75)_48%,#0B0C0E_100%)] ${className}`}
        />
      );
    }

    if (variant === "dark") {
      return (
        <div
          aria-hidden="true"
          className={`flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_35%,#222631_0%,#14171F_65%,#0E1015_100%)] px-3 text-center ${className}`}
        >
          <span className="font-[family-name:var(--font-display)] text-[11px] font-bold tracking-[0.14em] text-[#F5F6F8]/70 uppercase">
            {fallbackLabel}
          </span>
          {fallbackSublabel && (
            <span className="mt-0.5 text-[9px] font-medium tracking-[0.18em] text-[#F5F6F8]/35 uppercase">
              {fallbackSublabel}
            </span>
          )}
        </div>
      );
    }

    // Light studio fallback (#EAECEF subtle gradient + clean model typography)
    return (
      <div
        aria-hidden="true"
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F4F5F7] via-[#EAECEF] to-[#DFE3EA] px-6 text-center ${className}`}
      >
        <span className="h-[2px] w-8 rounded-full bg-[#EB0A1E]/75" />
        <span className="mt-3 font-[family-name:var(--font-display)] text-base font-bold tracking-[0.08em] text-[#0B0C0E]/70 uppercase">
          {fallbackLabel}
        </span>
        {fallbackSublabel && (
          <span className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-[#0B0C0E]/38 uppercase">
            {fallbackSublabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized
        onError={() => setFailed(true)}
        className={`${fit === "contain" ? "object-contain" : "object-cover"} ${imgClassName}`}
      />
    </div>
  );
}
