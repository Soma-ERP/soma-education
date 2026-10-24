/**
 * Central registry of every backend endpoint consumed by this frontend.
 * Source of truth for the backend contract — see docs/API-ENDPOINTS.md for
 * the full specification (payloads, responses, backend task list).
 */

export const ENDPOINTS = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    me: "/auth/me",
  },
  academicYears: {
    list: "/academic-years",
    current: "/academic-years/current",
    create: "/academic-years",
    close: (id: string) => `/academic-years/${id}/close`,
    promote: (id: string) => `/academic-years/${id}/promote`,
  },
  onboarding: {
    status: "/onboarding/status",
    profile: "/onboarding/profile",
    structure: "/onboarding/structure",
    complete: "/onboarding/complete",
  },
  modules: {
    list: "/modules",
    enabled: "/tenant/modules",
    enable: (moduleId: string) => `/tenant/modules/${moduleId}`,
    disable: (moduleId: string) => `/tenant/modules/${moduleId}`,
  },
  teachers: {
    list: "/teachers",
    detail: (id: string) => `/teachers/${id}`,
    create: "/teachers",
    update: (id: string) => `/teachers/${id}`,
    assignments: (id: string) => `/teachers/${id}/assignments`,
    followUp: (id: string) => `/teachers/${id}/pedagogical-follow-up`,
    timetable: (id: string) => `/teachers/${id}/timetable`,
    evaluations: (id: string) => `/teachers/${id}/evaluations`,
    emargement: "/teachers/emargement",
    quotaAudit: "/teachers/quota-audit",
    export: "/teachers/export",
    inspectionDossier: "/teachers/inspection-dossier",
  },
  students: {
    list: "/students",
    detail: (id: string) => `/students/${id}`,
    create: "/students",
    update: (id: string) => `/students/${id}`,
    card: (id: string) => `/students/${id}/card`,
    certificate: (id: string) => `/students/${id}/certificate`,
    entryTicket: (id: string) => `/students/${id}/entry-ticket`,
  },
  attendance: {
    rollCall: "/attendance/roll-calls",
    absences: "/attendance/absences",
    justify: (id: string) => `/attendance/absences/${id}/justify`,
  },
  discipline: {
    sanctions: "/discipline/sanctions",
    sanction: (id: string) => `/discipline/sanctions/${id}`,
  },
  finance: {
    payments: "/finance/payments",
    payment: (id: string) => `/finance/payments/${id}`,
    receipt: (id: string) => `/finance/payments/${id}/receipt`,
    arrears: "/finance/arrears",
    smsReminders: "/finance/sms-reminders",
  },
  health: {
    records: "/health/medical-records",
    record: (id: string) => `/health/medical-records/${id}`,
    consultations: "/health/consultations",
  },
  messaging: {
    sms: "/messaging/sms",
    smsBatch: "/messaging/sms/batch",
  },
  notifications: {
    list: "/notifications",
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: "/notifications/read-all",
  },
  dashboard: {
    stats: "/dashboard/stats",
  },
} as const;
