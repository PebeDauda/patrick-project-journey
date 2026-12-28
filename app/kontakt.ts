/** Patricks adresse til nye opgaver. Den vises på siden, i menuen og i bunden. */
export const MAIL = "NeuroDevergents.studio@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/patrick-b-aa508042";
const subjects = { site: { da: "Ny hjemmeside", en: "New website" }, project: { da: "Nyt projekt", en: "New project" } };
export const mailTo = (locale: "da" | "en", about: keyof typeof subjects = "site") => `mailto:${MAIL}?subject=${encodeURIComponent(subjects[about][locale])}`;
