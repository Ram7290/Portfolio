import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/data";
import { serverApi } from "@/lib/api-server";

// Shared social preview card (og:image / twitter:image) referenced from the
// root layout metadata. Rendered per request from live profile data, so
// renaming yourself or changing roles in the Admin Panel updates the card.

export const alt = "Portfolio social preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function GET() {
  // Prefer live database content; fall back to the static config so the
  // card still renders if the database is unreachable.
  let name = siteConfig.name;
  let role = siteConfig.role;
  const initials = siteConfig.initials;
  try {
    const profile = await serverApi.profile();
    name = profile.name || name;
    role = profile.role || role;
  } catch {
    // fall through to the static config
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0e17",
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(56,189,248,0.18), transparent 60%)",
          color: "#f8fafc",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 132,
            height: 132,
            borderRadius: 999,
            border: "2px solid rgba(148,163,184,0.35)",
            backgroundColor: "rgba(56,189,248,0.10)",
            fontSize: 56,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          {initials}
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 76,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          {name}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: 34,
            color: "#38bdf8",
          }}
        >
          {role}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 48,
            fontSize: 24,
            color: "#94a3b8",
          }}
        >
          {new URL(siteConfig.url).host}
        </div>
      </div>
    ),
    { ...size },
  );
}
