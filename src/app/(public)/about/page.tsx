import type { Metadata } from "next";

import { AboutSpread } from "@/components/public/about-spread";
import { SkillsSection } from "@/components/public/skills-section";
import { ExperienceSection } from "@/components/public/experience-section";
import { EducationSection } from "@/components/public/education-section";
import { PageHeader } from "@/components/public/motion";
import {
  getEducation,
  getExperience,
  getProfile,
  getSiteConfig,
  getSkills,
} from "@/lib/content";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "About",
    description: `About ${config.name} — ${config.role} working with React, Next.js, Node.js, and MongoDB.`,
  };
}

export default async function AboutPage() {
  const [profile, skills, experience, education] = await Promise.all([
    getProfile(),
    getSkills(),
    getExperience(),
    getEducation(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16 lg:px-8">
      <PageHeader
        label="About"
        meta={profile.role}
        title={`Hi, I'm ${profile.name.split(" ")[0]}.`}
        description={profile.tagline}
      />
      <div className="mt-12 space-y-16 lg:mt-16 lg:space-y-20">
        <AboutSpread profile={profile} number="01" showPortrait />
        <SkillsSection skills={skills} number="02" />
        <ExperienceSection items={experience} number="03" />
        <EducationSection items={education} number="04" />
      </div>
    </div>
  );
}
