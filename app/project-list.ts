import snapshot from "../content/projects.json";
import type { Locale, Project } from "./types";

/** Alfabetisk rækkefølge på forsiden, i menuen og på projektsiden. Portfolio er en hjemmeside og står kun dér. */
export const projectOrder = ["neuro", "neuro-ring", "patrickos", "wobs"];

export function projectList(locale: Locale, projects: Project[] = []) {
  const source = projects.length ? projects : (snapshot as Project[]).filter((project) => project.locale === locale);
  return source
    .filter((project) => projectOrder.includes(project.id))
    .sort((a, b) => projectOrder.indexOf(a.id) - projectOrder.indexOf(b.id));
}
