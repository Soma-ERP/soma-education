# Contrat API — soma-backend

Ce document est **la liste des endpoints et tâches que l'équipe backend doit
implémenter** pour alimenter ce frontend. Le registre machine se trouve dans
`src/lib/api/endpoints.ts` ; les modèles TypeScript dans `src/types/index.ts`.

## Conventions générales

- **Base URL** : `NEXT_PUBLIC_API_URL` (ex. `http://localhost:4000/api/v1`)
- **Auth** : `Authorization: Bearer <token>` (JWT). Tokens de session persistants
  (l'app desktop tourne en continu au bureau du censeur) avec `refresh`.
- **Rôles** : `PROVISEUR`, `CENSEUR`, `PREFET`, `ENSEIGNANT`, `INTENDANT`,
  `INFIRMIERE`, `CAISSIER`. Chaque endpoint liste les rôles autorisés.
- **Pagination** : `?page=1&pageSize=25` → `{ data: T[], meta: { total, page, pageSize } }`
- **Erreurs** : `{ message: string, code?: string, fieldErrors?: Record<string, string> }`
- **Dates** : ISO 8601 (`2026-10-16`, `2026-10-16T08:30:00+01:00`)
- **Montants** : entiers en FCFA (jamais de flottants)
- **i18n** : accepter `Accept-Language: fr|en` ; les libellés serveur (motifs,
  statuts affichés) doivent être traduisibles ou renvoyés comme codes stables.
- **Fichiers** : les documents imprimables (reçus, certificats, cartes) sont
  renvoyés en `application/pdf` — le frontend imprime aussi côté client.

---

## 0. SaaS — tenants, utilisateurs, offline-sync

> Cycle de vie complet : [`SAAS-LIFECYCLE.md`](SAAS-LIFECYCLE.md).

| Méthode | Endpoint | Rôle | Description |
|---------|----------|------|-------------|
| POST | `/tenants` | `SUPER_ADMIN_SOMA` | Créer établissement `{ name, type: 'primaire'\|'secondaire'\|'technique'\|'superieur', plan, quotaStudents, adminEmail }` → envoie l'invite |
| GET | `/tenants` | `SUPER_ADMIN_SOMA` | Liste des établissements |
| GET/PATCH | `/tenants/{id}` | `SUPER_ADMIN_SOMA`, `ADMIN_ETABLISSEMENT` (son tenant) | Profil/abonnement |
| PATCH | `/tenants/{id}/profile` | `ADMIN_ETABLISSEMENT` | `{ displayName, logoUrl, locale, academicYear }` — personnalisation |
| POST | `/tenants/{id}/users` | `ADMIN_ETABLISSEMENT` | `{ name, email, role }` → compte `invited` + email + SMS d'accès |
| GET | `/tenants/{id}/users` | `ADMIN_ETABLISSEMENT` | Utilisateurs de l'établissement |
| POST | `/invites/{id}/resend` | `SUPER_ADMIN_SOMA`, `ADMIN_ETABLISSEMENT` | `{ channel: 'email'\|'sms'\|'both' }` — renvoyer l'invitation |
| POST | `/tenants/{id}/activation-file` | `SUPER_ADMIN_SOMA` | Fichier d'activation signé (établissements certifiés sans aucune connexion) |
| GET | `/tenants/{id}/export` | `ADMIN_ETABLISSEMENT` | Export complet CSV+PDF (portabilité, dispo 90 j post-résiliation) |
| POST | `/auth/accept-invite` | public | `{ inviteToken, newPassword }` — activation du compte |
| POST | `/auth/change-password` | tous | `{ currentPassword, newPassword }` — requis si `mustChangePassword` |
| POST | `/auth/password-reset` | public | `{ identifier, channel: 'email'\|'sms' }` → lien 15 min ou OTP 6 chiffres 10 min |
| POST | `/auth/password-reset/confirm` | public | `{ token\|otp, newPassword }` |
| GET | `/installers/latest` | authentifié | `{ version, url (signée, TTL), sha256, signed: true }` — installateur **signé Authenticode** |
| POST | `/devices` | desktop | `{ deviceName, platform }` → `{ deviceId }` (max 3 postes/utilisateur) |
| DELETE | `/devices/{id}` | `ADMIN_ETABLISSEMENT` | Révoque un poste (vol/perte) — refusé à la prochaine sync |
| POST | `/sync/push` | desktop | `{ deviceId, changes: [{ idempotencyKey, entity, action, payload, seq, clientTimestamp }] }` → `{ accepted[], conflicts[] }` |
| GET | `/sync/pull?since={watermark}` | desktop | `{ changes[], watermark }` — delta incrémental |
| GET | `/sync/number-ranges` | desktop | Plages de numérotation allouées par poste (reçus, certificats) |
| GET | `/license/status` | desktop | `{ subscription: 'trial'\|'active'\|'past_due'\|'suspended', offlineDaysRemaining, features }` + **jeton de licence signé** (permissions hors-ligne, renouvelé à chaque sync) |
| GET | `/modules` | authentifié | Catalogue des modules disponibles pour le type d'établissement et le plan |
| GET | `/tenant/modules` | `ADMIN_ETABLISSEMENT` | Modules actifs de l'instance |
| PUT | `/tenant/modules/{moduleId}` | `ADMIN_ETABLISSEMENT` | Active un module autorisé sans supprimer son historique |
| DELETE | `/tenant/modules/{moduleId}` | `ADMIN_ETABLISSEMENT` | Désactive l'accès à un module sans supprimer ses données |
| GET | `/onboarding/status` | `ADMIN_ETABLISSEMENT` | Étapes validées et étape courante de l'assistant |
| PATCH | `/onboarding/profile` | `ADMIN_ETABLISSEMENT` | Identité, logo, contacts, locale, devise et fuseau horaire |
| PATCH | `/onboarding/structure` | `ADMIN_ETABLISSEMENT` | Niveaux, cycles, classes, matières, facultés ou filières selon le type |
| POST | `/onboarding/complete` | `ADMIN_ETABLISSEMENT` | Valide l'onboarding et rend le dashboard opérationnel |

**Décisions SaaS** : essai 30 j (+ 60 j extension commerciale) ; hors-ligne
max 30 j (alertes J-14/7/3/1 puis lecture seule) ; `past_due` → grâce 15 j ;
paiements hors-ligne `pendingVerification` (sync < 72 h) ; détail :
[`SAAS-LIFECYCLE.md`](SAAS-LIFECYCLE.md).

**Règles sync** : toutes les écritures hors-ligne passent par l'outbox locale
avec `idempotencyKey` — le serveur doit être idempotent (clé unique par
`deviceId + seq`). Réponses paginées pour `pull`.

## 1. Authentification & session

| Méthode | Endpoint | Rôle | Description |
|---------|----------|------|-------------|
| POST | `/auth/login` | tous | `{ identifier, password }` → `{ token, refreshToken, user, mustChangePassword? }` |
| POST | `/auth/logout` | tous | Invalide la session courante |
| POST | `/auth/refresh` | tous | `{ refreshToken }` → `{ token }` |
| GET | `/auth/me` | tous | Profil + rôle + tenant de l'utilisateur connecté |

> **TODO backend** : gestion des rôles, verrouillage après N échecs, journal de
> connexion (« Session Sécurisée MINESEC » affiché dans le profil), reset de
> mot de passe par email.

## 2. Années académiques

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/academic-years` | Liste des années (ex. `2024-2025`) |
| GET | `/academic-years/current` | Année courante (sélecteur du header) |
| POST | `/academic-years` | `ADMIN_ETABLISSEMENT` | Crée une année future à partir d'une année clôturée |
| POST | `/academic-years/{id}/close` | `ADMIN_ETABLISSEMENT` | Verrouille notes, décisions et opérations de l'année |
| POST | `/academic-years/{id}/promote` | `ADMIN_ETABLISSEMENT` | Prévisualise puis publie les passages, redoublements, diplômés et sortants |

La promotion doit recevoir une décision validée par l'administrateur, les règles
de passage de l'établissement et les exceptions élève par élève. Le backend
conserve l'année d'origine, le statut (`promoted`, `repeat`, `graduated`,
`transferred`) et l'auteur de la décision. Une promotion publiée est auditée et
ne doit pas supprimer l'historique.

## 3. Tableau de bord

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/dashboard/stats?academicYear=` | Agrégats : effectif élèves/enseignants, taux de recouvrement, absences du jour, évaluations en retard, alertes disciplinaires |

## 4. Corps enseignant (`Teacher`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/teachers?q=&departmentId=&status=` | Liste paginée (recherche header) |
| POST | `/teachers` | Création (modale « Ajouter un enseignant ») |
| GET | `/teachers/{id}` | Fiche complète (drawer profil) |
| PUT | `/teachers/{id}` | Mise à jour identité/contact |
| GET/PUT | `/teachers/{id}/assignments` | Classes affectées, heures (`assignedHours`, `quotaHours`) |
| GET | `/teachers/{id}/pedagogical-follow-up` | Suivi APC : notes T1, cahier de texte, relances |
| GET | `/teachers/{id}/timetable` | Emploi du temps du prof (`TimetableSlot[]`) |
| GET | `/teachers/{id}/evaluations` | Journal d'évaluations (`EvaluationRecord[]`) |
| GET | `/teachers/emargement` | Fiches d'émargement mensuelles (PDF) |
| GET | `/teachers/quota-audit` | Audit quotas horaires / heures supp |
| GET | `/teachers/export?format=csv\|pdf` | Export du corps enseignant |
| GET | `/teachers/inspection-dossier` | Dossier d'inspection MINESEC complet (PDF) |

## 5. Élèves (`Student`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/students?q=&className=&tuitionStatus=` | Liste paginée + recherche |
| POST | `/students` | Inscription au répertoire officiel |
| GET | `/students/{id}` | Fiche élève (scolarité, conduite, santé) |
| PUT | `/students/{id}` | Mise à jour |
| GET | `/students/{id}/card` | Carte d'élève (PDF/impression) |
| GET | `/students/{id}/certificate` | Certificat de scolarité (PDF) |
| POST | `/students/{id}/entry-ticket` | Billet d'entrée en classe après absence |

## 6. Appel & absences (`AbsenceRecord`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/attendance/roll-calls` | Validation d'un appel complet (voir payload) |
| GET | `/attendance/absences?className=&date=` | Journal des absences/retards |
| PATCH | `/attendance/absences/{id}/justify` | `{ isJustified: boolean }` |

Payload `POST /attendance/roll-calls` :

```json
{
  "teacherId": "t-123",
  "className": "Terminale C",
  "subject": "Mathématiques",
  "date": "2026-10-16",
  "timeSlot": "07:30-09:30",
  "durationHours": 2,
  "courseTopic": "Suites arithmétiques",
  "notifyParents": true,
  "records": [
    { "studentId": "s-1", "status": "present" },
    { "studentId": "s-2", "status": "absent", "motif": "" },
    { "studentId": "s-3", "status": "retard", "lateMinutes": 15 },
    { "studentId": "s-4", "status": "infirmerie" }
  ]
}
```

> **TODO backend** : si `notifyParents`, déclencher les SMS parents ; mettre à
> jour `unjustifiedAbsencesHours` et `conductScore` de l'élève côté serveur.

## 7. Discipline (`DisciplineSanction`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/discipline/sanctions?className=&status=` | Liste des sanctions |
| POST | `/discipline/sanctions` | `{ studentId, sanctionType, motif, pointsDeducted, date }` |
| PATCH | `/discipline/sanctions/{id}` | Changer le statut (`Appliqué`/`En attente`/`Levé`) |

## 8. Finances — scolarité & APEE (`PaymentReceipt`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/finance/payments?className=&installment=` | Journal des versements |
| POST | `/finance/payments` | `{ studentId, amount, paymentMethod, installment, cashierName }` → reçu |
| GET | `/finance/payments/{id}/receipt` | Reçu de versement (PDF) |
| GET | `/finance/arrears` | Élèves insolvables / en retard de paiement |
| POST | `/finance/sms-reminders` | `{ studentIds[] }` → relance SMS mise en demeure aux parents |

Méthodes de paiement : `Orange Money`, `MTN MoMo`, `Espèces / Caisse`,
`Virement / Banque`. Tranches : `Tranche 1`, `Tranche 2`, `Solde Complet`.

## 9. Messagerie SMS

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/messaging/sms` | `{ to, template, params }` |
| POST | `/messaging/sms/batch` | `{ recipients[], template, params }` — relances ministérielles enseignants, notifications parents |

> **TODO backend** : intégration passerelle SMS locale (Orange/Mtn CM),
> files d'attente + statuts de livraison, templates FR/EN.

## 10. Infirmerie & santé (`MedicalRecord`, `NurseConsultation`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET/POST | `/health/medical-records` | Dossiers médicaux élèves |
| GET/PUT | `/health/medical-records/{id}` | Détail / mise à jour |
| GET/POST | `/health/consultations` | Journal des consultations infirmière |

## 11. Notifications internes (`NotificationItem`)

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/notifications?unread=` | Alertes pédagogiques (cloche du header) |
| PATCH | `/notifications/{id}/read` | Marquer lue |
| POST | `/notifications/read-all` | Tout marquer lu |

> Les actions des alertes (ex. « relancer les enseignants en retard ») renvoient
> vers les écrans concernés — prévoir un champ `action` typé côté API.

---

## Checklist backend (ordre suggéré)

- [ ] Projet API + auth JWT + rôles (bloquant pour tout le reste)
- [ ] SaaS : `/tenants` + invites email **et SMS** (mailer + passerelle) + `change-password` + `password-reset`
- [ ] `/installers/latest` (releases signées), `/devices` (+ révocation), `/license/status` (jeton hors-ligne signé)
- [ ] `/sync/push` + `/sync/pull` (idempotent, watermarks par device) + `/sync/number-ranges`
- [ ] `/tenants/{id}/activation-file`, `/tenants/{id}/export` (portabilité)
- [ ] `/academic-years`, `/dashboard/stats`
- [ ] CRUD `/teachers` + affectations + suivi pédagogique
- [ ] CRUD `/students` + documents PDF (carte, certificat, billet d'entrée)
- [ ] `/attendance/roll-calls` + justification des absences
- [ ] `/discipline/sanctions`
- [ ] `/finance/payments` + reçus + impayés + relances SMS
- [ ] Passerelle SMS (`/messaging/*`)
- [ ] `/health/*` (infirmerie)
- [ ] `/notifications/*`
- [ ] Exports CSV/PDF, émargement, dossier d'inspection MINESEC
