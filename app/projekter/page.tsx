import type { Metadata } from "next";
import { loadProjects } from "../projects-data";
import Projects from "./projects";

const title = "Projekter, jeg udvikler | NeuroDevergents";
const description = "Projekter udviklet af Patrick Bennett og NeuroDevergents: WOBS, NEURO, NEURO Ring, Portfolio og PatrickOS. Se design, status og næste skridt.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projekter" },
  openGraph: { type: "website", url: "/projekter", title, description, locale: "da_DK", images: [{ url: "/assets/deling.jpg", width: 1200, height: 630, alt: "NeuroDevergents: Idéer skal mærkes." }] },
};

export default async function Page() {
  return <Projects projects={await loadProjects()} />;
}
