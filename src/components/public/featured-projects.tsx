import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EditorialHeader, Reveal } from "@/components/public/motion";
import { GitHubIcon } from "@/components/public/brand-icons";
import type { Project } from "@/types/portfolio";

function ProjectCover({ project }: { project: Project }) {
  if (project.thumbnailUrl) {
    return (
      <Image
        src={project.thumbnailUrl}
        alt={`${project.title} thumbnail`}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="flex size-full min-h-[240px] flex-col items-center justify-center gap-2 p-6">
      <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {project.category}
      </span>
      <span className="font-mono text-5xl font-semibold tracking-tight text-foreground/15">
        {project.title.slice(0, 2).toUpperCase()}
      </span>
    </div>
  );
}

export function FeaturedProjects({
  projects,
  number = "04",
}: {
  projects: Project[];
  number?: string;
}) {
  if (projects.length === 0) return null;

  return (
    <section
      id="featured"
      aria-label="Featured projects"
      className="scroll-mt-24"
    >
      <EditorialHeader
        number={number}
        eyebrow="Selected work"
        title="Featured projects"
        action={
          <Button asChild variant="ghost" size="sm" className="h-9 px-3">
            <Link href="/projects">
              View all projects
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        }
      />

      <div className="mt-8 space-y-6 lg:mt-10">
        {projects.map((project, i) => {
          const flip = i % 2 === 1;
          return (
            <Reveal key={project.slug} delay={Math.min(i * 0.04, 0.1)}>
              <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-foreground/15 hover:shadow-card-hover">
                <div className="grid lg:grid-cols-2">
                  <div
                    className={`flex flex-col justify-center p-6 sm:p-8 lg:p-10 ${
                      flip ? "lg:order-2" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-foreground/80">
                        {project.category}
                      </span>
                      {project.featured ? (
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          Featured
                        </span>
                      ) : null}
                      <span className="font-mono text-xs text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="transition-colors hover:text-primary"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground text-pretty">
                      {project.shortDescription}
                    </p>

                    {project.technologies.length > 0 ? (
                      <ul className="mt-5 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 6).map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground"
                          >
                            {tech}
                          </li>
                        ))}
                        {project.technologies.length > 6 ? (
                          <li className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground">
                            +{project.technologies.length - 6}
                          </li>
                        ) : null}
                      </ul>
                    ) : null}

                    <div className="mt-7 flex flex-wrap items-center gap-2.5">
                      <Button asChild className="h-10 px-4">
                        <Link href={`/projects/${project.slug}`}>
                          Read case study
                          <ArrowUpRight data-icon="inline-end" />
                        </Link>
                      </Button>
                      {project.githubUrl ? (
                        <Button asChild variant="outline" className="h-10 px-4">
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <GitHubIcon className="size-4" />
                            GitHub
                          </a>
                        </Button>
                      ) : null}
                      {project.liveUrl ? (
                        <Button asChild variant="outline" className="h-10 px-4">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="size-4" />
                            Live Demo
                          </a>
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <Link
                    href={`/projects/${project.slug}`}
                    aria-label={`Open project: ${project.title}`}
                    className={`relative block min-h-[260px] overflow-hidden border-t border-border bg-muted lg:h-full lg:border-t-0 ${
                      flip
                        ? "lg:order-1 lg:border-r"
                        : "lg:border-l"
                    }`}
                  >
                    <ProjectCover project={project} />
                  </Link>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
