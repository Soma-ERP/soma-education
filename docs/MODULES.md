# Carte des modules

Référence des écrans de l'application, leur fichier source et leur état.

| Écran (`NavScreenId`) | Fichier | Module | État |
|---|---|---|---|
| `tableau-de-bord` | `features/dashboard/GeneralDashboardView.tsx` | Dashboard | ✅ Complet |
| `corps-enseignant` | `features/teachers/CorpsEnseignantView.tsx` | Teachers | ✅ Complet |
| `affectations-et-charges` | `features/shared/SecondaryViews.tsx` | Teachers | ✅ Complet |
| `surveillance-discipline` | `features/discipline/SurveillanceDisciplineView.tsx` | Discipline | ✅ Complet |
| `gestion-eleves` | `features/students/GestionElevesView.tsx` | Students | ✅ Complet |
| `frais-scolarite-apee` | `features/finance/FraisScolariteApeeView.tsx` | Finance | ✅ Complet |
| `intendance-finances` | `features/shared/SecondaryViews.tsx` | Finance | ✅ Complet |
| `infirmerie-sante` | `features/shared/SecondaryViews.tsx` | Health | ✅ Complet |
| `classes-et-matieres` | `features/shared/SecondaryViews.tsx` | Academic | ✅ Complet |
| `emplois-du-temps` | `features/shared/SecondaryViews.tsx` | Academic | ✅ Complet |
| `validation-evaluations` | `features/shared/SecondaryViews.tsx` | Pedagogy | ✅ Complet |
| `visas-cahiers-de-texte` | `features/shared/SecondaryViews.tsx` | Pedagogy | ✅ Complet |
| `supervision-des-notes` | `features/shared/SecondaryViews.tsx` | Grades | ✅ Complet |
| `moyennes-et-conseils` | `features/shared/SecondaryViews.tsx` | Grades | ✅ Complet |
| `rapports-et-palmares` | `features/shared/SecondaryViews.tsx` | Reports | ✅ Complet |
| `parametres-pedagogiques` | `features/shared/SecondaryViews.tsx` | Settings | ✅ Complet |

## Modales & drawers

| Composant | Feature | Rôle |
|---|---|---|
| `TeacherProfileDrawer` | teachers | Fiche 360° d'un enseignant |
| `AddTeacherModal` | teachers | Enregistrement corps pédagogique |
| `AdjustAssignmentModal` | teachers | Classes affectées & charges |
| `AuditHoursModal` | teachers | Audit quotas horaires |
| `BatchSmsModal` | teachers | Relances SMS ministérielles |
| `ExportMenuModal` | teachers | Exports CSV/PDF du personnel |
| `InspectionDossierModal` | teachers | Dossier d'inspection MINESEC |
| `EmargementModal` | teachers | Fiches d'émargement |
| `FaireAppelModal` | attendance | Appel de cours (classes affectées) |
| `StudentCardModal` | students | Carte d'élève imprimable |
| `CertificatScolariteModal` | students | Certificat de scolarité |
| `BilletEntreeModal` | discipline | Billet d'entrée après absence |
| `PaymentReceiptModal` | finance | Reçu de versement |

> **Dette connue** : `features/shared/SecondaryViews.tsx` regroupe encore 13
> écrans (~2000 lignes). Refactor prévu : extraire chaque écran dans sa feature
> (`academic/`, `pedagogy/`, `grades/`, `reports/`, `settings/`, `health/`).

## État de données

- UI : ✅ production-ready (données mock locales)
- Persistance : ⏳ en attente du backend — contrat dans
  [`API-ENDPOINTS.md`](API-ENDPOINTS.md)
- Badges de navigation : calculés depuis l'état réel (`App.tsx → navBadges`)
