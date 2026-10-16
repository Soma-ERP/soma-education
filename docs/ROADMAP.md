# Roadmap — SOMA Éducation (SaaS ERP)

## Vision

ERP scolaire SaaS multi-établissements conforme aux processus MINESEC (APC),
servant le bureau du censeur en desktop comme les enseignants en web, et les
parents via l'app mobile.

## Phase 0 — Fondations ✅

- [x] Migration Vite → Next.js 16 (SPA shell, `ssr:false`)
- [x] Architecture modulaire par features + alias `@/`
- [x] Design system documenté, thème shadcn/ui initialisé
- [x] Splash screen animé, toasts sonner, i18n FR/EN
- [x] Couche API typée + contrat backend documenté
- [x] Repos `Soma-ERP` créés (frontend / mobile / backend)

## Phase 1 — Socle produit

- [ ] **Authentification & rôles** : écran de login, `POST /auth/login`,
      route guard par rôle (CENSEUR / ENSEIGNANT / INTENDANT / INFIRMIERE),
      routage URL par module (`/enseignants`, `/eleves`…)
- [ ] **Branchement backend** : remplacer `mockData` par `lib/api` feature
      par feature (ordre : teachers → students → attendance → finance)
- [ ] **État serveur** : TanStack Query ou stores zustand par domaine ;
      sortir l'état métier de `App.tsx`
- [ ] **Refactor `SecondaryViews`** : un fichier par écran sous sa feature
- [ ] **Migration icônes** : material-symbols → lucide (composant `<Icon>`)
- [ ] **Modales → shadcn `Dialog`** + formulaires `react-hook-form` + `zod`
- [ ] **Traduction des vues métier** (namespaces par feature)

## Phase 2 — SaaS multi-établissements

> Cycle de vie complet : [`SAAS-LIFECYCLE.md`](SAAS-LIFECYCLE.md).

- [ ] **Tenancy** : `establishmentId` sur toutes les requêtes + sélecteur
      d'établissement dans le header (data isolation côté backend)
- [ ] **Provisioning** : console super-admin SOMA → création tenant +
      invite email (lien téléchargement + identifiants temporaires)
- [ ] **Onboarding établissement** : wizard post-1ère-connexion — logo,
      langue, année académique, classes/matières, création des utilisateurs
- [ ] **RBAC** : rôles par écran + sidebar filtrée par rôle
- [ ] **Offline-first** : SQLite locale, outbox idempotente, sync push/pull,
      badge de connexion, fenêtre hors-ligne par plan
- [ ] **Abonnements** : plans (quota élèves/enseignants, modules activés),
      écran facturation, paiement MoMo/OM/carte
- [ ] **Console super-admin SOMA** : gestion des tenants, métriques d'usage
- [ ] **Régions & locales** : fuseaux, formats de date/devise par pays,
      langues supplémentaires (`es`, langues locales)

## Phase 3 — Distribution

- [ ] **Web** : déploiement + domaine + accès enseignants à distance
- [ ] **Desktop `.exe`** : Tauri (export statique) — voir `DESKTOP.md` ;
      auto-update, mode hors-ligne avec file de synchronisation
- [ ] **Mobile parents** : `soma-parents-mobile` (auth OTP, push, paiements)
- [ ] **CI/CD** : GitHub Actions (typecheck, lint, build) + preview deployments

## Phase 4 — Fiabilité & conformité

- [ ] Tests : Vitest (unit) + Playwright (parcours critiques : appel,
      paiement, export)
- [ ] Observabilité : Sentry + analytics usage
- [ ] Sécurité : audit logs, verrouillage compte, politique mots de passe,
      conformité protection des données élèves
