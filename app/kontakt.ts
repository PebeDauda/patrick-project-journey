/** Patricks adresse til nye opgaver. Den vises på siden, i menuen og i bunden. */
export const MAIL = "NeuroDevergents.studio@gmail.com";
export const mailTo = (locale: "da" | "en") => `mailto:${MAIL}?subject=${encodeURIComponent(locale === "da" ? "Ny hjemmeside" : "New website")}`;
