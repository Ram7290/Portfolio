import { EditorialHeader, Reveal } from "@/components/public/motion";
import type { Experience } from "@/types/portfolio";

function formatMonth(value: string | null): string {
  if (!value) return "Present";
  const [y, m] = value.split("-").map(Number);
  if (!y || !m) return value;
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export function ExperienceSection({
  items,
  number = "03",
}: {
  items: Experience[];
  number?: string;
}) {
  return (
    <section id="experience" aria-label="Experience" className="scroll-mt-24">
      <EditorialHeader
        number={number}
        eyebrow="Experience"
        title="Where I've worked"
        description="Roles and responsibilities that shaped how I build software."
      />

      <ol className="mt-10 space-y-5">
        {items.map((exp, i) => (
          <li key={i}>
            <Reveal delay={Math.min(i * 0.04, 0.12)}>
              <article className="rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-card-hover sm:p-7">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
                      {exp.role}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-primary">
                      {exp.company}
                      {exp.location ? (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          · {exp.location}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="rounded-md border border-border bg-secondary/60 px-2 py-1 font-mono text-xs text-muted-foreground">
                      {formatMonth(exp.startDate)} —{" "}
                      {exp.current
                        ? "Present"
                        : formatMonth(exp.endDate ?? null)}
                    </span>
                    {exp.current ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-emerald-500"
                        />
                        Current
                      </span>
                    ) : null}
                  </div>
                </div>

                {exp.description ? (
                  <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground text-pretty">
                    {exp.description}
                  </p>
                ) : null}

                {exp.responsibilities.length > 0 ? (
                  <ul className="mt-4 max-w-3xl space-y-2">
                    {exp.responsibilities.map((r, ri) => (
                      <li
                        key={ri}
                        className="flex gap-3 text-sm leading-6 text-muted-foreground"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/70"
                        />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {exp.technologies.length > 0 ? (
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {exp.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
