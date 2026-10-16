# Version Desktop (.exe)

Une même base de code produit la version web et l'application desktop installée
sur le poste du censeur. Deux options d'empaquetage :

## Option recommandée — Tauri

Léger (~5 Mo), natif Windows/macOS/Linux, sécurisé.

1. Activer l'export statique dans `next.config.ts` :

   ```ts
   const nextConfig: NextConfig = {
     output: "export",
     // ...
   };
   ```

2. `npm run build` → dossier `out/` servi par Tauri.
3. `npm install -D @tauri-apps/cli` puis `npx tauri init`
   (`frontendDist: "../out"`).

## Alternative — Electron

`out/` (export statique) chargé via `BrowserWindow.loadFile("out/index.html")`,
ou `next start` embarqué si des routes serveur sont nécessaires.

## Offline-first

L'app desktop est **hors-ligne capable** — voir le modèle complet dans
[`SAAS-LIFECYCLE.md`](SAAS-LIFECYCLE.md) § Flux 3 :

- **SQLite locale** (chiffrée, SQLCipher) — base par tenant, seedée à la
  première connexion (obligatoirement en ligne)
- **Outbox** : toute écriture hors-ligne est mise en file avec
  `idempotencyKey` puis poussée via `POST /sync/push`
- **Badge de connexion** dans le header (existant) : en ligne / hors-ligne +
  nombre de modifications en attente + rappel de synchronisation
- **Fenêtre hors-ligne** limitée par l'abonnement (ex. 30 jours, alertes J-7/J-1)
- Installateur **générique** distribué par lien signé (`GET /installers/latest`)
  — jamais en pièce jointe d'email
- **Signature Authenticode obligatoire** — sinon Windows SmartScreen bloque
  l'installation (certificat OV minimum, EV recommandé)
- **Auto-update Tauri** : releases signées, vérification au lancement et à
  chaque sync ; les postes ne doivent jamais diverger de version
- **Activation sans connexion** : fichier signé généré par le super-admin SOMA
  (`POST /tenants/{id}/activation-file`) pour les écoles certifiées sans
  aucun accès Internet
- Verrouillage rapide par PIN après inactivité (poste partagé entre agents)

## Points d'attention

- `NEXT_PUBLIC_API_URL` doit pointer vers le backend (serveur de l'école ou
  cloud) — le desktop n'embarque pas de backend.
- Le splash screen et les toasts fonctionnent hors navigateur (100 % client).
