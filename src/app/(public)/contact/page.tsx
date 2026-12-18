import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";

import { ContactForm } from "@/components/public/contact-form";
import { PageHeader } from "@/components/public/motion";
import { getProfile, getSiteConfig, getSocialLinks } from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "Contact",
    description: `Get in touch with ${config.name} for projects, roles, or questions.`,
  };
}

export default async function ContactPage() {
  const [profile, socialLinks] = await Promise.all([
    getProfile(),
    getSocialLinks(),
  ]);

  const elsewhere = socialLinks.filter((s) => !s.url.startsWith("mailto:"));

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <PageHeader
        label="Contact"
        meta={profile.location || "Remote"}
        title="Let's build something together"
        description="Have a project in mind, a role to fill, or just a question? My inbox is open."
      />

      <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-border bg-card/90 p-6 shadow-card backdrop-blur-xl">
            <h2 className="text-sm font-semibold tracking-tight">
              Contact details
            </h2>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
                  <Mail className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Email
                  </p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-0.5 block break-all text-sm font-medium transition-colors hover:text-primary"
                  >
                    {profile.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Location
                  </p>
                  <p className="mt-0.5 text-sm font-medium">
                    {profile.location || "Remote"}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${
                      profile.available
                        ? "bg-emerald-500"
                        : "bg-muted-foreground"
                    }`}
                  />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    Availability
                  </p>
                  <p className="mt-0.5 text-sm font-medium">
                    {profile.available
                      ? profile.availabilityLabel || "Open to opportunities"
                      : "Currently booked"}
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {elsewhere.length > 0 ? (
            <div className="rounded-xl border border-border bg-card/90 p-6 shadow-card backdrop-blur-xl">
              <h2 className="text-sm font-semibold tracking-tight">Elsewhere</h2>
              <ul className="mt-4 space-y-2">
                {elsewhere.map((link) => (
                  <li key={`${link.platform}-${link.url}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background/40 px-3 py-2 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-secondary/60 hover:shadow-card"
                    >
                      {link.platform}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 text-muted-foreground"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <p className="px-1 text-sm leading-relaxed text-muted-foreground">
            Prefer async? Messages sent through the form land directly in my
            inbox — typically answered within a couple of days. Looking for my
            background instead?{" "}
            <Link
              href="/about"
              className="font-medium text-primary hover:underline"
            >
              Read the about page
            </Link>
            .
          </p>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border border-border bg-card/90 p-6 shadow-card backdrop-blur-xl sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-tight">
                Send a message
              </h2>
              <p className="text-xs text-muted-foreground">
                Usually replies within 2 days
              </p>
            </div>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
