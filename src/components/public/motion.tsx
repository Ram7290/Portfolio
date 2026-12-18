"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

/**
 * Minimal motion helper. Content is always visible (never opacity: 0) and
 * only nudges into place on scroll, so pages render instantly on the server
 * and feel calm rather than animated for the sake of it.
 */

const fadeUp: Variants = {
  hidden: { y: 14 },
  visible: { y: 0 },
};

export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const reduceMotion = useReducedMotion();
  const MotionTag = motion[as];

  return (
    <MotionTag
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, margin: "-48px" }}
      variants={fadeUp}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </MotionTag>
  );
}

/**
 * Consistent section header: numbered eyebrow, title, optional description
 * and an optional action aligned to the right.
 */
export function EditorialHeader({
  number,
  eyebrow,
  title,
  description,
  action,
}: {
  number: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Reveal>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.12em] text-primary uppercase">
            <span>{number}</span>
            <span aria-hidden="true" className="text-muted-foreground/50">
              /
            </span>
            <span className="text-muted-foreground">{eyebrow}</span>
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-[2.1rem] lg:leading-tight">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted-foreground text-pretty">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </Reveal>
  );
}

/**
 * Page masthead used at the top of interior pages.
 */
export function PageHeader({
  label,
  title,
  description,
  meta,
}: {
  label: string;
  title: string;
  description?: string;
  meta?: string;
}) {
  return (
    <Reveal>
      <header className="border-b border-border pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs font-medium tracking-[0.12em] text-primary uppercase">
            {label}
          </p>
          {meta ? (
            <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
              {meta}
            </p>
          ) : null}
        </div>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
            {description}
          </p>
        ) : null}
      </header>
    </Reveal>
  );
}
