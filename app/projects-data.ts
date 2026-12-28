import projectsContent from "../content/projects.json";
import type {Locale, Project} from "./types";
import {sanityFetch} from "./sanity/live";
import {projectsQuery} from "./sanity/queries";

// Sitet bruger ikke semikolon. Står der ét i Sanity, vises det som to sætninger.
const tidy = <T,>(value: T): T =>
  JSON.parse(JSON.stringify(value).replace(/; (\p{Ll})/gu, (_, letter: string) => `. ${letter.toUpperCase()}`));

const byLocale = (projects: Project[]): Record<Locale, Project[]> => ({
  da: projects.filter((project) => project.locale === "da"),
  en: projects.filter((project) => project.locale === "en"),
});

// Delvise data er værre end ingen data: så hellere falde tilbage til det
// indbyggede indhold end vise en oversigt med huller i.
const visibleProjectIds = ["neuro", "wobs", "portfolio", "patrickos"];
// Projekter, der endnu ikke er oprettet i Sanity, hentes herfra. Så snart de findes
// i Sanity på et sprog, bruges den udgave.
const localProjects = (projectsContent as Project[]).filter(project => !visibleProjectIds.includes(project.id));
const withLocal = (projects: Project[]) => [
  ...projects,
  ...localProjects.filter(local => !projects.some(project => project.id === local.id && project.locale === local.locale)),
];
const knownIds = [...visibleProjectIds, ...localProjects.map(project => project.id)];
const isComplete = (data: Record<Locale, Project[]>) =>
  (["da", "en"] as Locale[]).every(locale =>
    visibleProjectIds.every(id => data[locale].some(project => project.id === id)),
  );

export async function loadProjects(): Promise<Record<Locale, Project[]>> {
  if (process.env.JOURNEY_REVIEW === "1") return byLocale(projectsContent as Project[]);
  try {
    const {data} = await sanityFetch({query: projectsQuery});
    if (Array.isArray(data)) {
      const fromSanity = byLocale(withLocal((data as Project[]).filter(project => knownIds.includes(project.id))));
      if (isComplete(fromSanity)) return tidy(fromSanity);
    }
  } catch {
    // Sanity utilgængelig — falder igennem til det indbyggede indhold nedenfor.
  }

  return byLocale(projectsContent as Project[]);
}
