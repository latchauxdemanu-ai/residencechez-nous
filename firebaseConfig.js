// Configuration Firebase
// -----------------------------------------------------------------------
// 1. Allez sur https://console.firebase.google.com et créez un projet
//    (gratuit, plan "Spark" suffit largement pour 3 utilisateurs).
// 2. Dans "Authentication" > "Sign-in method", activez "E-mail/mot de passe"
//    puis créez 3 comptes (vous, gestionnaire, épouse) avec "Ajouter un utilisateur".
// 3. Dans "Firestore Database", créez une base en mode production.
// 4. Dans "Paramètres du projet" > "Vos applications", ajoutez une app Web
//    et copiez les valeurs ci-dessous.
// -----------------------------------------------------------------------

import { initializeApp } from "firebase/app";
import { initializeAuth, getAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const firebaseConfig = {
  apiKey: "REMPLACER_MOI",
  authDomain: "REMPLACER_MOI.firebaseapp.com",
  projectId: "REMPLACER_MOI",
  storageBucket: "REMPLACER_MOI.appspot.com",
  messagingSenderId: "REMPLACER_MOI",
  appId: "REMPLACER_MOI",
};

const app = initializeApp(firebaseConfig);

// Sur mobile (Android/iOS), on utilise AsyncStorage pour rester connecté.
// Sur le web (ex : version publiée sur GitHub Pages), Firebase gère déjà
// la persistance de connexion dans le navigateur, donc on utilise getAuth().
export const auth =
  Platform.OS === "web"
    ? getAuth(app)
    : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

export const db = getFirestore(app);
