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

## Checklist de couverture (ce qui reste à décider)

- [ ] Essai gratuit : durée (ex. 30 jours) + conversion
- [ ] Politique de réinitialisation de mot de passe (email, OTP ?)
- [ ] Plusieurs postes par utilisateur → déjà prévu (`deviceId` par machine)
- [ ] Export des données si l'établissement résilie (portabilité)
- [ ] Fréquence de licence-check en ligne (à chaque connexion + périodique)
