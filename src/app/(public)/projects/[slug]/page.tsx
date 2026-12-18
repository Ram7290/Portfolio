import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/public/motion";
import { GitHubIcon } from "@/components/public/brand-icons";
import { getProjectBySlug, getProjects } from "@/lib/content";
import { placeholderProjects } from "@/lib/placeholder-data";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getProjects();
  const slugs = projects.map((p) => ({ slug: p.slug }));
  // build must not depend on a reachable database
  return slugs.length > 0
    ? slugs
    : placeholderProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.shortDescription,
    openGraph: {
      title: project.title,
      description: project.shortDescription,
      images: project.thumbnailUrl ? [project.thumbnailUrl] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const all = await getProjects();
  const others = all.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All projects
      </Link>

      <Reveal className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="rounded-md">
            {project.category}
          </Badge>
          {project.featured ? (
            <Badge className="rounded-md bg-primary/10 text-primary hover:bg-primary/10">
              Featured
            </Badge>
          ) : null}
        </div>

        <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
          {project.shortDescription}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.liveUrl ? (
            <Button asChild className="h-10 px-4">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink data-icon="inline-start" />
                Live Demo
              </a>
            </Button>
          ) : null}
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
        </div>
      </Reveal>

      <Reveal delay={0.06} className="mt-10">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-muted shadow-card">
          {project.thumbnailUrl ? (
            <Image
              src={project.thumbnailUrl}
              alt={`${project.title} thumbnail`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex size-full flex-col items-center justify-center gap-3 p-6"
            >
              <span className="font-mono text-5xl font-semibold tracking-tight text-foreground/15 sm:text-6xl">
                {project.title.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-sm text-muted-foreground">
                {project.technologies[0] ?? project.category}
              </span>
            </div>
          )}
        </div>
      </Reveal>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-12">
        <div className="space-y-8">
          <Reveal>
            <section aria-label="Overview">
              <h2 className="text-xl font-semibold tracking-tight">Overview</h2>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">
                {project.description}
              </p>
            </section>
          </Reveal>

          {project.problem ? (
            <Reveal>
              <section aria-label="The problem">
                <h2 className="text-xl font-semibold tracking-tight">
                  The problem
                </h2>
                <p className="mt-3 leading-7 text-muted-foreground text-pretty">
                  {project.problem}
                </p>
              </section>
            </Reveal>
          ) : null}

          {project.solution ? (
            <Reveal>
              <section aria-label="The solution">
                <h2 className="text-xl font-semibold tracking-tight">
                  The solution
                </h2>
                <p className="mt-3 leading-7 text-muted-foreground text-pretty">
                  {project.solution}
                </p>
              </section>
            </Reveal>
          ) : null}

          {project.features.length > 0 ? (
            <Reveal>
              <section aria-label="Features">
                <h2 className="text-xl font-semibold tracking-tight">
                  Features
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {project.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex gap-3 text-[15px] leading-6 text-muted-foreground"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ) : null}

          {project.challenges ? (
            <Reveal>
              <section aria-label="Challenges">
                <h2 className="text-xl font-semibold tracking-tight">
                  Challenges
                </h2>
                <p className="mt-3 leading-7 text-muted-foreground text-pretty">
                  {project.challenges}
                </p>
              </section>
            </Reveal>
          ) : null}

          {project.results ? (
            <Reveal>
              <section aria-label="Results">
                <h2 className="text-xl font-semibold tracking-tight">
                  Results
                </h2>
                <p className="mt-3 leading-7 text-muted-foreground text-pretty">
                  {project.results}
                </p>
              </section>
            </Reveal>
          ) : null}
        </div>

        <aside
          aria-label="Project details"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <Reveal delay={0.08}>
            <div className="rounded-xl border border-border bg-card/90 p-6 shadow-card backdrop-blur-xl">
              <h2 className="text-sm font-semibold tracking-tight">
                Project details
              </h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Category
                  </dt>
                  <dd className="mt-1 font-medium">{project.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Status
                  </dt>
                  <dd className="mt-1 flex items-center gap-2 font-medium">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-emerald-500"
                    />
                    {project.liveUrl ? "Live" : "In development"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Tech stack
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </aside>
      </div>

      {others.length > 0 ? (
        <div className="mt-16 border-t border-border pt-10">
          <h2 className="text-xl font-semibold tracking-tight">
            More projects
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {others.map((p) => (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}`}
                className="group rounded-xl border border-border bg-card p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-card-hover"
              >
                <p className="text-[15px] font-semibold tracking-tight transition-colors group-hover:text-primary">
                  {p.title}
                </p>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {p.shortDescription}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  View project
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
