import type { ComponentType, SVGProps } from "react";
import Link from "next/link";
import { Globe, Mail } from "lucide-react";

import {
  GitHubIcon,
  LinkedInIcon,
  XSocialIcon,
} from "@/components/public/brand-icons";
import {
  navItems,
  siteConfig as fallbackSiteConfig,
  type SiteConfig,
} from "@/lib/data";
import type { SocialLinkItem } from "@/types/portfolio";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const PLATFORM_ICONS: Record<string, IconComponent> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  x: XSocialIcon,
  twitter: XSocialIcon,
  email: Mail,
  mail: Mail,
};

export function SiteFooter({
  config = fallbackSiteConfig,
  socialLinks = [],
}: {
  config?: SiteConfig;
  socialLinks?: SocialLinkItem[];
}) {
  const year = new Date().getFullYear();

  // Keep the mail link even when the admin hasn't added an Email social link.
  const links = socialLinks.some((l) => l.url.startsWith("mailto:"))
    ? socialLinks
    : [
        ...socialLinks,
        ...(config.email
          ? [
              {
                platform: "Email",
                url: `mailto:${config.email}`,
                order: socialLinks.length + 1,
                active: true,
              },
            ]
          : []),
      ];

  const available = config.availability.open;

  return (
    <footer className="border-t border-border bg-card/40">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary font-mono text-xs font-semibold text-primary-foreground shadow-sm shadow-primary/25">
                {config.initials}
              </span>
              <span className="font-display text-[15px] font-bold tracking-tight">
                {config.name}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {config.role}
              {config.location ? ` · ${config.location}` : ""}
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${
                  available ? "bg-emerald-500" : "bg-muted-foreground"
                }`}
              />
              {available
                ? config.availability.label || "Open to opportunities"
                : "Currently booked"}
            </p>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Navigation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Home
                </Link>
              </li>
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Connect
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {links.map((link) => {
                const isMail = link.url.startsWith("mailto:");
                const Icon = PLATFORM_ICONS[link.platform.toLowerCase()] ?? Globe;
                const label =
                  link.platform.toLowerCase() === "email"
                    ? "Email"
                    : link.platform;
                return (
                  <li key={`${link.platform}-${link.url}`}>
                    <a
                      href={link.url}
                      target={isMail ? undefined : "_blank"}
                      rel={isMail ? undefined : "noopener noreferrer"}
                      className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Icon className="size-4" />
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            {config.footerText || `© ${year} ${config.name}. All rights reserved.`}
          </p>
          <p>Built with Next.js &amp; MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
