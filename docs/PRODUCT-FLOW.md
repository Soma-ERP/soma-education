# Parcours produit SOMA Éducation

Ce document décrit le fonctionnement cible de la solution, depuis la demande d'un établissement jusqu'à son utilisation quotidienne. Il complète `SAAS-LIFECYCLE.md`, qui détaille les décisions SaaS, la licence et la synchronisation.

## 1. Modèle produit

SOMA est une plateforme multi-établissements avec un client web et, lorsque le plan le prévoit, une application desktop installable. Une installation desktop ne crée pas une copie du code : elle se rattache à une instance d'établissement créée par SOMA et conserve une base locale chiffrée pour le travail hors-ligne.

- **Plateforme SOMA** : administration des établissements, plans, licences, versions et support.
- **Instance établissement** : espace isolé avec son profil, ses utilisateurs, ses modules, ses années académiques et ses données.
- **Client web** : accès en ligne pour les utilisateurs autorisés.
- **Client desktop** : accès web embarqué ou client local, avec synchronisation contrôlée.
- **Backend** : source officielle des données et autorité de sécurité.
- **Base locale** : copie de travail chiffrée, jamais la source définitive.

Un établissement n'est pas une nouvelle copie du dépôt. Il est un tenant/instance logique isolé par un identifiant stable (`tenantId`).

## 2. Acquisition de la solution

### 2.1 Demande commerciale

L'établissement remplit le formulaire officiel SOMA :

- nom officiel, type et pays ;
- ville, adresse et contacts ;
- responsable légal et adresse email ;
- effectif estimé ;
- services souhaités ;
- langue, devise et fuseau horaire ;
- préférence web, desktop ou les deux.

Les types initiaux sont :

- `PRIMARY_SCHOOL` : école primaire ;
- `COLLEGE` : collège ;
- `HIGH_SCHOOL` : lycée ;
- `UNIVERSITY` : université ;
- `TECHNICAL_SCHOOL` : établissement technique ;
- `VOCATIONAL_SCHOOL` : centre de formation ;
- `OTHER` : autre structure configurable.

### 2.2 Provisioning par SOMA

Un `SUPER_ADMIN_SOMA` crée l'instance et choisit :

- le type d'établissement ;
- le plan et ses quotas ;
- les modules disponibles initialement ;
- la langue, le pays, la devise et le fuseau horaire ;
- le compte du responsable principal ;
- la durée de l'essai ou de l'abonnement.

Le backend génère un identifiant d'instance, un compte d'invitation et un journal d'audit. Le responsable de l'établissement n'a pas le droit de créer une instance arbitraire.

## 3. Invitation et installation

L'email d'invitation contient :

- le nom de l'établissement ;
- l'identifiant de l'instance ;
- l'adresse de connexion ;
- un lien d'acceptation à durée limitée ;
- un mot de passe temporaire ou une procédure de création ;
- un lien signé vers l'installateur ;
- la version et le hash SHA-256 de l'installateur ;
- le plan, les modules disponibles et le support.

L'installateur `.exe` ne doit pas être joint directement à l'email. Il doit être téléchargé depuis un lien signé, être signé Authenticode et être vérifiable par son hash.

Après installation, le client crée :

- une base locale chiffrée ;
- un `deviceId` ;
- un coffre de configuration ;
- une outbox locale persistante ;
- les fichiers nécessaires à la mise à jour signée.

## 4. Première connexion et activation

La première activation exige Internet. Le responsable saisit ses identifiants temporaires, puis le backend :

1. vérifie l'invitation et le mot de passe ;
2. impose le changement du mot de passe ;
3. vérifie l'état de l'abonnement ;
4. associe l'appareil à l'instance ;
5. remet un jeton de session et un jeton de licence signé ;
6. envoie le profil et les modules autorisés ;
7. initialise la base locale avec un premier snapshot.

Une instance suspendue ne peut pas se synchroniser. Le desktop peut rester en lecture seule selon les règles du plan et de la licence.

## 5. Onboarding de l'établissement

Après activation, l'administrateur principal suit un assistant en étapes. Il peut reprendre une étape incomplète ; les informations validées sont sauvegardées progressivement.

### Étape A : identité

- nom officiel et nom affiché ;
- logo ;
- adresse, ville et pays ;
- téléphone, email et site ;
- identifiants administratifs éventuels.

### Étape B : environnement

- français, anglais ou autre locale disponible ;
- devise ;
- fuseau horaire ;
- format des dates et numéros ;
- année académique de démarrage.

### Étape C : structure adaptée au type

Le formulaire n'impose pas les mêmes champs à une école primaire, un lycée et une université.

- **Primaire** : cycles, niveaux, classes, enseignants et activités.
- **Collège/lycée** : cycles, séries, niveaux, classes, matières et responsables pédagogiques.
- **Université** : facultés, départements, filières, niveaux LMD, unités d'enseignement et sessions d'examen.
- **Technique/formation** : filières, spécialités, ateliers, périodes de stage et certifications.

### Étape D : services

L'administrateur sélectionne les services réellement présents. Cette sélection est réversible dans les paramètres.

Exemples : élèves/étudiants, enseignants, secrétariat, pédagogie, discipline, finances, infirmerie, internat, transport, bibliothèque, restauration, examens, notes, emploi du temps et rapports.

### Étape E : utilisateurs initiaux

L'administrateur peut créer les premiers comptes. Chaque invitation contient un rôle, une portée et les modules autorisés.

L'onboarding est terminé uniquement lorsque les informations minimales sont validées. Les compléments restent modifiables dans Paramètres.

## 6. Administrateur principal de l'établissement

Le responsable principal est le `PROVISEUR` pour un lycée, ou l'équivalent configuré pour un autre type d'établissement. Dans le modèle technique, il possède le rôle `ADMIN_ETABLISSEMENT` avec un profil de responsable principal.

Il peut :

- modifier le profil de l'établissement ;
- gérer les années académiques ;
- activer et désactiver les modules ;
- créer et suspendre les utilisateurs ;
- attribuer les rôles et les périmètres ;
- configurer les classes, matières, filières et services ;
- consulter les journaux et les exports ;
- gérer les appareils autorisés.

## 7. Modules et navigation dynamique

La sidebar est calculée par la règle :

```text
navigation = modules_actifs ∩ permissions_du_role ∩ modules_du_plan
```

Exemple :

```text
Activation de l'infirmerie
  -> création du module pour l'instance
  -> apparition de l'entrée Infirmerie
  -> création du compte INFIRMIERE
  -> invitation de l'infirmière
  -> dashboard limité aux données de santé autorisées
```

Désactiver un module masque l'accès fonctionnel sans supprimer les données historiques. Une réactivation doit restaurer les données et les permissions prévues.

## 8. Comptes et permissions

Chaque compte possède :

- un utilisateur ;
- un rôle ;
- un tenant ;
- une portée éventuelle (campus, faculté, classe, département) ;
- une liste de modules autorisés ;
- un statut `invited`, `active`, `suspended` ou `revoked`.

Exemples :

- le proviseur gère l'établissement et les paramètres ;
- le secrétaire gère les inscriptions et les documents ;
- l'infirmière gère les dossiers médicaux ;
- le caissier gère les paiements et les reçus ;
- l'enseignant gère ses classes et ses appels ;
- le parent ne voit que les informations de ses enfants.

La sidebar n'est jamais une mesure de sécurité suffisante : toutes les permissions sont vérifiées par le backend et, hors-ligne, par le jeton de licence signé.

## 9. Cycle pluriannuel

L'établissement garde toutes ses années académiques. Une nouvelle année ne remplace jamais l'ancienne.

```text
Établissement
├── 2024-2025 : classes, inscriptions, notes, paiements, archives
├── 2025-2026 : classes, inscriptions, notes, paiements, archives
└── 2026-2027 : année active
```

À la clôture :

1. les notes et validations sont verrouillées ;
2. les décisions de conseil sont enregistrées ;
3. les élèves promus sont affectés à la classe suivante ;
4. les redoublants restent dans leur niveau ;
5. les élèves diplômés sont archivés ;
6. les sortants et transferts sont conservés avec leur motif ;
7. la nouvelle année est créée ;
8. les classes, matières et affectations sont préparées.

La promotion automatique ne doit jamais se baser uniquement sur le nom d'une classe. Elle utilise des règles configurables par établissement et exige une validation de l'administrateur avant publication définitive.

## 10. Travail hors-ligne

Le desktop peut fonctionner sans réseau dans la limite de la licence. Les écritures sont enregistrées localement avec :

- `deviceId` ;
- numéro de séquence ;
- `idempotencyKey` ;
- date client ;
- type d'entité ;
- action ;
- payload ;
- statut de synchronisation.

Une entrée reste dans l'outbox jusqu'à l'accusé de réception du backend. Une reconnexion ne doit jamais vider la file par simple simulation.

Les paiements, certificats et numéros officiels utilisent des plages allouées par le serveur. Les conflits sensibles sont bloqués ou soumis à validation, jamais écrasés silencieusement.

## 11. Sécurité et continuité

- HTTPS obligatoire pour les communications ;
- mots de passe temporaires à expiration ;
- changement obligatoire au premier accès ;
- limitation et verrouillage après échecs répétés ;
- MFA pour les administrateurs sensibles ;
- base locale chiffrée ;
- tokens stockés dans le coffre du système desktop ;
- appareils révocables ;
- audit des changements de permissions et de données ;
- sauvegardes serveur chiffrées ;
- export de portabilité avant résiliation ;
- installateur et mises à jour signés ;
- suppression logique et conservation réglementaire des historiques.

## 12. Fin d'abonnement et support

À la suspension, les règles du plan s'appliquent : blocage web, lecture seule desktop et synchronisation suspendue selon le cas. L'établissement peut exporter ses données pendant la période de portabilité prévue au contrat.

Le support SOMA peut :

- renvoyer une invitation ;
- réinitialiser un compte après vérification ;
- révoquer un appareil ;
- vérifier la licence ;
- consulter les journaux techniques sans accéder aux données métier sans autorisation ;
- publier une mise à jour signée.
