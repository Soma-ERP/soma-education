"use client";

import React, { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { useTranslations } from "next-intl";

const SPLASH_VISIBLE_MS = 2200;
const SPLASH_EXIT_MS = 500;

export const SplashScreen: React.FC = () => {
  const t = useTranslations("splash");
  const [phase, setPhase] = useState<"enter" | "exit" | "done">("enter");

  useEffect(() => {
    const exitTimer = setTimeout(() => setPhase("exit"), SPLASH_VISIBLE_MS);
    const doneTimer = setTimeout(
      () => setPhase("done"),
      SPLASH_VISIBLE_MS + SPLASH_EXIT_MS
    );
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-label={t("loading")}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#fcf9f8] transition-all duration-500 ${
        phase === "exit"
          ? "opacity-0 pointer-events-none scale-[1.02]"
          : "opacity-100"
      }`}
    >
      {/* Logo tile */}
      <div className="splash-logo-in relative">
        <div className="size-20 rounded-[22px] bg-gradient-to-br from-[#ff6b35] to-[#ab3500] flex items-center justify-center shadow-[0_16px_40px_-8px_rgba(171,53,0,0.45)] ring-1 ring-black/5 overflow-hidden">
          <GraduationCap className="size-10 text-white" strokeWidth={1.8} />
          <span className="splash-shine absolute inset-0" aria-hidden="true" />
        </div>
      </div>

      {/* Wordmark */}
      <div className="splash-fade-up mt-6 flex flex-col items-center [animation-delay:250ms]">
        <span className="text-[26px] font-black tracking-tight text-[#1b1c1c] leading-none">
          SOMA
        </span>
        <span className="mt-1 text-[12px] font-extrabold tracking-[0.35em] text-[#4b5d8f] uppercase">
          Éducation
        </span>
      </div>

      <p className="splash-fade-up mt-4 text-[13px] font-semibold text-[#8d7168] [animation-delay:450ms]">
        {t("tagline")}
      </p>

      {/* Progress bar */}
      <div className="splash-fade-up mt-8 h-1 w-44 rounded-full bg-[#f0eded] overflow-hidden [animation-delay:600ms]">
        <div className="splash-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-[#ff6b35] to-[#ab3500]" />
      </div>
    </div>
  );
};
