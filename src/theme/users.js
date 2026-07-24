// Mapping simple email -> profil utilisateur.
// Modifiez les 3 adresses email ci-dessous pour qu'elles correspondent
// exactement aux comptes créés dans Firebase Authentication.
export const USERS_BY_EMAIL = {
  "proprietaire@residence-cheznous.cg": { name: "Vous", role: "Propriétaire", initials: "MO" },
  "gestionnaire@residence-cheznous.cg": { name: "Paul", role: "Gestionnaire", initials: "PL" },
  "epouse@residence-cheznous.cg": { name: "Épouse", role: "Co-administratrice", initials: "EP" },
};

export function profileForEmail(email) {
  return (
    USERS_BY_EMAIL[email] || {
      name: email,
      role: "Utilisateur",
      initials: email.slice(0, 2).toUpperCase(),
    }
  );
}
