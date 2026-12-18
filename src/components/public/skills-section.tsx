import { Braces, Database, Server, Wrench } from "lucide-react";

import { EditorialHeader, Reveal } from "@/components/public/motion";
import type { Skill, SkillCategory } from "@/types/portfolio";

const CATEGORY_META: Record<
  SkillCategory,
  { icon: typeof Server; blurb: string }
> = {
  Frontend: { icon: Braces, blurb: "Interfaces users enjoy" },
  Backend: { icon: Server, blurb: "APIs & server logic" },
  Databases: { icon: Database, blurb: "Data that scales with the app" },
  Tools: { icon: Wrench, blurb: "The daily workflow" },
};

export function SkillsSection({
  skills,
  number = "02",
}: {
  skills: Skill[];
  number?: string;
}) {
  const categories = Object.keys(CATEGORY_META) as SkillCategory[];

  return (
    <section id="skills" aria-label="Skills" className="scroll-mt-24">
      <EditorialHeader
        number={number}
        eyebrow="Skills"
        title="Skills & technologies"
        description="A practical toolkit built across the stack — chosen for shipping real products, not résumé padding."
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {categories.map((category, ci) => {
          const items = skills.filter((s) => s.category === category);
          if (items.length === 0) return null;
          const { icon: Icon, blurb } = CATEGORY_META[category];

          return (
            <Reveal key={category} delay={Math.min(ci * 0.04, 0.12)}>
              <div className="h-full rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:border-foreground/15 hover:shadow-card-hover">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold tracking-tight">
                      {category}
                    </h3>
                    <p className="text-xs text-muted-foreground">{blurb}</p>
                  </div>
                </div>

                <ul className="mt-4 divide-y divide-border/70">
                  {items.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between gap-4 py-2.5"
                    >
                      <span className="text-sm font-medium">{skill.name}</span>
                      {skill.proficiency ? (
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {skill.proficiency}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
