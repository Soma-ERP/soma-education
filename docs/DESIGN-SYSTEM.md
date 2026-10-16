# Design System — SOMA Éducation

## Identité visuelle

Design inspiré **Material 3** adapté au contexte institutionnel MINESEC :
surfaces chaudes, accent orange primaire, hiérarchie par badges colorés.

### Palette (tokens CSS dans `globals.css`)

| Token | Valeur | Usage |
|---|---|---|
| `--surface` | `#fcf9f8` | Fond applicatif |
| `--surface-lowest` | `#ffffff` | Cartes, panneaux |
| `--surface-low` | `#f6f3f2` | Zones enfoncées, hover léger |
| `--surface-container` | `#f0eded` | Bordures douces, inputs |
| `--surface-high` | `#eae7e7` | Surfaces survolées |
| `--primary` | `#ab3500` | Actions fortes, avatar admin |
| `--primary-container` | `#ff6b35` | CTA, nav active, badges accent |
| `--secondary` | `#4b5d8f` | Informations institutionnelles |
| `--secondary-fixed` / `--on-secondary-fixed` | `#dae1ff` / `#011848` | Badges info |
| `--tertiary-fixed` / `--on-tertiary-fixed` | `#96f5ca` / `#002115` | Badges succès/santé |
| `--tertiary` | `#006c4c` | Actions enseignants (appel) |
| `--error` / `--error-container` | `#ba1a1a` / `#ffdad6` | Urgences, sanctions |

Le thème shadcn/ui (`--primary`, `--background`, … en oklch) cohabite dans
`:root` et sert aux composants `components/ui/*`. Les vues métier utilisent les
hex SOMA en classes arbitraires Tailwind.

### Typographie

- **Texte** : `Nunito Sans` (300–900, Google Fonts) — chargée dans `layout.tsx`
- Échelle : titres `text-[17px]`/`font-bold`, corps `text-[12.5px]`–`[14px]`,
  labels uppercase `text-[11px] font-extrabold tracking-wider`
- Numérotation/tabular données : `font-bold` sur les montants et matricules

### Icônes

| Source | Usage |
|---|---|
| `lucide-react` | **Nouveaux composants** — obligatoire (ex. `GraduationCap`, `Languages`) |
| `material-symbols-outlined` | Vues historiques — en cours de retrait progressif |

Correspondances courantes : `school`→`GraduationCap`, `groups`→`Users`,
`notifications`→`Bell`, `settings`→`Settings`, `search`→`Search`,
`check_circle`→`CircleCheck`, `close`→`X`, `person`→`User`.

### Composants

- **Primitives** : shadcn/ui dans `src/components/ui` (button, dialog, table,
  select, sonner…). Utiliser `cn()` de `@/lib/utils` pour composer les classes.
- **Feedback** : toasts `sonner` — `toast.success / toast.error` ; jamais
  d'`alert()` ni de toast maison.
- **Modales métier** : pattern actuel = overlay fixed + panneau centré —
  migration cible vers `Dialog` shadcn au fil des refactors.
- **États** : badges arrondis colorés (success=`#96f5ca`, info=`#dae1ff`,
  danger=`#ffdad6`) plutôt que texte seul.

### Layout

- Sidebar fixe `w-72`, header fixe `h-16`, contenu `max-w-7xl` centré
- Rayon standard : `rounded-lg`/`rounded-xl`/`rounded-2xl`
- Ombres : `shadow-[0_1px_8px_rgba(0,0,0,0.04)]` surfaces, `shadow-xl` overlays

### Accessibilité

- Cibles tactiles ≥ 36px, `title`/`aria-label` sur les boutons icône
- Contraste : texte `#1b1c1c` / secondaire `#594139` / désactivé `#8d7168`
