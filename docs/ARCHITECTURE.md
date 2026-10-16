# Architecture

## Principes

- **Hybrid codebase** : une seule base de code sert la version web (navigateur,
  accès distant enseignants) et la version desktop `.exe` (poste du censeur à
  l'école). L'app tourne entièrement côté client (`dynamic(ssr: false)`),
  rendue par une coque Next.js statique — donc exportable pour Tauri/Electron.
- **Organisation par features** : chaque module métier vit dans `src/features/<domaine>/`
  avec ses vues, modales et drawers. Le code partagé (types, client API, ui kit)
  vit hors des features.
- **Design system hybride** : les vues historiques utilisent Tailwind + tokens
  SOMA (couleurs `#ff6b35`, `#ab3500`, `#fcf9f8`…) ; les composants neufs et les
  primitives utilisent **shadcn/ui** (`src/components/ui`). Les nouvelles icônes
  sont **lucide-react** ; `material-symbols-outlined` est en retrait progressif.
- **État** : état local React dans les features ; état global persistant dans
  `src/stores/` (zustand + persist `localStorage`, ex. `useLocaleStore`).
- **Feedback utilisateur** : notifications toast via **sonner**
  (`toast.success(...)`), monté dans `App.tsx`. Splash screen animé au lancement
  (`src/components/feedback/SplashScreen.tsx`).
- **i18n** : `next-intl`, messages dans `src/i18n/messages/*.json`, locale
  gérée par `useLocaleStore`. Voir [`I18N.md`](I18N.md).
- **Accès réseau** : jamais de `fetch` direct dans les composants — passer par
  `src/lib/api/client.ts` (`api.get/post/...`) et les chemins de
  `src/lib/api/endpoints.ts`. Base URL : `NEXT_PUBLIC_API_URL`.

## Flux de rendu

```
app/layout.tsx        (métadonnées, fonts Google, globals.css)
app/page.tsx          (server component)
app/client.tsx        ('use client', dynamic(ssr:false))
src/App.tsx           (ErrorBoundary → IntlProvider → SplashScreen + Toaster
                       + Sidebar/Header + écran courant + modales globales)
```

La navigation entre écrans est pilotée par l'état `currentScreen`
(`NavScreenId`, voir `src/types/index.ts`) — pas de routage URL interne pour
l'instant ; une migration vers des routes App Router dédiées par module est
prévue quand l'authentification arrivera.

## Convention d'imports

Toujours utiliser l'alias `@/` (ex. `@/features/teachers/...`,
`@/components/ui/button`), jamais de chemins relatifs `../../`.
