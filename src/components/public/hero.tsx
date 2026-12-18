import type { ComponentType, CSSProperties, SVGProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Globe, Mail, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  GitHubIcon,
  LinkedInIcon,
  XSocialIcon,
} from "@/components/public/brand-icons";
import { Parallax } from "@/components/public/parallax";
import type { Profile, Skill, SocialLinkItem } from "@/types/portfolio";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const PLATFORM_ICONS: Record<string, IconComponent> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  x: XSocialIcon,
  twitter: XSocialIcon,
  email: Mail,
  mail: Mail,
};

const PREFERRED_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "MongoDB",
];

const rise = (delay: number): CSSProperties => ({
  animationDelay: `${delay}ms`,
});

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  return (parts[0][0] + (last[0] ?? "")).toUpperCase();
}

export function Hero({
  profile,
  socialLinks,
  resumeUrl,
  skills = [],
}: {
  profile: Profile;
  socialLinks: SocialLinkItem[];
  resumeUrl: string;
  skills?: Skill[];
}) {
  const firstName = profile.name.trim().split(/\s+/)[0] || profile.name;
  const initials = initialsOf(profile.name);

  const isDefaultCutout = profile.imageUrl === "/Ram.png";
  const portraitSrc = isDefaultCutout
    ? "/Ram-grayscale.png"
    : (profile.imageUrl ?? null);

  const socials = socialLinks.map((link) => ({
    icon: PLATFORM_ICONS[link.platform.toLowerCase()] ?? Globe,
    href: link.url,
    isMail: link.url.startsWith("mailto:"),
    label: link.platform,
  }));

  const byName = new Map(skills.map((skill) => [skill.name, skill]));
  const coreStack = [
    ...PREFERRED_STACK.map((name) => byName.get(name)).filter(
      (skill): skill is Skill => Boolean(skill),
    ),
    ...skills.filter((skill) => !PREFERRED_STACK.includes(skill.name)),
  ]
    .slice(0, 5)
    .map((skill) => skill.name);

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative isolate overflow-hidden"
    >
      {/* Subtle gridded backdrop with parallax drift */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <Parallax distance={18} className="absolute inset-0">
          <div className="absolute inset-0 bg-grid-fade opacity-80 dark:opacity-60" />
        </Parallax>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-16 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14">
          {/* Value proposition */}
          <div className="min-w-0 lg:col-span-7">
            <div
              style={rise(40)}
              className="animate-rise inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur motion-reduce:animate-none"
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${
                  profile.available ? "bg-emerald-500" : "bg-muted-foreground"
                }`}
              />
              {profile.available
                ? profile.availabilityLabel || "Open to opportunities"
                : "Currently booked"}
            </div>

            <p
              style={rise(100)}
              className="animate-rise mt-5 font-mono text-xs font-semibold tracking-[0.16em] text-primary uppercase motion-reduce:animate-none"
            >
              {profile.role}
            </p>

            <h1
              style={rise(160)}
              className="animate-rise mt-3 max-w-2xl text-4xl leading-[1.08] font-semibold tracking-tight text-balance motion-reduce:animate-none sm:text-5xl lg:text-[2.75rem] xl:text-[3.15rem]"
            >
              Hi, I&rsquo;m {firstName}. I build{" "}
              <span className="text-primary">fast, reliable</span> web products
              end to end.
            </h1>

            <p
              style={rise(220)}
              className="animate-rise mt-5 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty motion-reduce:animate-none sm:text-lg"
            >
              {profile.tagline}
            </p>

            <div
              style={rise(280)}
              className="animate-rise mt-8 flex flex-wrap items-center gap-3 motion-reduce:animate-none"
            >
              <Button
                asChild
                size="lg"
                className="h-11 px-5 shadow-sm shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/30"
              >
                <Link href="/projects">
                  View Projects
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              {resumeUrl ? (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-11 bg-card/80 px-5 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-card hover:shadow-card"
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
                  className="h-11 bg-card/80 px-5 backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-card hover:shadow-card"
                >
                  <Link href="/contact">
                    <Mail data-icon="inline-start" />
                    Contact Me
                  </Link>
                </Button>
              )}
            </div>

            {profile.stats.length > 0 ? (
              <dl
                style={rise(340)}
                className="animate-rise mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 motion-reduce:animate-none sm:grid-cols-4"
              >
                {profile.stats.slice(0, 4).map((stat) => (
                  <div key={stat.label}>
                    <dd className="font-display text-2xl font-bold tracking-tight">
                      {stat.value}
                    </dd>
                    <dt className="mt-1 text-xs leading-snug text-muted-foreground">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          {/* Portrait panel with a restrained gold accent */}
          <div className="min-w-0 lg:col-span-5">
            <Parallax
              distance={14}
              className="mx-auto w-full max-w-[360px] min-w-0 lg:mr-0 lg:ml-auto lg:max-w-[380px] xl:max-w-[400px]"
            >
              <div
                style={rise(200)}
                className="animate-rise rounded-[1.75rem] border border-border bg-card/80 p-2.5 shadow-card backdrop-blur-xl motion-reduce:animate-none"
              >
                <div className="relative aspect-[5/6] overflow-hidden rounded-[1.35rem] border border-border/70 bg-secondary/50">
                  {/* Ambient panel background */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_55%),radial-gradient(circle_at_50%_90%,rgba(246,198,63,0.18),transparent_62%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-grid-fade opacity-70 dark:opacity-50"
                  />

                  {/* Gold halo accent + orbit ring */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[5%] left-1/2 size-[68%] -translate-x-1/2 rounded-full border border-amber-400/30"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-[13%] left-1/2 size-[54%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffe889_0%,#f6c63f_50%,#e4a812_100%)] shadow-[0_24px_60px_-24px_rgba(246,198,63,0.55)] ring-1 ring-black/5"
                  />

                  {/* Portrait — grayscale cutout stays permanent */}
                  {portraitSrc ? (
                    <Image
                      src={portraitSrc}
                      alt={`${profile.name} — portrait`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 360px, 400px"
                      className={
                        isDefaultCutout
                          ? "relative z-10 object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.32)]"
                          : "relative z-10 object-cover object-[50%_22%]"
                      }
                    />
                  ) : (
                    <div className="relative z-10 flex size-full items-center justify-center">
                      <span className="font-display flex size-24 items-center justify-center rounded-2xl bg-primary/10 font-mono text-2xl font-semibold text-primary ring-1 ring-primary/20">
                        {initials}
                      </span>
                    </div>
                  )}
                </div>

                <div className="px-3 pt-4 pb-2">
                  {coreStack.length > 0 ? (
                    <>
                      <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                        Core stack
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {coreStack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md border border-border bg-background/50 px-2 py-0.5 text-xs text-foreground/80"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}

                  <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-border pt-3">
                    {socials.length > 0 ? (
                      <ul
                        className="flex items-center gap-1.5"
                        aria-label="Social links"
                      >
                        {socials.map((link) => {
                          const Icon = link.icon;
                          return (
                            <li key={`${link.label}-${link.href}`}>
                              <a
                                href={link.href}
                                target={link.isMail ? undefined : "_blank"}
                                rel={
                                  link.isMail
                                    ? undefined
                                    : "noopener noreferrer"
                                }
                                aria-label={
                                  link.isMail
                                    ? "Send an email"
                                    : `${link.label} profile`
                                }
                                className="flex size-8 items-center justify-center rounded-lg border border-border bg-background/50 text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground"
                              >
                                <Icon className="size-4" />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <span />
                    )}
                    <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                      <span className="truncate">
                        {profile.location || "Remote"}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}
