import Link from "next/link";
import { ArrowRight, Download, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/public/motion";
import { Parallax } from "@/components/public/parallax";

export function ResumeCta({
  resumeUrl,
  enabled,
  heading = "Want to know more about my experience?",
  body = "Grab a copy of my résumé for a detailed breakdown of my skills, work, and education.",
}: {
  resumeUrl: string;
  enabled: boolean;
  heading?: string;
  body?: string;
}) {
  return (
    <section aria-label="Resume" className="scroll-mt-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card sm:p-10">
          {/* Soft accent glow drifting behind the card content */}
          <Parallax
            distance={18}
            className="pointer-events-none absolute -top-24 -right-16 -z-0"
          >
            <div className="size-64 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
          </Parallax>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
                <FileText className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                {heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">
                {body}
              </p>
            </div>
            <div className="shrink-0">
              {enabled && resumeUrl ? (
                <Button
                  asChild
                  size="lg"
                  className="h-11 px-5 shadow-sm shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30"
                >
                  <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                    <Download data-icon="inline-start" />
                    Download Resume
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 bg-card/80 px-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card"
                >
                  <Link href="/contact">
                    Get in touch
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
