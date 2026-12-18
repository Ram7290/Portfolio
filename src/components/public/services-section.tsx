import {
  Database,
  Layers,
  Palette,
  Rocket,
  Server,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { EditorialHeader, Reveal } from "@/components/public/motion";
import type { Service } from "@/types/portfolio";

const SERVICE_ICONS: Record<string, LucideIcon> = {
  layers: Layers,
  palette: Palette,
  server: Server,
  database: Database,
  rocket: Rocket,
  wrench: Wrench,
  sparkles: Sparkles,
};

export function ServicesSection({
  services,
  number = "05",
}: {
  services: Service[];
  number?: string;
}) {
  return (
    <section id="services" aria-label="Services" className="scroll-mt-24">
      <EditorialHeader
        number={number}
        eyebrow="Services"
        title="What I can help with"
        description="From a landing page to a full product — services scoped to real needs."
      />

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => {
          const Icon = SERVICE_ICONS[service.icon] ?? Sparkles;
          return (
            <Reveal key={service.title} delay={Math.min(i * 0.03, 0.12)}>
              <div className="h-full rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-card-hover">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold tracking-tight">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
