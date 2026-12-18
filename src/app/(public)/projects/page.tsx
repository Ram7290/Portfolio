import type { Metadata } from "next";

import { ProjectsSection } from "@/components/public/projects-section";
import { PageHeader } from "@/components/public/motion";
import { getProjects, getSiteConfig } from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "Projects",
    description: `Projects by ${config.name} — full stack applications, APIs, and interfaces.`,
  };
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <PageHeader
        label="Projects"
        meta={`${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
        title="Projects & case studies"
        description="A mix of full stack apps, APIs, and interface work — each with its own constraints and lessons."
      />
      <div className="mt-8 lg:mt-10">
        <ProjectsSection projects={projects} />
      </div>
    </div>
  );
}
