import { useEffect, useRef, useState } from "react";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { nightsBetween } from "../utils/dates";

const COLLECTION = "reservations";

export function useReservations(onNewFromOther, currentUserEmail) {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const q = query(collection(db, COLLECTION), orderBy("checkin", "asc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        // Détecte les nouvelles réservations ajoutées par un autre utilisateur
        // (pour la notification en direct), en ignorant le tout premier chargement.
        if (!isFirstLoad.current) {
          snapshot.docChanges().forEach((change) => {
            if (change.type === "added") {
              const data = change.doc.data();
              if (data.createdBy && data.createdBy !== currentUserEmail && onNewFromOther) {
                onNewFromOther(data);
              }
            }
          });
        }
        isFirstLoad.current = false;
        setReservations(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [currentUserEmail]);

  async function addReservation(data, createdBy) {
    await addDoc(collection(db, COLLECTION), { ...data, createdBy, createdAt: Date.now() });
  }

  async function updateReservation(id, data) {
    await updateDoc(doc(db, COLLECTION, id), data);
  }

  async function deleteReservation(id) {
    await deleteDoc(doc(db, COLLECTION, id));
  }

  return { reservations, loading, addReservation, updateReservation, deleteReservation };
}

export function computeNights(checkinISO, checkoutISO) {
  return nightsBetween(checkinISO, checkoutISO);
}

export function computeTotal(checkinISO, checkoutISO, pricePerNight) {
  return nightsBetween(checkinISO, checkoutISO) * (Number(pricePerNight) || 0);
}
