"use client";

import React from "react";
import { Check, Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocaleStore } from "@/stores/useLocaleStore";
import { LOCALES, LOCALE_LABELS } from "@/i18n";

export const LanguageSwitcher: React.FC = () => {
  const t = useTranslations("header");
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center justify-center p-2 rounded-lg text-[#594139] hover:bg-[#eae7e7] transition-colors outline-none"
        title={t("language")}
        aria-label={t("language")}
      >
        <Languages className="size-[20px]" strokeWidth={1.9} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {LOCALES.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => setLocale(l)}
            className="flex items-center justify-between gap-3 text-[13px] font-semibold"
          >
            <span>{LOCALE_LABELS[l]}</span>
            {locale === l && <Check className="size-3.5 text-[#ff6b35]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
