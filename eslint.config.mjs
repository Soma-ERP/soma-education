import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // French UI copy uses apostrophes extensively; escaping them all hurts readability
      "react/no-unescaped-entities": "off",
      // Pages Router rule: fonts in App Router belong in the root layout <head>
      "@next/next/no-page-custom-font": "off",
      // Prop→state sync patterns to refactor progressively (form resets, popover positioning)
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
