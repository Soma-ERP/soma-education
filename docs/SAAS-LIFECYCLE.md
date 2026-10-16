# Cycle de vie SaaS — provisioning, onboarding, offline-first

Ce document décrit **la logique métier complète** : comment un établissement
entre dans SOMA, comment ses utilisateurs reçoivent leurs accès, et comment
l'app fonctionne hors-ligne.

## Acteurs & rôles

| Rôle | Portée | Interface |
|---|---|---|
| `SUPER_ADMIN_SOMA` | Plateforme (équipe SOMA) | Console super-admin |
| `ADMIN_ETABLISSEMENT` | Un établissement (« super admin » local : le responsable) | App web/desktop |
| `CENSEUR`, `PREFET`, `SECRETAIRE`, `INTENDANT`, `CAISSIER`, `INFIRMIERE` | Un établissement | App web/desktop |
| `ENSEIGNANT` | Un établissement | Web (accès distant) + desktop |
| `PARENT` | Son enfant | `soma-parents-mobile` |

## Flux 1 — Souscription d'un établissement

```
SOMA super-admin                          Responsable établissement
      │                                          │
      ├─ 1. Crée le tenant :                     │
      │     nom, type (primaire / secondaire /    │
      │     technique / supérieur), plan, quota   │
      │                                          │
      ├─ 2. Crée le compte ADMIN_ETABLISSEMENT   │
      │     (email + mot de passe temporaire,     │
      │     mustChangePassword = true)            │
      │                                          │
      ├─ 3. Email d'invitation ─────────────────►│
      │     identifiants temporaires              │
      │     + lien de téléchargement installateur │
      │     + lien de connexion web               │
      │                                          │
      │                          4. Installe .exe│
      │                             ou ouvre web │
      │                                          │
      │◄────────── 5. Première connexion ────────│
      │     (obligatoirement en ligne : lie le    │
      │     poste au tenant + vérifie licence)    │
      │                                          │
      │                          6. Changement   │
      │     obligatoire du mot de passe          │
      │                                          │
      │                          7. Wizard       │
      │     onboarding : logo, langue, année     │
      │     académique, classes, utilisateurs    │
```

### Points de conception (décisions)

- **Pas de `.exe` en pièce jointe** — les messageries bloquent les exécutables.
  L'email contient un **lien de téléchargement signé** vers l'installateur
  (stocké côté SOMA, CDN). L'installateur est **générique** (identique pour tous
  les tenants) : le rattachement à l'établissement se fait à la première
  connexion, via les identifiants.
- **Identifiants temporaires** : `mustChangePassword = true` ; le mail d'invite
  expire après **72 h** (lien « renvoyer l'invitation » dans la console).
- **Vérification de licence** : à chaque connexion en ligne le serveur valide
  l'abonnement (`trial | active | past_due | suspended`). `suspended` bloque la
  connexion web et la sync (l'app desktop reste utilisable hors-ligne en
  lecture seule — voir Flux 3).

## Flux 2 — Création d'accès internes (secrétaire, censeur…)

L'`ADMIN_ETABLISSEMENT` crée des utilisateurs depuis son dashboard :

```
Admin établissement
   │ 1. Crée utilisateur : nom, rôle, email
   │    (mot de passe temporaire généré, mustChangePassword)
   │
   ├─ 2. Email à l'utilisateur : identifiants + lien téléchargement / login web
   │
   │        3. L'utilisateur se connecte → change son mot de passe
   │           → accède uniquement aux modules de son rôle (RBAC)
```

- Chaque utilisateur a un **rôle** qui filtre les écrans (la sidebar s'adapte).
- Statuts de compte : `invited → active → suspended`.

## Flux 3 — Offline-first & synchronisation

Le poste du censeur peut perdre Internet : l'app desktop doit rester
fonctionnelle.

### Architecture

```
Desktop (.exe Tauri)                         Backend
┌─────────────────────────┐         ┌────────────────────────┐
│ UI React (ce repo)      │         │                        │
│        │                │         │   PostgreSQL (master)  │
│ SQLite locale           │  sync   │   Sync service         │
│ (données tenant)        │◄───────►│   (push/pull, conflits)│
│        │                │ HTTP    │                        │
│ Outbox (file mutations  │         │                        │
│  en attente)            │         │                        │
└─────────────────────────┘         └────────────────────────┘
```

### Règles de sync

- **Première connexion** : toujours en ligne (bind tenant + licence + seed de
  la base locale).
- **Écritures hors-ligne** : stockées dans l'outbox locale, numérotées par
  appareil (`deviceId` + `seq`), avec `idempotencyKey` → rejouables sans
  doublon (ex. un reçu de paiement ne sera jamais créé deux fois).
- **Lecture** : la base locale se met à jour par delta (`GET /sync/pull?since=`).
- **Conflits** : données majoritairement append-only (absences, paiements,
  sanctions) → conflits rares ; stratégie *last-writer-wins* + journal d'audit,
  champs sensibles (paiements) jamais écrasés silencieusement.
- **Badge de connexion** (existe déjà dans le header, « Sync en ligne ») :
  - 🟢 en ligne, synchronisé
  - 🟠 hors-ligne, `N` modifications en attente
  - rappel périodique : « Connectez-vous pour synchroniser vos données »
- **Fenêtre hors-ligne max** : paramètre par plan (ex. 30 jours). Alertes à
  J-7, J-1 ; passé le délai → app en lecture seule jusqu'à reconnexion.
- **Base locale chiffrée** : SQLCipher (données élèves sensibles).

## Endpoints backend induits (ajoutés au contrat)

| Endpoint | Rôle |
|---|---|
| `POST /tenants`, `GET/PATCH /tenants/{id}` | Provisioning (super-admin SOMA) |
| `POST /tenants/{id}/users` | Création des accès par l'admin établissement |
| `POST /invites/{id}/resend` | Renvoyer l'email d'invitation |
| `POST /auth/change-password` | Changement forcé au 1er login |
| `GET /installers/latest` | Lien signé de l'installateur (+ version) |
| `POST /devices` | Enregistrement d'un poste desktop (deviceId) |
| `POST /sync/push`, `GET /sync/pull` | Moteur de synchronisation |
| `GET /license/status` | État abonnement + fenêtre offline restante |
| `PATCH /tenants/{id}/profile` | Logo, nom affiché, locale, année académique |

Détails payloads : [`API-ENDPOINTS.md`](API-ENDPOINTS.md) § SaaS & sync.

## Décisions arrêtées

| Sujet | Décision | Justification |
|---|---|---|
| Essai gratuit | **30 jours**, toutes fonctions ; extension unique de 60 j sur demande commerciale | Assez long pour évaluer sur un début de trimestre, court pour pousser la conversion |
| Fenêtre hors-ligne | **30 jours max** sans connexion ; alertes J-14, J-7, J-3, J-1 ; ensuite app en **lecture seule** jusqu'à reconnexion | Internet instable : 30 j couvre les coupures longues sans laisser diverger les données indéfiniment |
| Impayé (`past_due`) | Grâce de **15 jours** (app pleinement fonctionnelle + rappels), puis `suspended` : web bloqué, desktop lecture seule + sync coupée | Laisser respirer la trésorerie scolaire sans couper l'activité brutalement |
| Reset mot de passe | **Lien email à usage unique (15 min)** + **OTP SMS en secours** (6 chiffres, 10 min) | Emails parfois en spam/non délivrés ; le SMS est fiable localement |
| Postes par utilisateur | **3 max** (plan ajustable), chaque poste = `deviceId` | Couvre bureau + portable + poste de secours sans partage illimité de compte |
| Résiliation | Export complet des données du tenant (**CSV + PDF**) disponible 90 jours après la fin | Portabilité — confiance client, conformité |

## Limites & contraintes identifiées

### Synchronisation & données

| Contrainte | Risque | Mitigation retenue |
|---|---|---|
| Conflits d'écriture (2 postes hors-ligne modifient la même fiche) | Perte silencieuse de données | Domaines **append-only** (absences, paiements, sanctions) ; *last-writer-wins* ailleurs + **journal d'audit** ; champs sensibles horodatés par champ |
| Numérotation des documents officiels (reçus, certificats) | Deux postes hors-ligne émettent le même N° | Plages de numéros **allouées par poste** au serveur (`/sync/number-ranges`) ; N° définitif confirmé à la sync |
| Décalage d'horloge du poste | Reçus/rapports avec dates fausses | Serveur enregistre `clientTimestamp` **et** `serverTimestamp` ; alerte si écart > 5 min |
| Écritures financières hors-ligne | Risque de fraude (antidatage de reçus) | Paiements hors-ligne marqués `pendingVerification` — sync obligatoire sous **72 h** + revue par l'admin |
| RBAC hors-ligne | Une secrétaire accède aux finances sans réseau | Permissions embarquées dans le **jeton de licence** local (signé, renouvelé à chaque sync) ; la base locale applique le même filtrage |
| Bande passante faible | Sync lourde, coûts data | Deltas incrémentaux (`pull?since=`), compression, photos/logos limités (ex. 500 Ko), reprise sur coupure |

### Distribution & poste de travail

| Contrainte | Risque | Mitigation retenue |
|---|---|---|
| Windows SmartScreen / antivirus | L'installateur `.exe` non signé est bloqué ou marqué « éditeur inconnu » | **Signature Authenticode** (certificat OV minimum, EV idéal) — budget à prévoir ; Tauri supporte la signature |
| Mises à jour de l'app | Postes dispersés avec versions divergentes | **Auto-update Tauri** (releases signées, canal stable) ; l'app vérifie la version au lancement et à chaque sync |
| Établissement sans aucune connexion | Impossible d'activer (1ère connexion en ligne requise) | **Fichier d'activation signé** généré par le super-admin SOMA (clé USB) : `POST /tenants/{id}/activation-file` — réservé aux cas certifiés |
| Poste partagé entre plusieurs agents | Confusion de sessions, fuite de données élèves | Session par utilisateur + **verrouillage PIN rapide** (retour à l'écran de login après 10 min d'inactivité, paramétrable) ; base locale **chiffrée (SQLCipher)** |
| Vol/perte du poste | Données sensibles exposées | Chiffrement local + **révocation de `deviceId`** côté admin (le poste est refusé à la prochaine sync) |

### Communication & accès

| Contrainte | Risque | Mitigation retenue |
|---|---|---|
| Emails en spam ou non délivrés | Invite jamais reçue | **SMS en parallèle** (identifiants + lien) pour les zones à faible usage email ; renvoi d'invite en 1 clic |
| Version web (enseignants à distance) | Dépendance réseau totale | Documenté : le web est **online-only** — l'offline-first est réservé au desktop |
| Coût SMS à l'échelle | Relances massives coûteuses | Files d'attente + agrégation, quotas SMS par plan, fallback notification in-app quand le canal SMS est coupé |
| Brute-force / identifiants faibles | Comptes compromis | Verrouillage après 5 échecs (15 min), politique de mot de passe minimum (12 car., mixte), 2FA optionnelle pour `ADMIN_ETABLISSEMENT` et `SUPER_ADMIN_SOMA` |

### Légal & exploitation

| Contrainte | Risque | Mitigation retenue |
|---|---|---|
| Données d'élèves (mineurs) | Conformité protection des données | Journal d'audit complet, chiffrement au repos et en transit, droit d'export/suppression à la résiliation, mentions légales dans l'app |
| Abus de période d'essai | Multi-comptes pour éviter de payer | Empreinte poste + validation email/téléphone + revue commerciale à la conversion |
| Sauvegardes | Perte de données poste/serveur | Backup serveur quotidien chiffré ; export local manuel disponible pour l'admin |

---

## Statut d'implémentation (frontend)

Déjà implémenté côté `soma-education` (socle, sans backend) :

| Brique | Implémentation |
|---|---|
| Matrice RBAC | `src/lib/rbac.ts` — écrans autorisés par rôle (`SCREENS_FOR_ROLE`) + `canRollCall` ; sidebar et boutons d'appel filtrés, rebascule automatique si l'écran courant n'est pas autorisé |
| Session & verrouillage | `src/stores/useSessionStore.ts` (persisté) + `SessionLockScreen` (PIN, `useIdleTimeout` — 10 min par défaut) ; le PIN sera remplacé par le mot de passe à l'arrivée de l'auth |
| Connectivité & outbox | `useOnlineStatus` + `useOutboxStore` (file d'écritures hors-ligne avec `idempotencyKey`) ; badge `SyncStatusBadge` en ligne/hors-ligne avec compteur en attente ; reçus hors-ligne marqués `pendingVerification` |
| Démo RBAC | Sélecteur « Voir comme » dans le menu profil pour visualiser la navigation filtrée par rôle |

Reste côté backend : tout le contrat dans `docs/API-ENDPOINTS.md` (auth, invites, licence, devices, sync push/pull, plages de numéros, export).
