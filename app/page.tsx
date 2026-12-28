import Journey from "./journey";
import {loadProjects} from "./projects-data";

export default async function Home() {
  return <Journey projects={await loadProjects()} />;
}
