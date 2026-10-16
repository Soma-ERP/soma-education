import { NavScreenId, UserRole } from "@/types";

/**
 * Matrice des permissions par écran.
 * `'all'` = accès à toute la navigation. Le même filtrage doit être appliqué
 * côté serveur — ici il pilote la sidebar et les vues (hors-ligne compris).
 */
export const SCREENS_FOR_ROLE: Record<UserRole, NavScreenId[] | "all"> = {
  SUPER_ADMIN_SOMA: "all",
  ADMIN_ETABLISSEMENT: "all",
  PROVISEUR: "all",
  CENSEUR: [
    "tableau-de-bord",
    "corps-enseignant",
    "affectations-et-charges",
    "surveillance-discipline",
    "gestion-eleves",
    "frais-scolarite-apee",
    "infirmerie-sante",
    "classes-et-matieres",
    "emplois-du-temps",
    "validation-evaluations",
    "visas-cahiers-de-texte",
    "supervision-des-notes",
    "moyennes-et-conseils",
    "rapports-et-palmares",
  ],
  PREFET: [
    "tableau-de-bord",
    "surveillance-discipline",
    "gestion-eleves",
    "infirmerie-sante",
    "emplois-du-temps",
    "rapports-et-palmares",
  ],
  SECRETAIRE: [
    "gestion-eleves",
    "frais-scolarite-apee",
    "infirmerie-sante",
    "classes-et-matieres",
    "emplois-du-temps",
  ],
  INTENDANT: [
    "tableau-de-bord",
    "frais-scolarite-apee",
    "intendance-finances",
  ],
  CAISSIER: ["frais-scolarite-apee"],
  INFIRMIERE: ["infirmerie-sante", "gestion-eleves"],
  ENSEIGNANT: ["emplois-du-temps"],
  PARENT: [],
};

/** Rôles autorisés à faire l'appel de cours (classes affectées côté backend). */
export const ROLL_CALL_ROLES: UserRole[] = [
  "ADMIN_ETABLISSEMENT",
  "CENSEUR",
  "PREFET",
  "ENSEIGNANT",
];

export function canSeeScreen(
  role: UserRole,
  screen: NavScreenId
): boolean {
  const allowed = SCREENS_FOR_ROLE[role];
  return allowed === "all" || allowed.includes(screen);
}

export function canRollCall(role: UserRole): boolean {
  return ROLL_CALL_ROLES.includes(role);
}
