# Contribuer

## Prérequis

- Node.js ≥ 20, npm
- `npm install` puis `npm run dev`

## Règles de code

- TypeScript strict — **pas de `any` non justifié**
- Imports via alias `@/` uniquement (jamais `../../`)
- Nouveau code métier → `src/features/<domaine>/` ; UI générique →
  `src/components/ui` (shadcn) ; layout → `src/components/layout`
- Icônes : `lucide-react` pour tout nouveau composant
- Feedback utilisateur : `toast.success/error` de `sonner`
- Textes : clés i18n (`useTranslations`) — pas de chaîne FR/EN en dur dans le
  nouveau code ; messages dans `src/i18n/messages/{fr,en}.json`
- Réseau : `api.*` de `@/lib/api/client` + chemins de `@/lib/api/endpoints` —
  jamais de `fetch` nu dans un composant

## Commits & branches

- Branches : `feat/<sujet>`, `fix/<sujet>`, `docs/<sujet>`
- Commits : [Conventional Commits](https://www.conventionalcommits.org)
  (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`)
- PR : décrire le *pourquoi*, checklist de test manuel, captures UI si
  changement visuel

## Vérifications avant PR

```bash
npx tsc --noEmit
npm run build
```

## Ajouter un écran

1. Créer la vue dans `src/features/<domaine>/<Name>View.tsx`
2. Ajouter l'id dans `NavScreenId` (`src/types/index.ts`)
3. Router dans `App.tsx` / `SecondaryViews` et ajouter l'entrée sidebar +
   les clés i18n (`nav.*` dans `fr.json`/`en.json`)
4. Documenter dans [`docs/MODULES.md`](docs/MODULES.md)
