import snapshot from "../content/projects.json";
import type { Locale, Project } from "./types";

/** Rækkefølgen på forsiden, i menuen og på projektsiden. */
export const projectOrder = ["wobs", "neuro", "neuro-ring", "portfolio", "patrickos"];

export function projectList(locale: Locale, projects: Project[] = []) {
  const source = projects.length ? projects : (snapshot as Project[]).filter((project) => project.locale === locale);
  return source
    .filter((project) => projectOrder.includes(project.id))
    .sort((a, b) => projectOrder.indexOf(a.id) - projectOrder.indexOf(b.id));
}
