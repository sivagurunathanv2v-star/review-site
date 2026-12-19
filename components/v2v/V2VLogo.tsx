import React from "react";

interface V2VLogoProps {
  light?: boolean;
  compact?: boolean;
}

export function V2VLogo({ light = false, compact = false }: V2VLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl overflow-hidden shrink-0 ${
          light ? "bg-white p-0.5 shadow-sm" : "bg-white"
        }`}
      >
        <img
          src="/assets/v2v-logo.png"
          alt="V2V Tech Logo"
          className="h-full w-full object-contain"
        />
      </div>

      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-lg font-extrabold tracking-tight ${
              light ? "text-white" : "text-v2v-text"
            }`}
          >
            V2V Tech
          </span>
          <span
            className={`block text-[11px] font-semibold tracking-wide ${
              light ? "text-purple-200" : "text-v2v-primary"
            }`}
          >
            Vision To Value Technologies
          </span>
        </div>
      )}
    </div>
  );
}
