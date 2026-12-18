"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { useState } from "react";

import { Reveal } from "@/components/public/motion";
import { GitHubIcon } from "@/components/public/brand-icons";
import type { Project, ProjectCategory } from "@/types/portfolio";

const FILTERS: Array<{ value: ProjectCategory | "All"; label: string }> = [
  { value: "All", label: "All" },
  { value: "Full Stack", label: "Full Stack" },
  { value: "Frontend", label: "Frontend" },
  { value: "Backend", label: "Backend" },
  { value: "Other", label: "Other" },
];

function ProjectCover({ project }: { project: Project }) {
  if (project.thumbnailUrl) {
    return (
      <Image
        src={project.thumbnailUrl}
        alt={`${project.title} thumbnail`}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex size-full min-h-[180px] items-center justify-center"
    >
      <span className="font-mono text-4xl font-semibold tracking-tight text-foreground/15">
        {project.title.slice(0, 2).toUpperCase()}
      </span>
    </div>
  );
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectCategory | "All">("All");

  const visible =
    filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" aria-label="Projects" className="scroll-mt-20">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTERS.map(({ value, label }) => {
              const active = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(value)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm shadow-primary/25"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/20 hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Showing {visible.length} of {projects.length}
          </p>
        </div>
      </Reveal>

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((project, i) => (
          <Reveal as="li" key={project.slug} delay={Math.min(i * 0.04, 0.12)}>
            <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-foreground/20 hover:shadow-card-hover">
              <Link
                href={`/projects/${project.slug}`}
                aria-label={`Open project: ${project.title}`}
                className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-muted"
              >
                <ProjectCover project={project} />
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-primary">
                    {project.category}
                  </span>
                  {project.featured ? (
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      Featured
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-2 text-lg font-semibold tracking-tight text-balance">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="transition-colors hover:text-primary"
                  >
                    {project.title}
                  </Link>
                </h3>

                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {project.shortDescription}
                </p>

                {project.technologies.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {tech}
                      </li>
                    ))}
                    {project.technologies.length > 4 ? (
                      <li className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground">
                        +{project.technologies.length - 4}
                      </li>
                    ) : null}
                  </ul>
                ) : null}

                <div className="mt-5 flex items-center justify-between gap-4 border-t border-border pt-4">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    View details
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <span className="flex items-center gap-1">
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} on GitHub`}
                        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        <GitHubIcon className="size-4" />
                      </a>
                    ) : null}
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} live demo`}
                        className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    ) : null}
                  </span>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>

      {visible.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-foreground">
          No projects in this category yet.
        </p>
      ) : null}
    </section>
  );
}
