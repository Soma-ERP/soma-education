# SOMA Éducation — Frontend

> Portail académique et supervision du corps enseignant selon l'approche par compétences (APC) du MINESEC.

**ERP scolaire SaaS** — interface **Espace Censeur / Préfet** (gestion
pédagogique, discipline, finances, santé). Une seule base de code produit :

- 🌐 **Web** — accès enseignants à distance (navigateur)
- 🖥️ **Desktop** — `.exe` Windows sur le poste du censeur, via Tauri/Electron
  (voir [`docs/DESKTOP.md`](docs/DESKTOP.md))

## Organisation `Soma-ERP`

| Repo | Rôle |
|------|------|
| [`soma-education`](https://github.com/Soma-ERP/soma-education) (ce repo) | Frontend web & desktop — Censeur, enseignants, intendance |
| [`soma-parents-mobile`](https://github.com/Soma-ERP/soma-parents-mobile) | Application mobile des parents (suivi élève, paiements, notifications) |
| [`soma-backend`](https://github.com/Soma-ERP/soma-backend) | API REST + base de données (voir [`docs/API-ENDPOINTS.md`](docs/API-ENDPOINTS.md)) |

## Fonctionnalités

- **Tableau de bord** — KPIs établissement, alertes pédagogiques
- **Corps enseignant** — fiches 360°, affectations & charges, suivi APC,
  émargement, dossier d'inspection MINESEC, exports
- **Vie scolaire** — appel de cours par classe affectée, absences, sanctions,
  billets d'entrée
- **Élèves** — répertoire, cartes d'élève, certificats de scolarité
- **Finances** — frais de scolarité & APEE, reçus, relances SMS impayés
- **Infirmerie** — dossiers médicaux, consultations, dispenses EPS
- **Pilotage** — validation évaluations, visas cahiers de texte, notes,
  moyennes & conseils, rapports & palmarès
- 16 écrans · carte complète : [`docs/MODULES.md`](docs/MODULES.md)

## Prérequis

- **Node.js ≥ 20** et npm
- Aucun backend requis pour démarrer — l'app tourne sur données mock

## Démarrage

```bash
git clone https://github.com/Soma-ERP/soma-education.git
cd soma-education
npm install
npm run dev          # → http://localhost:3000
```

Au lancement : splash screen animé → tableau de bord. La langue (FR/EN) se
change via l'icône globe du header.

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement (Turbopack, HMR) |
| `npm run build` | Build de production |
| `npm start` | Servir le build de production |
| `npm run lint` | ESLint (0 erreur attendue) |
| `npx tsc --noEmit` | Vérification TypeScript stricte |

## Configuration

Copier `.env.example` → `.env.local` et renseigner `NEXT_PUBLIC_API_URL`
quand `soma-backend` est disponible. Sans backend, tout fonctionne sur les
données mock de `src/data/mockData.ts`.

## Comprendre le code en 5 minutes

```
Requête → app/layout.tsx (fonts, tokens) → app/page.tsx (coquille statique)
        → app/client.tsx (dynamic ssr:false) → src/App.tsx (SPA complète)
```

- **Navigation** : par état `currentScreen` (`NavScreenId`), pas de routing URL
  — `Sidebar` → `App` → vue courante
- **État métier** : `useState` dans `App.tsx`, descendants par props —
  mutation via callbacks (`onAddTeacher`, `onValidateAppel`…)
- **Textes** : `useTranslations('nav'|'header'|…)` + `src/i18n/messages/*.json`
- **Réseau** : `api.get/post(ENDPOINTS.*)` dans `src/lib/api/` — jamais de
  `fetch` direct ; besoin backend → déclarer d'abord l'endpoint dans
  `endpoints.ts` + `docs/API-ENDPOINTS.md`

## Structure du projet

```
src/
├─ app/                    # Routes Next.js (layout, page, globals.css)
├─ components/
│  ├─ ui/                  # Composants shadcn/ui
│  ├─ layout/              # Sidebar, Header, LanguageSwitcher
│  └─ feedback/            # SplashScreen
├─ features/               # Modules métier
│  ├─ dashboard/           # Tableau de bord général
│  ├─ teachers/            # Corps enseignant, profils, audits, émargement
│  ├─ students/            # Élèves, cartes, certificats
│  ├─ attendance/          # Faire l'appel
│  ├─ discipline/          # Surveillance, sanctions, billets d'entrée
│  ├─ finance/             # Frais de scolarité, APEE, reçus
│  └─ shared/              # Vues secondaires mutualisées
├─ lib/
│  ├─ api/                 # Client HTTP typé + registre d'endpoints
│  └─ utils.ts             # cn(), helpers
├─ i18n/messages/          # fr.json, en.json
├─ stores/                 # Stores zustand (persistés)
├─ types/                  # Modèles de domaine partagés
└─ data/                   # Données mock (dev sans backend)
```

## Stack technique

- **Next.js 16** (App Router, Turbopack, Cache Components) · **React 19** · **TypeScript strict**
- **Tailwind CSS v4** + **shadcn/ui** (New York, neutral) — design system dans
  [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md)
- **lucide-react** · **sonner** (toasts) · **next-intl** (FR/EN) · **zustand**

## Documentation

| Doc | Contenu |
|-----|---------|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Décisions d'architecture et conventions |
| [`docs/MODULES.md`](docs/MODULES.md) | Carte des 16 écrans et modales, état d'avancement |
| [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) | Palette, typographie, icônes, règles UI |
| [`docs/API-ENDPOINTS.md`](docs/API-ENDPOINTS.md) | **Contrat API + liste des tâches backend** à implémenter |
| [`docs/SAAS-LIFECYCLE.md`](docs/SAAS-LIFECYCLE.md) | Cycle de vie SaaS : provisioning, invites, onboarding, offline-sync |
| [`docs/PRODUCT-FLOW.md`](docs/PRODUCT-FLOW.md) | Parcours complet établissement, modules, rôles et années académiques |
| [`docs/I18N.md`](docs/I18N.md) | Internationalisation : ajouter une langue, traduire une vue |
| [`docs/DESKTOP.md`](docs/DESKTOP.md) | Empaquetage `.exe` (Tauri/Electron) |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Phases produit : auth, backend, multi-tenant SaaS |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Règles de code, commits, checklist PR |

## Licence

Propriétaire — © SOMA ERP.
