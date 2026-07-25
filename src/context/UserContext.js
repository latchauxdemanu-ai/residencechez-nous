import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { USERS } from "../theme/users";

const STORAGE_KEY = "residence-chez-nous:current-user-id";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((id) => {
        const found = USERS.find((u) => u.id === id);
        if (found) setCurrentUser(found);
      })
      .finally(() => setLoading(false));
  }, []);

  function selectUser(user) {
    setCurrentUser(user);
    AsyncStorage.setItem(STORAGE_KEY, user.id).catch(() => {});
  }

  function clearUser() {
    setCurrentUser(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }

  return (
    <UserContext.Provider value={{ currentUser, loading, selectUser, clearUser, users: USERS }}>
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(UserContext);
}
