import { GraduationCap } from "lucide-react";

import { EditorialHeader, Reveal } from "@/components/public/motion";
import type { Education } from "@/types/portfolio";

export function EducationSection({
  items,
  number = "06",
}: {
  items: Education[];
  number?: string;
}) {
  return (
    <section id="education" aria-label="Education" className="scroll-mt-24">
      <EditorialHeader
        number={number}
        eyebrow="Education"
        title="Academic background"
        description="Where the foundations were built."
      />

      <ol className="mt-10 space-y-5">
        {items.map((edu, i) => (
          <li key={i}>
            <Reveal delay={Math.min(i * 0.04, 0.12)}>
              <article className="rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-card-hover sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <GraduationCap className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-primary">
                        {edu.institution}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 self-start rounded-md border border-border bg-secondary/60 px-2 py-1 font-mono text-xs text-muted-foreground">
                    {edu.startYear} — {edu.endYear ?? "Present"}
                  </span>
                </div>
                {edu.description ? (
                  <p className="mt-4 max-w-3xl text-sm leading-6 text-muted-foreground text-pretty">
                    {edu.description}
                  </p>
                ) : null}
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
