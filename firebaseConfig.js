// Configuration Firebase — projet "residence-chez-nous"
// -----------------------------------------------------------------------
// Version simplifiée : pas de comptes ni de mots de passe.
// Il ne reste qu'une seule chose à faire côté Firebase :
// créer la base de données Firestore (mode production) et coller les
// règles de sécurité du README.
// -----------------------------------------------------------------------

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDoVR6cchX1C7eWrTFZjcYWdaGb2bgYRMM",
  authDomain: "residence-chez-nous.firebaseapp.com",
  projectId: "residence-chez-nous",
  storageBucket: "residence-chez-nous.firebasestorage.app",
  messagingSenderId: "754614466408",
  appId: "1:754614466408:web:3207d6f945bea18e2448dd",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
