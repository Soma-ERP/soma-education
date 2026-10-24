/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { toast } from 'sonner';
import { MESSAGES } from '@/i18n';
import { useLocaleStore } from '@/stores/useLocaleStore';
import { useSessionStore } from '@/stores/useSessionStore';
import { useOutboxStore } from '@/stores/useOutboxStore';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useIdleTimeout } from '@/hooks/useIdleTimeout';
import { canSeeScreen, canRollCall, SCREENS_FOR_ROLE } from '@/lib/rbac';
import { Toaster } from '@/components/ui/sonner';
import { SplashScreen } from '@/components/feedback/SplashScreen';
import { SessionLockScreen } from '@/components/feedback/SessionLockScreen';
import {
  NavScreenId,
  Teacher,
  NotificationItem,
  Student,
  AbsenceRecord,
  DisciplineSanction,
  PaymentReceipt,
  RollCallBatch,
} from '@/types';
import {
  INITIAL_TEACHERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
  INITIAL_ABSENCES,
  INITIAL_SANCTIONS,
  INITIAL_PAYMENTS,
} from '@/data/mockData';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { CorpsEnseignantView } from '@/features/teachers/CorpsEnseignantView';
import { SecondaryViews } from '@/features/shared/SecondaryViews';
import { TeacherProfileDrawer } from '@/features/teachers/TeacherProfileDrawer';
import { AddTeacherModal } from '@/features/teachers/AddTeacherModal';
import { AdjustAssignmentModal } from '@/features/teachers/AdjustAssignmentModal';
import { BatchSmsModal } from '@/features/teachers/BatchSmsModal';
import { ExportMenuModal } from '@/features/teachers/ExportMenuModal';
import { AuditHoursModal } from '@/features/teachers/AuditHoursModal';
import { InspectionDossierModal } from '@/features/teachers/InspectionDossierModal';
import { EmargementModal } from '@/features/teachers/EmargementModal';
import { FaireAppelModal } from '@/features/attendance/FaireAppelModal';
import { PromotionYearModal } from '@/features/students/PromotionYearModal';
import { calculatePromotion, nextAcademicYear } from '@/lib/academic/promotion';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fcf9f8] flex items-center justify-center p-6 text-[#1b1c1c]">
          <div className="max-w-md w-full bg-white p-6 rounded-2xl shadow-xl border border-[#f0eded] text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">warning</span>
            </div>
            <h2 className="text-[18px] font-bold text-[#1b1c1c]">Une erreur est survenue</h2>
            <p className="text-[13px] text-[#594139]">
              L'application a rencontré un incident passager. Cliquez ci-dessous pour recharger l'interface.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="mt-2 px-5 py-2.5 rounded-lg bg-[#ff6b35] text-white font-bold text-[13px] hover:brightness-105 shadow"
            >
              Recharger SOMA Éducation
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Verrouille la session après inactivité (poste partagé entre agents). */
const IDLE_LOCK_MS = 10 * 60 * 1000;

export default function App() {
  const locale = useLocaleStore((s) => s.locale);
  const role = useSessionStore((s) => s.user.role);
  const locked = useSessionStore((s) => s.locked);
  const lock = useSessionStore((s) => s.lock);
  const online = useOnlineStatus();
  const enqueueOutbox = useOutboxStore((s) => s.enqueue);
  const flushOutbox = useOutboxStore((s) => s.flush);
  const [currentScreen, setCurrentScreen] = useState<NavScreenId>('tableau-de-bord');
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [archivedStudents, setArchivedStudents] = useState<Student[]>([]);
  const [absences, setAbsences] = useState<AbsenceRecord[]>(INITIAL_ABSENCES);
  const [sanctions, setSanctions] = useState<DisciplineSanction[]>(INITIAL_SANCTIONS);
  const [payments, setPayments] = useState<PaymentReceipt[]>(INITIAL_PAYMENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [academicYear, setAcademicYear] = useState('2024-2025');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modals & Drawers state
  const [drawerTeacher, setDrawerTeacher] = useState<Teacher | null>(null);
  const [editTeacher, setEditTeacher] = useState<Teacher | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isBatchSmsOpen, setIsBatchSmsOpen] = useState(false);
  const [smsTargetTeacher, setSmsTargetTeacher] = useState<Teacher | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [isEmargementModalOpen, setIsEmargementModalOpen] = useState(false);
  const [isGlobalAppelOpen, setIsGlobalAppelOpen] = useState(false);
  const [globalAppelTeacherId, setGlobalAppelTeacherId] = useState<string | undefined>(undefined);
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);

  const showToast = (msg: string) => toast.success(msg);

  // Verrouillage automatique après inactivité — désactivé si déjà verrouillé
  useIdleTimeout(IDLE_LOCK_MS, lock, !locked);

  // RBAC : si l'écran courant n'est pas autorisé pour le rôle, rebasculer
  // sur le premier écran accessible (le même contrôle existe côté backend).
  useEffect(() => {
    if (!canSeeScreen(role, currentScreen)) {
      const allowed = SCREENS_FOR_ROLE[role];
      const fallback =
        allowed === 'all' ? 'tableau-de-bord' : allowed[0] ?? 'tableau-de-bord';
      setCurrentScreen(fallback);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  // État de connexion : avertir quand on passe hors-ligne, "synchroniser"
  // la file d'attente locale au retour réseau (POST /sync/push au backend).
  useEffect(() => {
    if (!online) {
      toast.warning('Connexion perdue — les modifications seront mises en file d\'attente.', {
        duration: 5000,
      });
      return;
    }
    const synced = flushOutbox();
    if (synced > 0) {
      toast.success(`Connexion rétablie — ${synced} modification(s) synchronisée(s) au serveur.`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  // Hors-ligne : l'écriture est appliquée localement ET mise en outbox
  // (idempotencyKey) jusqu'à la prochaine synchronisation.
  const queueIfOffline = (entity: string, action: string, summary: string) => {
    if (!online) enqueueOutbox({ entity, action, summary });
  };

  // Add new teacher
  const handleAddTeacher = (newTeacher: Teacher) => {
    setTeachers((prev) => [newTeacher, ...prev]);
    queueIfOffline('teacher', 'create', `Ajout enseignant ${newTeacher.name}`);
    showToast(`L'enseignant ${newTeacher.name} a été enregistré avec succès dans le corps pédagogique !`);
  };

  // Save adjusted assignments
  const handleSaveAdjustedTeacher = (updated: Teacher) => {
    setTeachers((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    if (drawerTeacher && drawerTeacher.id === updated.id) {
      setDrawerTeacher(updated);
    }
    showToast(`Les attributions et charges de ${updated.name} ont été mises à jour.`);
  };

  // Add new student
  const handleAddStudent = (newStu: Student) => {
    setStudents((prev) => [newStu, ...prev]);
    queueIfOffline('student', 'create', `Inscription ${newStu.name} (${newStu.className})`);
    showToast(`L'élève ${newStu.name} (${newStu.className}) a été inscrit au répertoire officiel.`);
  };

  const handlePromoteStudents = () => {
    const result = calculatePromotion(students);
    setStudents([...result.promoted, ...result.unchanged]);
    setArchivedStudents((prev) => [...prev, ...result.graduated]);
    setAcademicYear((current) => nextAcademicYear(current));
    setIsPromotionModalOpen(false);
    queueIfOffline('academic-year', 'promote', `Passage vers ${nextAcademicYear(academicYear)}`);
    showToast(
      `${result.promoted.length} élève(s) promu(s), ${result.graduated.length} diplômé(s) archivé(s) (${archivedStudents.length + result.graduated.length} au total). Année ${nextAcademicYear(academicYear)} ouverte.`
    );
  };

  // Add new absence
  const handleAddAbsence = (newAbs: AbsenceRecord) => {
    setAbsences((prev) => [newAbs, ...prev]);
    if (!newAbs.isJustified) {
      setStudents((prev) =>
        prev.map((s) =>
          s.name.toLowerCase() === newAbs.studentName.toLowerCase() || s.matricule === newAbs.matricule
            ? {
                ...s,
                unjustifiedAbsencesHours: s.unjustifiedAbsencesHours + newAbs.hoursCount,
                conductScore: Math.max(0, s.conductScore - (newAbs.hoursCount * 0.2)),
              }
            : s
        )
      );
    }
    queueIfOffline('absence', 'create', `Absence ${newAbs.studentName} (${newAbs.hoursCount}h)`);
    showToast(`Absence de ${newAbs.studentName} (${newAbs.hoursCount}h) enregistrée.`);
  };

  // Add discipline sanction
  const handleAddSanction = (newSanc: DisciplineSanction) => {
    setSanctions((prev) => [newSanc, ...prev]);
    setStudents((prev) =>
      prev.map((s) =>
        s.name.toLowerCase() === newSanc.studentName.toLowerCase() || s.matricule === newSanc.matricule
          ? {
              ...s,
              sanctionsCount: s.sanctionsCount + 1,
              conductScore: Math.max(0, s.conductScore - newSanc.pointsDeducted),
            }
          : s
      )
    );
    queueIfOffline('sanction', 'create', `Sanction ${newSanc.sanctionType} — ${newSanc.studentName}`);
    showToast(`Sanction « ${newSanc.sanctionType} » appliquée pour ${newSanc.studentName} (-${newSanc.pointsDeducted} pts).`);
  };

  // Toggle absence justification
  const handleToggleJustified = (absId: string) => {
    setAbsences((prev) =>
      prev.map((a) => {
        if (a.id === absId) {
          const nextJustified = !a.isJustified;
          setStudents((stuPrev) =>
            stuPrev.map((s) =>
              s.name.toLowerCase() === a.studentName.toLowerCase() || s.matricule === a.matricule
                ? {
                    ...s,
                    unjustifiedAbsencesHours: nextJustified
                      ? Math.max(0, s.unjustifiedAbsencesHours - a.hoursCount)
                      : s.unjustifiedAbsencesHours + a.hoursCount,
                    conductScore: nextJustified
                      ? Math.min(20, s.conductScore + a.hoursCount * 0.2)
                      : Math.max(0, s.conductScore - a.hoursCount * 0.2),
                  }
                : s
            )
          );
          return { ...a, isJustified: nextJustified };
        }
        return a;
      })
    );
    showToast('Statut de l’absence actualisé.');
  };

  // Add tuition payment
  const handleAddPayment = (newPayment: PaymentReceipt, updatedStudent: Student) => {
    // Reçu émis hors-ligne → pendingVerification jusqu'à la revue admin (< 72 h)
    const receipt: PaymentReceipt = online
      ? newPayment
      : { ...newPayment, pendingVerification: true };
    setPayments((prev) => [receipt, ...prev]);
    setStudents((prev) => prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s)));
    queueIfOffline('payment', 'create', `Versement ${receipt.amount.toLocaleString('fr-FR')} FCFA — ${updatedStudent.name}`);
    showToast(`Versement de ${newPayment.amount.toLocaleString('fr-FR')} FCFA validé pour ${updatedStudent.name}.`);
  };

  // Send SMS Relance
  const handleSendSmsRelance = (count: number) => {
    showToast(`${count} SMS de mise en demeure pour impayés de scolarité transmis aux parents.`);
  };

  // Batch or individual SMS confirm
  const handleConfirmSmsSend = (count: number) => {
    showToast(`${count} SMS de relance ministérielle transmis avec succès.`);
  };

  // Open roll call modal for teacher (with strictly their assigned classes)
  const handleOpenAppelForTeacher = (targetTeacher?: Teacher) => {
    setGlobalAppelTeacherId(targetTeacher ? targetTeacher.id : undefined);
    setIsGlobalAppelOpen(true);
  };

  // Process batch roll call results
  const handleBatchAppel = (data: RollCallBatch) => {
    const newAbsences: AbsenceRecord[] = [];
    let absentsCount = 0;
    let retardsCount = 0;

    data.records.forEach((rec, idx) => {
      if (rec.status === 'absent') {
        absentsCount++;
        newAbsences.push({
          id: `abs-${Date.now()}-${idx}`,
          studentName: rec.student.name,
          matricule: rec.student.matricule,
          className: data.className,
          date: data.date,
          hoursCount: data.durationHours,
          motif: rec.motif || `Absence non motivée constatée à l’appel (${data.subject}, ${data.timeSlot})`,
          isJustified: false,
          ticketIssued: false,
          registeredBy: `${data.teacher.name} (Professeur)`,
        });
      } else if (rec.status === 'retard') {
        retardsCount++;
        newAbsences.push({
          id: `retard-${Date.now()}-${idx}`,
          studentName: rec.student.name,
          matricule: rec.student.matricule,
          className: data.className,
          date: data.date,
          hoursCount: 1,
          motif: `Retard de ${rec.lateMinutes || 15} min au cours de ${data.subject} (${data.timeSlot})`,
          isJustified: false,
          ticketIssued: false,
          registeredBy: `${data.teacher.name} (Professeur)`,
        });
      }
    });

    if (newAbsences.length > 0) {
      setAbsences((prev) => [...newAbsences, ...prev]);
      queueIfOffline('rollcall', 'batch', `Appel ${data.className} — ${data.teacher.name}`);

      setStudents((prev) =>
        prev.map((s) => {
          const matchAbs = newAbsences.find(
            (a) => a.studentName.toLowerCase() === s.name.toLowerCase() || a.matricule === s.matricule
          );
          if (matchAbs) {
            return {
              ...s,
              unjustifiedAbsencesHours: s.unjustifiedAbsencesHours + matchAbs.hoursCount,
              conductScore: Math.max(0, s.conductScore - matchAbs.hoursCount * 0.2),
            };
          }
          return s;
        })
      );
    }

    const notifText =
      data.notifyParents && absentsCount > 0
        ? ` • ${absentsCount} notification(s) envoyée(s) aux parents`
        : '';

    showToast(
      `Appel de ${data.className} validé par ${data.teacher.name} (${absentsCount} absent(s), ${retardsCount} retard(s))${notifText}.`
    );
  };

  // Notification action click
  const handleNotificationAction = (notif: NotificationItem) => {
    if (notif.id === 'notif-1') {
      // 4 late teachers
      setCurrentScreen('corps-enseignant');
      setIsBatchSmsOpen(true);
      setSmsTargetTeacher(null);
    } else if (notif.id === 'notif-2') {
      setCurrentScreen('validation-evaluations');
    } else {
      setCurrentScreen('corps-enseignant');
      setIsInspectionModalOpen(true);
    }
  };

  const lateTeachers = teachers.filter((t) => t.pedagogicalFollowUp.notesT1Status === 'late');

  // Sidebar badges derived from live state
  const navBadges = useMemo(() => {
    const evaluations = teachers.flatMap((t) => t.evaluationJournal);
    const validatedCount = evaluations.filter((e) => e.status === 'validated').length;
    const tuitionTotal = students.reduce((acc, s) => acc + s.tuitionTotal, 0);
    const tuitionPaid = students.reduce((acc, s) => acc + s.tuitionPaid, 0);
    return {
      absences: String(absences.length),
      students: String(students.length),
      collectionRate: tuitionTotal > 0 ? `${Math.round((tuitionPaid / tuitionTotal) * 100)}%` : '—',
      pendingEvaluations: String(evaluations.filter((e) => e.status !== 'validated').length),
      pendingVisas: String(teachers.filter((t) => t.pedagogicalFollowUp.notesT1Status !== 'valid').length),
      gradesCoverage: evaluations.length > 0 ? `${Math.round((validatedCount / evaluations.length) * 100)}%` : '—',
    };
  }, [absences, students, teachers]);

  return (
    <ErrorBoundary>
      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
      <div className="min-h-screen bg-[#fcf9f8] text-[#1b1c1c] flex font-sans">
        <SplashScreen />
        <Toaster position="bottom-right" richColors closeButton />

        {/* Main Sidebar */}
        <Sidebar
          currentScreen={currentScreen}
          onNavigate={(screen) => setCurrentScreen(screen)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onOpenAppel={canRollCall(role) ? () => handleOpenAppelForTeacher() : undefined}
          badges={navBadges}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:pl-72 min-w-0">
          {/* Top Header */}
          <Header
            notifications={notifications}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            academicYear={academicYear}
            onYearChange={setAcademicYear}
            onOpenMobileMenu={() => setMobileSidebarOpen(true)}
            onActionClick={handleNotificationAction}
            onOpenAppel={canRollCall(role) ? () => handleOpenAppelForTeacher() : undefined}
            onMarkAllNotificationsRead={() => {
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              showToast('Toutes les alertes ont été marquées comme lues.');
            }}
          />

          {/* Page Content Body */}
          <main key={currentScreen} className="relative w-full pt-20 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto flex-1 view-enter">
            {currentScreen === 'corps-enseignant' ? (
              <CorpsEnseignantView
                teachers={teachers}
                searchQuery={searchQuery}
                onSelectTeacher={(t) => setDrawerTeacher(t)}
                onEditTeacher={(t) => setEditTeacher(t)}
                onOpenAddModal={() => setIsAddModalOpen(true)}
                onOpenExportModal={() => setIsExportModalOpen(true)}
                onOpenBatchSms={(target) => {
                  setSmsTargetTeacher(target || null);
                  setIsBatchSmsOpen(true);
                }}
                onOpenAuditModal={() => setIsAuditModalOpen(true)}
                onOpenInspectionModal={() => setIsInspectionModalOpen(true)}
                onOpenEmargementModal={() => setIsEmargementModalOpen(true)}
                onOpenAppel={handleOpenAppelForTeacher}
              />
            ) : (
              <SecondaryViews
                currentScreen={currentScreen}
                teachers={teachers}
                students={students}
                absences={absences}
                sanctions={sanctions}
                payments={payments}
                academicYear={academicYear}
                onNavigateScreen={(screen) => setCurrentScreen(screen)}
                onNavigateToTeacher={() => setCurrentScreen('corps-enseignant')}
                onOpenTeacherDetail={(t) => setDrawerTeacher(t)}
                onAddStudent={handleAddStudent}
                onOpenPromotion={() => setIsPromotionModalOpen(true)}
                onAddAbsence={handleAddAbsence}
                onAddSanction={handleAddSanction}
                onToggleJustified={handleToggleJustified}
                onAddPayment={handleAddPayment}
                onSendSmsRelance={handleSendSmsRelance}
                onValidateAppelBatch={handleBatchAppel}
              />
            )}
          </main>
        </div>

        {/* Slide-over Profile Drawer */}
        <TeacherProfileDrawer
          teacher={drawerTeacher}
          isOpen={!!drawerTeacher}
          onClose={() => setDrawerTeacher(null)}
          onEdit={(t) => {
            setDrawerTeacher(null);
            setEditTeacher(t);
          }}
          onSendSms={(t) => {
            setSmsTargetTeacher(t);
            setIsBatchSmsOpen(true);
          }}
          onOpenAppel={handleOpenAppelForTeacher}
        />

        {/* Add Teacher Modal */}
        <AddTeacherModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAddTeacher={handleAddTeacher}
        />

        {/* Adjust Assignment Modal */}
        <AdjustAssignmentModal
          teacher={editTeacher}
          isOpen={!!editTeacher}
          onClose={() => setEditTeacher(null)}
          onSave={handleSaveAdjustedTeacher}
        />

        {/* Batch SMS Relance Modal */}
        <BatchSmsModal
          isOpen={isBatchSmsOpen}
          onClose={() => {
            setIsBatchSmsOpen(false);
            setSmsTargetTeacher(null);
          }}
          lateTeachers={lateTeachers}
          targetTeacher={smsTargetTeacher}
          onConfirmSend={handleConfirmSmsSend}
        />

        {/* Export Menu Modal */}
        <ExportMenuModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          teachers={teachers}
        />

        {/* Quotas & Hours Audit Modal */}
        <AuditHoursModal
          isOpen={isAuditModalOpen}
          onClose={() => setIsAuditModalOpen(false)}
          teachers={teachers}
        />

        {/* MINESEC Complete Inspection Dossier Modal */}
        <InspectionDossierModal
          isOpen={isInspectionModalOpen}
          onClose={() => setIsInspectionModalOpen(false)}
        />

        {/* Fiches d'Émargement Modal */}
        <EmargementModal
          isOpen={isEmargementModalOpen}
          onClose={() => setIsEmargementModalOpen(false)}
          teachers={teachers}
        />

        {/* Verrouillage PIN après inactivité (poste partagé) */}
        {locked && <SessionLockScreen />}

        {/* Modal Faire l'Appel de Cours (Enseignant - restreint exclusivement à ses classes affectées) */}
        <FaireAppelModal
          isOpen={isGlobalAppelOpen}
          onClose={() => {
            setIsGlobalAppelOpen(false);
            setGlobalAppelTeacherId(undefined);
          }}
          teachers={teachers}
          students={students}
          initialTeacherId={globalAppelTeacherId}
          onValidateAppel={handleBatchAppel}
        />

        <PromotionYearModal
          isOpen={isPromotionModalOpen}
          academicYear={academicYear}
          students={students}
          onClose={() => setIsPromotionModalOpen(false)}
          onConfirm={handlePromoteStudents}
        />
      </div>
      </NextIntlClientProvider>
    </ErrorBoundary>
  );
}
