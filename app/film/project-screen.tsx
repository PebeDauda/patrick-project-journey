/* eslint-disable @next/next/no-img-element */
import type { Locale } from "../types";
import Klip from "./klip";

const roles = ["Research Analyst", "Business Strategist", "Creative Director", "AI Engineer", "Project Manager"];
const phones = ["idag", "forside", "moenstre"];

/** Det levende billede af et projekt. Bruges på forsiden og i menuen. */
export default function ProjectScreen({ id, locale, active }: { id: string; locale: Locale; active: boolean }) {
  if (id === "neuro-ring") return (
    <div className="ring-screen">
      {phones.map((name) => <img key={name} src={`/assets/projects/neuro-ring-${name}.webp`} alt="" width={1206} height={2622} loading="lazy" />)}
    </div>
  );
  if (id === "patrickos") return (
    <div className="os-screen">
      <strong><img src="/assets/patrickos-brain-clean.webp" alt="" width={90} height={90} />PatrickOS</strong>
      <em>{locale === "da" ? "Fra mission til handling" : "From mission to action"}</em>
      <b>Chief of Staff</b>
      <p>{roles.map((role) => <span key={role}>{role}</span>)}</p>
    </div>
  );
  return <Klip site={id} active={active} />;
}
