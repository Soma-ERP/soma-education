import { Student } from "@/types";

export interface PromotionResult {
  promoted: Student[];
  graduated: Student[];
  unchanged: Student[];
}

const PROMOTION_RULES: Record<string, string | null> = {
  "2nde C1": "1ère C",
  "2nde A4": "1ère A4",
  "1ère C": "Terminale C",
  "1ère D1": "Terminale D",
  "1ère TI": "Terminale TI",
  "1ère A4": "Terminale A4",
  "Terminale C": null,
  "Terminale D": null,
  "Terminale TI": null,
  "Terminale F4": null,
  "Terminale A4": null,
};

export function nextClassName(className: string): string | null | undefined {
  if (Object.prototype.hasOwnProperty.call(PROMOTION_RULES, className)) {
    return PROMOTION_RULES[className];
  }

  const match = className.match(/^(2nde|2nd|1ère|1ere|Terminale|Tle)\s+(.+)$/i);
  if (!match) return undefined;

  const [, level, stream] = match;
  if (/^2nde|^2nd$/i.test(level)) return `1ère ${stream}`;
  if (/^1ère|^1ere$/i.test(level)) return `Terminale ${stream}`;
  return null;
}

export function calculatePromotion(students: Student[]): PromotionResult {
  return students.reduce<PromotionResult>(
    (result, student) => {
      const nextClass = nextClassName(student.className);

      if (nextClass === null) {
        result.graduated.push(student);
      } else if (nextClass) {
        result.promoted.push({ ...student, className: nextClass, status: "Ancien" });
      } else {
        result.unchanged.push(student);
      }

      return result;
    },
    { promoted: [], graduated: [], unchanged: [] }
  );
}

export function nextAcademicYear(academicYear: string): string {
  const match = academicYear.match(/^(\d{4})-(\d{4})$/);
  if (!match) return academicYear;
  return `${Number(match[1]) + 1}-${Number(match[2]) + 1}`;
}
