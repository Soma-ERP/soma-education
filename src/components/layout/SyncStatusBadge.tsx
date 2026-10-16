"use client";

import React from "react";
import { CloudOff, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useOutboxStore } from "@/stores/useOutboxStore";

/**
 * Badge de connectivité du header :
 * 🟢 en ligne · 🟠 hors-ligne (avec nb de modifications en attente de sync)
 */
export const SyncStatusBadge: React.FC = () => {
  const t = useTranslations("header");
  const online = useOnlineStatus();
  const pending = useOutboxStore((s) => s.pending.length);

  if (!online) {
    return (
      <span
        className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ffe0b8] text-[#7a3c00] text-[11px] font-bold"
        title={t("syncReminder")}
      >
        <CloudOff className="size-3" />
        {pending > 0 ? t("offlinePending", { count: pending }) : t("offline")}
      </span>
    );
  }

  return (
    <span
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#96f5ca] text-[#002115] text-[11px] font-bold"
      title={pending > 0 ? t("syncReminder") : undefined}
    >
      {pending > 0 ? (
        <RefreshCw className="size-3 animate-spin" style={{ animationDuration: "2.5s" }} />
      ) : (
        <span className="w-2 h-2 rounded-full bg-[#006c4c] animate-pulse" />
      )}
      {pending > 0 ? t("onlinePending", { count: pending }) : t("syncOnline")}
    </span>
  );
};
