"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Thin scroll-progress line pinned to the very top of the viewport.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-primary"
    />
  );
}

/**
 * Full-page ambient light layer. Two very soft radial pools drift at
 * different speeds while scrolling, adding depth without competing with
 * content. Sits behind everything and ignores pointer events.
 */
export function AmbientBackground() {
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();
  const yPrimary = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const ySecondary = useTransform(scrollYProgress, [0, 1], [0, 160]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        style={reduceMotion ? undefined : { y: yPrimary }}
        className="absolute -top-48 right-[-12%] size-[34rem] rounded-full bg-primary/[0.07] blur-[120px] dark:bg-primary/[0.11]"
      />
      <motion.div
        style={reduceMotion ? undefined : { y: ySecondary }}
        className="absolute top-[48%] left-[-16%] size-[30rem] rounded-full bg-indigo-500/[0.05] blur-[120px] dark:bg-indigo-400/[0.07]"
      />
    </div>
  );
}

/**
 * Translates its children gently as they move through the viewport.
 * `distance` is the maximum travel in pixels in each direction.
 */
export function Parallax({
  children,
  className,
  distance = 16,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
