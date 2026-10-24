import React, { useMemo } from "react";
import { Student } from "@/types";
import { calculatePromotion, nextAcademicYear } from "@/lib/academic/promotion";

interface PromotionYearModalProps {
  isOpen: boolean;
  academicYear: string;
  students: Student[];
  onClose: () => void;
  onConfirm: () => void;
}

export const PromotionYearModal: React.FC<PromotionYearModalProps> = ({
  isOpen,
  academicYear,
  students,
  onClose,
  onConfirm,
}) => {
  const result = useMemo(() => calculatePromotion(students), [students]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-[#f0eded] bg-[#fcf9f8] p-5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#ff6b35]">
            Clôture de l&apos;année scolaire
          </p>
          <h2 className="mt-1 text-[18px] font-bold text-[#1b1c1c]">
            Préparer {nextAcademicYear(academicYear)}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#594139]">
            Les élèves sont déplacés vers leur classe supérieure. Les élèves de Terminale sont archivés comme diplômés.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 p-5">
          <Summary label="À promouvoir" value={result.promoted.length} tone="green" />
          <Summary label="À archiver" value={result.graduated.length} tone="blue" />
          <Summary label="À vérifier" value={result.unchanged.length} tone="orange" />
        </div>

        {result.unchanged.length > 0 && (
          <div className="mx-5 mb-5 rounded-lg border border-[#fed7aa] bg-[#fff7ed] p-3 text-[12px] text-[#9a3412]">
            {result.unchanged.length} élève(s) resteront inchangé(s), car leur classe n&apos;est pas configurée pour la promotion.
          </div>
        )}

        <div className="mt-auto flex justify-end gap-2 border-t border-[#f0eded] p-4">
          <button onClick={onClose} className="rounded-lg px-4 py-2.5 text-[12.5px] font-bold text-[#594139] hover:bg-[#f6f3f2]">
            Annuler
          </button>
          <button
            onClick={onConfirm}
            disabled={students.length === 0 || result.promoted.length + result.graduated.length === 0}
            className="rounded-lg bg-[#006c4c] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirmer le passage
          </button>
        </div>
      </div>
    </div>
  );
};

function Summary({ label, value, tone }: { label: string; value: number; tone: "green" | "blue" | "orange" }) {
  const styles = {
    green: "bg-[#d0f5e5] text-[#005138]",
    blue: "bg-[#dae1ff] text-[#011848]",
    orange: "bg-[#ffeadf] text-[#9a3412]",
  };

  return (
    <div className={`rounded-xl p-3 text-center ${styles[tone]}`}>
      <div className="text-[24px] font-black">{value}</div>
      <div className="text-[10.5px] font-bold uppercase">{label}</div>
    </div>
  );
}
