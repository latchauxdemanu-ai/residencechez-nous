# Résidence Chez-Nous — application de gestion des réservations

Application mobile (Android/iOS) pour gérer les réservations du logement à Pointe-Noire,
avec un accès partagé entre 3 utilisateurs : le propriétaire, le gestionnaire et l'épouse.

## Fonctionnalités incluses

- Connexion par compte (email/mot de passe) — 1 compte par utilisateur
- **Calendrier partagé sur tous les mois de l'année**, avec navigation mois précédent / mois suivant
- Ajout / modification / suppression de réservations, synchronisé en temps réel entre les 3 comptes (Firestore)
- Fiche client : nom, téléphone, dates complètes, nombre de personnes, **nombre de nuitées calculé automatiquement**,
  **prix par nuitée**, prix total calculé automatiquement, statut (confirmée / en attente), notes internes
- **Statistiques par mois** : taux d'occupation, nuitées réservées, revenu confirmé, revenu en attente, prix moyen par nuitée
- **Notification en direct** : une bannière apparaît quand un autre membre de l'équipe ajoute une réservation
  pendant que l'app est ouverte (voir limite ci-dessous)
- Traçabilité : chaque réservation garde en mémoire qui l'a créée

### À propos des notifications

La version actuelle affiche une notification **dans l'application** dès qu'un autre utilisateur ajoute une
réservation, en temps réel, tant que l'app est ouverte. Pour recevoir une vraie notification sur le téléphone
même quand l'application est fermée (comme une notification WhatsApp), il faudra ajouter :
1. `expo-notifications` pour obtenir un jeton de notification par téléphone
2. Une Cloud Function Firebase (déclenchée à la création d'une réservation) qui envoie cette notification

C'est une évolution possible une fois que la version actuelle aura été testée par vous 3.

## 1. Installer les outils nécessaires

Sur votre ordinateur (Windows, Mac ou Linux) :

1. Installer [Node.js](https://nodejs.org) (version 18 ou plus récente)
2. Installer l'application **Expo Go** sur les téléphones des 3 utilisateurs (disponible sur le Play Store et l'App Store)

## 2. Configurer Firebase (gratuit)

1. Aller sur https://console.firebase.google.com et créer un projet (ex : "residence-chez-nous")
2. Dans **Authentication** → **Sign-in method**, activer "E-mail/mot de passe"
3. Dans **Authentication** → **Users**, créer 3 comptes (propriétaire, gestionnaire, épouse) avec un email et un mot de passe pour chacun
4. Dans **Firestore Database**, créer une base de données (mode production)
5. Dans **Paramètres du projet** → **Vos applications**, ajouter une application Web (icône `</>`) et copier
   les valeurs affichées dans le fichier `firebaseConfig.js` de ce projet (remplacer les `REMPLACER_MOI`)
6. Ouvrir `src/theme/users.js` et remplacer les 3 adresses email par celles que vous avez créées à l'étape 3

### Règles de sécurité Firestore recommandées (à coller dans Firestore > Règles)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /reservations/{reservationId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Cela limite l'accès aux 3 comptes connectés uniquement.

## 3. Installer et lancer le projet

Dans un terminal, à la racine du projet :

```bash
npm install
npx expo start
```

Un QR code apparaît. Chacun des 3 utilisateurs peut alors :
1. Ouvrir l'application **Expo Go** sur son téléphone
2. Scanner le QR code
3. L'application se lance directement, sans installation depuis un store

C'est la manière la plus rapide de tester l'application sur de vrais téléphones dès maintenant.

## 4. Publier une version web sur GitHub Pages (accessible par un simple lien)

En plus de l'application mobile via Expo Go, vous pouvez publier une **version web** de l'app,
accessible depuis n'importe quel navigateur (ordinateur ou téléphone), sans passer par Expo Go.
C'est pratique pour un accès rapide, mais notez que l'expérience mobile native (via Expo Go ou l'app
installée) reste plus fluide — la version web est surtout utile pour un accès de secours ou depuis un PC.

### Étape 1 — créer le dépôt GitHub

**Option la plus simple** : nommez votre dépôt GitHub exactement `VOTRE-NOM-UTILISATEUR.github.io`
(remplacez par votre propre nom d'utilisateur GitHub). L'application sera alors accessible directement à
`https://VOTRE-NOM-UTILISATEUR.github.io`, sans complication — dans ce cas, retirez la ligne
`experiments.baseUrl` du fichier `app.json` (elle ne sert que pour un sous-chemin).

Si vous préférez un autre nom de dépôt (ex : `residence-chez-nous`), l'app sera servie sur
`https://VOTRE-NOM-UTILISATEUR.github.io/residence-chez-nous` — dans ce cas, vérifiez juste que
`experiments.baseUrl` dans `app.json` correspond bien au nom de votre dépôt (déjà réglé sur
`/residence-chez-nous` par défaut dans ce projet).

Poussez ensuite le projet sur ce dépôt :

```bash
git init
git add .
git commit -m "Version initiale"
git branch -M main
git remote add origin https://github.com/VOTRE-NOM-UTILISATEUR/VOTRE-DEPOT.git
git push -u origin main
```

### Étape 2 — installer les outils manquants

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
npm install --save-dev gh-pages
```

(ces paquets sont déjà listés dans `package.json`, cette commande s'assure juste qu'ils sont bien installés)

### Étape 3 — publier

```bash
npm run deploy
```

Cette commande construit la version web (`npm run build:web`) puis la publie automatiquement sur une
branche `gh-pages` de votre dépôt. Ensuite, dans les paramètres GitHub du dépôt (**Settings → Pages**),
vérifiez que la source est bien réglée sur la branche `gh-pages`.

Après 1 à 2 minutes, le lien est actif. À chaque fois que vous voulez mettre à jour la version en ligne
après une modification, relancez simplement `npm run deploy`.

## 5. Publier l'application sur les stores (plus tard)

Quand vous serez satisfaits du fonctionnement, on pourra générer une vraie application installable
(fichier .apk pour Android, ou publication sur Google Play / App Store) avec la commande `eas build`
d'Expo. Cette étape n'est pas nécessaire pour tester entre vous 3 dans un premier temps.

## Structure du projet

```
residence-chez-nous/
  App.js                        point d'entrée
  firebaseConfig.js              connexion à Firebase (à compléter)
  src/
    context/AuthContext.js       gestion de la connexion
    context/ToastContext.js      notifications en direct dans l'app
    hooks/useReservations.js     lecture/écriture des réservations en temps réel
    utils/dates.js                calculs de dates (mois, nuitées, formatage)
    navigation/AppNavigator.js   connexion + onglets (Calendrier, Clients, Statistiques, Profil)
    screens/                     les écrans de l'application
    components/ReservationModal.js  formulaire d'ajout/modification
    theme/colors.js              couleurs de la marque (miel doré)
    theme/users.js               les 3 comptes autorisés
```

## Prochaines évolutions possibles

- Vraies notifications push (téléphone verrouillé), via Cloud Functions + expo-notifications
- Synchronisation avec Airbnb / Booking.com (calendrier iCal)
- Export des statistiques en PDF ou Excel
