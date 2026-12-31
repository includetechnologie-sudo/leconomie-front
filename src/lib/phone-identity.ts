// Identité "lecture par téléphone" : pour l'achat rapide du journal, le numéro de
// téléphone est la seule identité du lecteur — pas de compte à créer, pas d'email.
// En interne, on le modélise quand même comme un Subscriber classique (abonnes.json)
// via un email synthétique dérivé du numéro, pour réutiliser tel quel tout le circuit
// achat → cookie d'accès → "Mes achats"/"Mes journaux" déjà en place et éprouvé.
const PHONE_EMAIL_DOMAIN = "tel.leconomie.local";

export function normalizePhone(phone: string): string {
  return (phone || "").replace(/\D/g, "");
}

export function phoneToSyntheticEmail(phone: string): string {
  return `${normalizePhone(phone)}@${PHONE_EMAIL_DOMAIN}`;
}

export function isSyntheticPhoneEmail(email: string): boolean {
  return (email || "").toLowerCase().endsWith(`@${PHONE_EMAIL_DOMAIN}`);
}
