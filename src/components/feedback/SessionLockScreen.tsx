"use client";

import React, { useEffect, useState } from "react";
import { Delete, GraduationCap, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useSessionStore } from "@/stores/useSessionStore";

const PIN_LENGTH = 4;

/**
 * Écran de verrouillage rapide (poste partagé entre agents) :
 * s'affiche après inactivité — l'utilisateur déverrouille par PIN.
 * Sera remplacé par le mot de passe du compte à l'arrivée de l'auth backend.
 */
export const SessionLockScreen: React.FC = () => {
  const t = useTranslations("lock");
  const user = useSessionStore((s) => s.user);
  const unlock = useSessionStore((s) => s.unlock);
  const [digits, setDigits] = useState("");
  const [shaking, setShaking] = useState(false);

  const tryUnlock = (value: string) => {
    if (!unlock(value)) {
      setShaking(true);
      toast.error(t("wrongPin"));
      setDigits("");
      setTimeout(() => setShaking(false), 450);
    }
  };

  const press = (d: string) => {
    if (digits.length >= PIN_LENGTH) return;
    const next = digits + d;
    setDigits(next);
    if (next.length === PIN_LENGTH) tryUnlock(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") setDigits((d) => d.slice(0, -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

  const initials = user.name
    .replace(/^(M\.|Mme|Dr\.)\s*/, "")
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-[#fcf9f8]/97 backdrop-blur-md">
      <div className="flex flex-col items-center gap-5">
        <div className="size-14 rounded-2xl bg-gradient-to-br from-[#ff6b35] to-[#ab3500] flex items-center justify-center shadow-lg ring-1 ring-black/5">
          <GraduationCap className="size-7 text-white" strokeWidth={1.8} />
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="w-12 h-12 rounded-full bg-[#ab3500] text-white flex items-center justify-center font-bold text-[15px] ring-2 ring-[#ffdbd0]">
            {initials}
          </div>
          <h2 className="mt-2 text-[17px] font-bold text-[#1b1c1c]">{user.name}</h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f0eded] text-[#594139] text-[11px] font-bold uppercase tracking-wide">
            <Lock className="size-3" />
            {t("sessionLocked")}
          </span>
        </div>

        {/* PIN dots */}
        <div className={`flex items-center gap-3 ${shaking ? "animate-shake" : ""}`}>
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <span
              key={i}
              className={`size-3.5 rounded-full border-2 transition-all ${
                i < digits.length
                  ? "bg-[#ff6b35] border-[#ff6b35] scale-110"
                  : "bg-transparent border-[#d8cfcc]"
              }`}
            />
          ))}
        </div>

        <p className="text-[12px] text-[#8d7168] font-semibold -mt-2">
          {t("enterPin")}
        </p>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0"].map((d) =>
            d === "" ? (
              <span key="empty" className="size-14" />
            ) : (
              <button
                key={d}
                onClick={() => press(d)}
                className="size-14 rounded-2xl bg-white text-[18px] font-bold text-[#1b1c1c] shadow-[0_1px_3px_rgba(44,62,110,0.08)] hover:bg-[#f6f3f2] active:scale-95 transition-all"
              >
                {d}
              </button>
            )
          )}
          <button
            onClick={() => setDigits((d) => d.slice(0, -1))}
            className="size-14 rounded-2xl bg-transparent text-[#594139] flex items-center justify-center hover:bg-[#eae7e7] active:scale-95 transition-all"
            aria-label={t("erase")}
          >
            <Delete className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
