/* eslint-disable @next/next/no-html-link-for-pages -- fuld indlæsning giver browserens egen bløde overgang mellem siderne */
import { Arrow } from "../journey-experience";
import { projectList } from "../project-list";
import type { Locale, Project } from "../types";
import HireLine from "./hire-line";
import ProjectScreen from "./project-screen";
import ShowcaseSection from "./showcase-section";

export default function ProjectsSection({ locale, projects }: { locale: Locale; projects?: Project[] }) {
  const da = locale === "da", items = projectList(locale, projects);
  return (
    <ShowcaseSection id="projects" title={da ? "Projekter" : "Projects"}
      intro={da ? "Apps og værktøjer, jeg udvikler ved siden af hjemmesiderne." : "Apps and tools I develop alongside the websites."}
      legend={da ? "Vælg et projekt" : "Choose a project"}
      items={items.map((project) => ({
        key: project.id, name: `${project.title} · ${project.status}`, title: project.title, text: project.summary,
        screen: (active) => <ProjectScreen id={project.id} locale={locale} active={active} />,
      }))}
      links={(selected) => <>
        <a href="/projekter">{da ? "Se alle projekter" : "See all projects"}<Arrow /></a>
        <a href={`/projekter#${items[selected].id}`}>{da ? "Gå til" : "Go to"} {items[selected].title}<Arrow /></a>
        <HireLine locale={locale} about="project" />
      </>} />
  );
}
