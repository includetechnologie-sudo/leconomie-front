// WordPress (ACF) renvoie datePublication comme un texte français, ex. "Vendredi 18 Décembre 2026"
// ou "Jeudi 1er Janvier 2026" — pas une date ISO. `new Date(...)` ne sait pas parser ce format
// (il renvoie Invalid Date), donc tout code qui groupe des journaux/magazines par mois doit passer
// par ces helpers plutôt que par `new Date()` directement.

const MOIS_FR = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

// Libellés affichés (capitalisés) — même index que MOIS_FR ci-dessus.
export const MOIS_FR_LABEL = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

// Version sans accents de MOIS_FR (même index), pour rattraper les textes saisis sans accent
// ("Aout") ou dont les accents sont en Unicode décomposé (NFD, ex. copié depuis un Mac).
function stripDiacritics(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}
const MOIS_FR_ASCII = MOIS_FR.map(stripDiacritics);

// Clé "année-mois" (ex. "2026-11" pour décembre) servant à regrouper/trier par mois.
// "-99" signale une date qu'on n'a pas réussi à interpréter du tout (jamais confondue avec
// janvier, dont l'index est 0).
export function getMonthKey(dateStr: string | null | undefined): string {
  // .normalize("NFC") : WordPress renvoie parfois les mois accentués en Unicode décomposé
  // (ex. "é" = "e" + accent combinant), ce qui casse à la fois la regex ci-dessous et la
  // comparaison avec MOIS_FR — d'où des journaux qui retombaient dans le dossier générique "2026".
  const str = (dateStr || "").normalize("NFC");

  // Format WordPress : "Vendredi 18 Décembre 2026" ou "Jeudi 1er Janvier 2026"
  const texte = str.match(/(\d{1,2})(?:er)?\s+([A-Za-zÀ-ÖØ-öø-ÿ]+)\s+(\d{4})/);
  if (texte) {
    const moisTexte = texte[2].toLowerCase();
    let moisIndex = MOIS_FR.indexOf(moisTexte);
    if (moisIndex < 0) moisIndex = MOIS_FR_ASCII.indexOf(stripDiacritics(moisTexte));
    if (moisIndex >= 0) return `${texte[3]}-${String(moisIndex).padStart(2, "0")}`;
  }

  // Repli : date standard (ISO, etc.), au cas où le format WordPress change un jour.
  const d = new Date(str);
  if (!isNaN(d.getTime())) return `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;

  const anneeMatch = str.match(/(\d{4})/);
  return anneeMatch ? `${anneeMatch[1]}-99` : "0000-99";
}

export function getMonthLabel(key: string): string {
  const [year, month] = key.split("-");
  const m = parseInt(month, 10);
  if (isNaN(m) || m < 0 || m > 11) return year;
  return `${MOIS_FR_LABEL[m]} ${year}`;
}
