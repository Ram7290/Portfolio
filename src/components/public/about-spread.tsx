import Image from "next/image";

import { EditorialHeader, Reveal } from "@/components/public/motion";
import type { Profile } from "@/types/portfolio";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  return (parts[0][0] + (last[0] ?? "")).toUpperCase();
}

export function AboutSpread({
  profile,
  number = "01",
  showPortrait = false,
}: {
  profile: Profile;
  number?: string;
  showPortrait?: boolean;
}) {
  return (
    <section id="about" aria-label="About" className="scroll-mt-24">
      <EditorialHeader
        number={number}
        eyebrow="About"
        title="A developer who cares about the whole stack"
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-8">
          <div className="max-w-2xl space-y-4 text-[15px] leading-7 text-muted-foreground sm:text-base sm:leading-7">
            {profile.bio.map((paragraph, i) => (
              <p key={i} className="text-pretty">
                {paragraph}
              </p>
            ))}
          </div>

          {profile.stats.length > 0 ? (
            <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {profile.stats.slice(0, 4).map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card p-4 shadow-card"
                >
                  <dd className="text-2xl font-semibold tracking-tight">
                    {stat.value}
                  </dd>
                  <dt className="mt-1 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </dt>
                </div>
              ))}
            </dl>
          ) : null}
        </Reveal>

        <Reveal delay={0.06} className="lg:col-span-4">
          <aside className="lg:sticky lg:top-24">
            {showPortrait ? (
              <div className="relative mb-5 aspect-[4/5] overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_50%_36%,#ffe889_0%,#f6c63f_55%,#e4a812_100%)]">
                {profile.imageUrl ? (
                  <Image
                    src={
                      profile.imageUrl === "/Ram.png"
                        ? "/Ram-grayscale.png"
                        : profile.imageUrl
                    }
                    alt={`${profile.name} — profile photo`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="object-contain object-bottom p-2 drop-shadow-[0_24px_36px_rgba(0,0,0,0.28)]"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <span className="flex size-20 items-center justify-center rounded-2xl bg-primary/10 font-mono text-2xl font-semibold text-primary">
                      {initialsOf(profile.name)}
                    </span>
                  </div>
                )}
              </div>
            ) : null}

            <div className="rounded-xl border border-border bg-card/90 p-5 shadow-card backdrop-blur-xl sm:p-6">
              <h3 className="text-sm font-semibold tracking-tight">
                At a glance
              </h3>
              <dl className="mt-3 divide-y divide-border text-sm">
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd className="text-right font-medium">{profile.role}</dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">Location</dt>
                  <dd className="text-right font-medium">
                    {profile.location || "Remote"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">Status</dt>
                  <dd className="inline-flex items-center gap-2 text-right font-medium">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${
                        profile.available ? "bg-emerald-500" : "bg-muted-foreground"
                      }`}
                    />
                    {profile.available
                      ? profile.availabilityLabel || "Open to work"
                      : "Currently booked"}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-muted-foreground">Email</dt>
                  <dd className="min-w-0 text-right">
                    <a
                      href={`mailto:${profile.email}`}
                      className="break-all text-primary hover:underline"
                    >
                      {profile.email}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
