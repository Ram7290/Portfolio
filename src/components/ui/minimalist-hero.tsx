"use client";

import { useRef, type ComponentType, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type SocialIconComponent = ComponentType<{ className?: string }>;

// Define the props interface for type safety and reusability
interface MinimalistHeroProps {
  logoText: string;
  navLinks: { label: string; href: string }[];
  mainText: string;
  readMoreLink: string;
  readMoreLabel?: string;
  imageSrc: string;
  imageAlt: string;
  overlayText: {
    part1: string;
    part2: string;
  };
  socialLinks: { icon: SocialIconComponent; href: string }[];
  locationText: string;
  className?: string;
  containerClassName?: string;
  overlayClassName?: string;
  eyebrow?: string;
  status?: { label: string; active?: boolean };
  secondaryLink?: { label: string; href: string; external?: boolean };
  floatingTags?: string[];
  prominentActions?: boolean;
  visual?: ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&h=1000&q=80";

// Helper component for navigation links
const NavLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) => (
  <a
    href={href}
    className="text-sm font-medium tracking-widest text-foreground/60 transition-colors hover:text-foreground"
  >
    {children}
  </a>
);

// Helper component for social media icons
const SocialIcon = ({
  href,
  icon: Icon,
}: {
  href: string;
  icon: SocialIconComponent;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-foreground/60 transition-all duration-200 hover:-translate-y-0.5 hover:text-foreground"
  >
    <Icon className="h-5 w-5" />
  </a>
);

const TAG_DOTS = ["bg-primary", "bg-emerald-500", "bg-amber-400"];

// The main reusable Hero Section component
export const MinimalistHero = ({
  logoText,
  navLinks,
  mainText,
  readMoreLink,
  readMoreLabel = "Read More",
  imageSrc,
  imageAlt,
  overlayText,
  socialLinks,
  locationText,
  className,
  containerClassName = "max-w-7xl",
  overlayClassName,
  eyebrow,
  status,
  secondaryLink,
  floatingTags = [],
  prominentActions = false,
  visual,
  showHeader = true,
  showFooter = true,
}: MinimalistHeroProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: rootRef,
    offset: ["start start", "end start"],
  });
  const haloY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 50]);
  const chipTopY = useTransform(scrollYProgress, [0, 1], [0, -25]);
  const chipBottomY = useTransform(scrollYProgress, [0, 1], [0, 25]);

  const tags = floatingTags.slice(0, 2);

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex min-h-svh w-full flex-col items-center justify-between gap-6 overflow-hidden bg-background p-8 font-sans md:p-12",
        className,
      )}
    >
      {/* Header */}
      {showHeader ? (
        <header
          className={cn(
            "z-30 flex w-full items-center justify-between",
            containerClassName,
          )}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-xl font-bold tracking-wider"
          >
            {logoText}
          </motion.div>
          <div className="hidden items-center space-x-8 md:flex">
            {navLinks.map((link) => (
              <NavLink key={link.label} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </div>
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col space-y-1.5 md:hidden"
            aria-label="Open menu"
          >
            <span className="block h-0.5 w-6 bg-foreground"></span>
            <span className="block h-0.5 w-6 bg-foreground"></span>
            <span className="block h-0.5 w-5 bg-foreground"></span>
          </motion.button>
        </header>
      ) : null}

      {/* Main Content Area */}
      <div
        className={cn(
          "relative grid w-full flex-grow grid-cols-1 items-center gap-y-6 lg:grid-cols-3 lg:gap-y-0",
          containerClassName,
        )}
      >
        {/* Left Text Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="z-20 order-2 text-center lg:order-1 lg:text-left"
        >
          {status ? (
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full",
                  status.active === false
                    ? "bg-muted-foreground"
                    : "bg-emerald-500",
                )}
              />
              {status.label}
            </p>
          ) : null}
          {eyebrow ? (
            <p
              className={cn(
                "font-mono text-xs font-semibold tracking-[0.16em] text-primary uppercase",
                status && "mt-3.5",
              )}
            >
              {eyebrow}
            </p>
          ) : null}
          <p
            className={cn(
              "mx-auto max-w-xs text-[15px] leading-relaxed text-foreground/80 lg:mx-0 lg:max-w-[17rem] xl:max-w-[18rem]",
              (status || eyebrow) && "mt-3",
            )}
          >
            {mainText}
          </p>
          {prominentActions ? (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <a
                href={readMoreLink}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                {readMoreLabel}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              {secondaryLink ? (
                <a
                  href={secondaryLink.href}
                  target={secondaryLink.external ? "_blank" : undefined}
                  rel={
                    secondaryLink.external ? "noopener noreferrer" : undefined
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card/70 px-5 text-sm font-medium text-foreground backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-card"
                >
                  {secondaryLink.label}
                </a>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 lg:justify-start">
              <a
                href={readMoreLink}
                className="inline-block text-sm font-medium text-foreground underline decoration-from-font underline-offset-4 transition-colors hover:text-primary"
              >
                {readMoreLabel}
              </a>
              {secondaryLink ? (
                <a
                  href={secondaryLink.href}
                  target={secondaryLink.external ? "_blank" : undefined}
                  rel={
                    secondaryLink.external ? "noopener noreferrer" : undefined
                  }
                  className="inline-block text-sm font-medium text-foreground/60 underline decoration-transparent underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
                >
                  {secondaryLink.label}
                </a>
              ) : null}
            </div>
          )}
        </motion.div>

        {/* Center Visual with Halo */}
        <div className="relative order-1 flex h-[320px] items-center justify-center sm:h-[370px] lg:order-2 lg:h-full">
          <motion.div
            aria-hidden="true"
            style={reduceMotion ? undefined : { y: haloY }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="absolute size-[320px] rounded-full border border-foreground/[0.07] sm:size-[370px] lg:size-[350px] xl:size-[500px]" />
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
                delay: 0.1,
              }}
              className="absolute h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle_at_30%_25%,#ffe889_0%,#f6c63f_48%,#e4a812_100%)] shadow-[0_36px_90px_-30px_rgba(246,198,63,0.55)] ring-1 ring-black/5 sm:h-[320px] sm:w-[320px] lg:h-[300px] lg:w-[300px] xl:h-[440px] xl:w-[440px]"
            ></motion.div>
          </motion.div>

          <motion.div
            style={reduceMotion ? undefined : { y: visualY }}
            className="relative z-10 flex size-full items-center justify-center"
          >
            {visual ? (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.8,
                  ease: [0.22, 1, 0.36, 1],
                  delay: 0.25,
                }}
                className="flex size-full items-center justify-center"
              >
                {visual}
              </motion.div>
            ) : (
              <motion.img
                src={imageSrc}
                alt={imageAlt}
                className="relative z-10 h-[260px] w-auto max-w-none object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.26)] sm:h-[300px] lg:h-[280px] xl:h-[420px]"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                  delay: 0.25,
                }}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.onerror = null;
                  target.src = FALLBACK_IMAGE;
                }}
              />
            )}
          </motion.div>

          {tags.length > 0 ? (
            <div
              aria-hidden="true"
              className="pointer-events-none hidden xl:block"
            >
              {tags.map((tag, index) => (
                <motion.div
                  key={tag}
                  style={
                    reduceMotion
                      ? undefined
                      : { y: index === 0 ? chipTopY : chipBottomY }
                  }
                  className={cn(
                    "absolute z-20",
                    index === 0
                      ? "top-[17%] left-[-2%]"
                      : "right-[-2%] bottom-[17%]",
                  )}
                >
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.55 + index * 0.1 }}
                    className="flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-3 py-1.5 text-xs font-medium text-foreground shadow-card backdrop-blur-xl"
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        TAG_DOTS[index % TAG_DOTS.length],
                      )}
                    />
                    {tag}
                  </motion.span>
                </motion.div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Right Text */}
        <motion.div
          style={reduceMotion ? undefined : { y: headlineY }}
          className="z-20 order-3 flex items-center justify-center text-center lg:justify-start lg:pl-2 xl:pl-12"
        >
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className={cn(
              "text-6xl leading-[0.95] font-extrabold text-foreground sm:text-7xl md:text-8xl lg:text-8xl xl:text-9xl",
              overlayClassName,
            )}
          >
            {overlayText.part1}
            <br />
            {overlayText.part2}
          </motion.h1>
        </motion.div>
      </div>

      {/* Footer Elements */}
      {showFooter ? (
        <footer
          className={cn(
            "z-30 flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-between",
            containerClassName,
          )}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="flex items-center space-x-4"
          >
            {socialLinks.map((link, index) => (
              <SocialIcon key={index} href={link.href} icon={link.icon} />
            ))}
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="text-sm font-medium text-foreground/80"
          >
            {locationText}
          </motion.div>
        </footer>
      ) : null}
    </div>
  );
};

export default MinimalistHero;
