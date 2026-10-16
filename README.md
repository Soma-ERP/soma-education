# SOMA Éducation — Frontend

> Portail académique et supervision du corps enseignant selon l'approche par compétences (APC) du MINESEC.

Interface **Espace Censeur / Préfet** de l'ERP scolaire SOMA. Même base de code pour :

- 🌐 **Web** — déployable comme application web (accès enseignants à distance)
- 🖥️ **Desktop** — empaquetable en `.exe` Windows via Tauri/Electron (voir [`docs/DESKTOP.md`](docs/DESKTOP.md))

## Organisation `Soma-ERP`

| Repo | Rôle |
|------|------|
| [`soma-education`](https://github.com/Soma-ERP/soma-education) (ce repo) | Frontend web & desktop — Censeur, enseignants, intendance |
| [`soma-parents-mobile`](https://github.com/Soma-ERP/soma-parents-mobile) | Application mobile des parents (suivi élève, paiements, notifications) |
| [`soma-backend`](https://github.com/Soma-ERP/soma-backend) | API REST + base de données (voir [`docs/API-ENDPOINTS.md`](docs/API-ENDPOINTS.md)) |

## Stack technique

- **Next.js 16** (App Router, Turbopack, Cache Components)
- **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** + **shadcn/ui** (New York, base neutral)
- **lucide-react** — icônes des nouveaux composants ; `material-symbols-outlined` en cours de retrait progressif
- **sonner** — notifications toast
- **next-intl** — internationalisation FR/EN (voir [`docs/I18N.md`](docs/I18N.md))
- **zustand** — état global persisté (locale, préférences)

## Démarrage

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de production
npx tsc --noEmit   # vérification des types
```

Copier `.env.example` → `.env.local` et renseigner `NEXT_PUBLIC_API_URL` quand le backend est disponible. En l'absence de backend, l'application fonctionne sur données mock (`src/data/mockData.ts`).

## Structure du projet

```
src/
├─ app/                    # Routes Next.js (layout, page, globals.css)
├─ components/
│  ├─ ui/                  # Composants shadcn/ui
│  ├─ layout/              # Sidebar, Header, LanguageSwitcher
│  └─ feedback/            # SplashScreen, toasts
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
├─ hooks/
├─ types/                  # Modèles de domaine partagés
└─ data/                   # Données mock (dev sans backend)
```

## Documentation

| Doc | Contenu |
|-----|---------|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Décisions d'architecture et conventions |
| [`docs/MODULES.md`](docs/MODULES.md) | Carte des 16 écrans et modales, état d'avancement |
| [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) | Palette, typographie, icônes, règles UI |
| [`docs/API-ENDPOINTS.md`](docs/API-ENDPOINTS.md) | **Contrat API + liste des tâches backend** à implémenter |
| [`docs/I18N.md`](docs/I18N.md) | Internationalisation : ajouter une langue, traduire une vue |
| [`docs/DESKTOP.md`](docs/DESKTOP.md) | Empaquetage `.exe` (Tauri/Electron) |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Phases produit : auth, backend, multi-tenant SaaS |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Règles de code, commits, checklist PR |

## Internationalisation

L'application est prête pour l'international : `fr` (défaut) et `en`. La locale est
persistée côté client et commutable depuis le sélecteur de langue dans le header.

## Licence

Propriétaire — © SOMA ERP.
