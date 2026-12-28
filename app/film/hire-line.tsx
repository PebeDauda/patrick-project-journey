import { MAIL, mailTo } from "../kontakt";
import type { Locale } from "../types";

/** Spørgsmålet om at hyre Patrick. Står under både hjemmesider og projekter. */
export default function HireLine({ locale, about }: { locale: Locale; about: "site" | "project" }) {
  return <p>{locale === "da" ? "Vil du hyre mig? Fortæl kort om dit projekt på" : "Want to hire me? Tell me briefly about your project at"} <a href={mailTo(locale, about)}>{MAIL}</a></p>;
}
