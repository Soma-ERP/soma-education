import fr from "./messages/fr.json";
import en from "./messages/en.json";

export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

export const LOCALE_LABELS: Record<Locale, string> = {
  fr: "Français",
  en: "English",
};

export const MESSAGES: Record<Locale, typeof fr> = { fr, en };
