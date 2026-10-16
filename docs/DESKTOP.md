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

## Points d'attention

- `NEXT_PUBLIC_API_URL` doit pointer vers le backend (serveur de l'école ou
  cloud) — le desktop n'embarque pas de backend.
- Le splash screen et les toasts fonctionnent hors navigateur (100 % client).
- Prévoir un mode hors-ligne futur : cache local + file de synchronisation
  (badge « Sync en ligne » déjà présent dans le header).
