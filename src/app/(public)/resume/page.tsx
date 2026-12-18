import type { Metadata } from "next";

import { ResumeCta } from "@/components/public/resume-cta";
import { PageHeader } from "@/components/public/motion";
import { getSiteSettings } from "@/lib/settings";
import { getSiteConfig } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "Resume",
    description: `Download the resume of ${config.name}, ${config.role}.`,
  };
}

export const revalidate = 60;

export default async function ResumePage() {
  const [settings, config] = await Promise.all([
    getSiteSettings(),
    getSiteConfig(),
  ]);
  const resumeUrl =
    settings.resumeEnabled && settings.resumeUrl ? settings.resumeUrl : "";

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <PageHeader
        label="Resume"
        meta={config.role}
        title="My resume"
        description="A summary of my skills, experience, and education — kept up to date."
      />
      <div className="mt-8 lg:mt-10">
        <ResumeCta
          resumeUrl={resumeUrl}
          enabled={Boolean(resumeUrl)}
          heading="Download my resume"
          body="A detailed breakdown of my skills, work, and education, ready to share or print."
        />
      </div>
    </div>
  );
}
