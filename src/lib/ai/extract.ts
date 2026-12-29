import type {
  Education,
  Experience,
  Profile,
  Project,
  Service,
  Skill,
  SkillCategory,
} from "@/types/portfolio";

export type ChunkType =
  | "profile"
  | "skills"
  | "experience"
  | "project"
  | "service"
  | "education";

export interface PortfolioChunk {
  /** Stable identifier used to upsert/replace the same chunk on re-index. */
  id: string;
  type: ChunkType;
  title: string;
  /** Plain text that will be embedded and shown to the LLM as context. */
  text: string;
  /** Optional public page associated with this chunk (for citations/links). */
  href?: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface PortfolioSnapshot {
  profile: Profile;
  skills: Skill[];
  experience: Experience[];
  projects: Project[];
  services: Service[];
  education: Education[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  "Frontend",
  "Backend",
  "Databases",
  "Tools",
];

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function joinParts(parts: Array<string | null | undefined>): string {
  return parts.map(clean).filter(Boolean).join(" ");
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

function formatMonth(value: string | null | undefined): string {
  if (!value) return "Present";
  const [y, m] = value.split("-").map(Number);
  if (!y || !m) return value;
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function formatDateRange(
  start: string,
  end: string | null | undefined,
  current: boolean,
): string {
  return `${formatMonth(start)} - ${current ? "Present" : formatMonth(end)}`;
}

/**
 * Converts the portfolio's structured content into a list of text chunks.
 *
 * Kept as a pure function (no database or network access) so it can be reused
 * from server routes, CLI indexing scripts and tests.
 */
export function extractPortfolioChunks(
  snapshot: PortfolioSnapshot,
): PortfolioChunk[] {
  const { profile, skills, experience, projects, services, education } =
    snapshot;

  const chunks: PortfolioChunk[] = [];

  /* ------------------------------- Profile ------------------------------- */
  if (profile) {
    const stats = profile.stats
      .map((stat) => `${stat.label}: ${stat.value}`)
      .join(", ");

    const text = joinParts([
      `${profile.name} is a ${profile.role}.`,
      profile.tagline,
      ...profile.bio,
      profile.location ? `Location: ${profile.location}.` : "",
      `Availability: ${
        profile.available
          ? profile.availabilityLabel || "Open to opportunities"
          : "Currently booked"
      }.`,
      profile.email ? `Contact email: ${profile.email}.` : "",
      stats ? `Highlights: ${stats}.` : "",
    ]);

    chunks.push({
      id: "profile:main",
      type: "profile",
      title: `${profile.name} - Profile`,
      text,
      metadata: {
        role: profile.role,
        location: profile.location || "Remote",
        available: profile.available,
      },
    });
  }

  /* -------------------------------- Skills ------------------------------- */
  for (const category of SKILL_CATEGORIES) {
    const items = skills.filter(
      (skill) => skill.category === category && skill.active !== false,
    );
    if (items.length === 0) continue;

    const list = items
      .map((skill) =>
        skill.proficiency
          ? `${skill.name} (${skill.proficiency})`
          : skill.name,
      )
      .join(", ");

    chunks.push({
      id: `skills:${slugify(category)}`,
      type: "skills",
      title: `${category} Skills`,
      text: `${profile?.name || "The developer"}'s ${category.toLowerCase()} skills include: ${list}.`,
      metadata: {
        category,
        count: items.length,
      },
    });
  }

  /* ------------------------------ Experience ----------------------------- */
  experience.forEach((exp, index) => {
    const dates = formatDateRange(exp.startDate, exp.endDate, exp.current);

    const text = joinParts([
      `${exp.role} at ${exp.company}${exp.location ? `, ${exp.location}` : ""} (${dates}).`,
      exp.description,
      exp.responsibilities.length > 0
        ? `Responsibilities: ${exp.responsibilities.join("; ")}.`
        : "",
      exp.achievements && exp.achievements.length > 0
        ? `Achievements: ${exp.achievements.join("; ")}.`
        : "",
      exp.technologies.length > 0
        ? `Technologies used: ${exp.technologies.join(", ")}.`
        : "",
    ]);

    chunks.push({
      id: `experience:${slugify(exp.company)}-${slugify(exp.role)}-${index}`,
      type: "experience",
      title: `${exp.role} at ${exp.company}`,
      text,
      metadata: {
        company: exp.company,
        role: exp.role,
        location: exp.location || null,
        current: exp.current,
        startDate: exp.startDate,
        endDate: exp.current ? null : (exp.endDate ?? null),
      },
    });
  });

  /* ------------------------------- Projects ------------------------------ */
  projects.forEach((project) => {
    const text = joinParts([
      `${project.title} is a ${project.category} project.`,
      project.shortDescription,
      project.description,
      project.problem ? `Problem: ${project.problem}` : "",
      project.solution ? `Solution: ${project.solution}` : "",
      project.features.length > 0
        ? `Key features: ${project.features.join("; ")}.`
        : "",
      project.challenges ? `Challenges: ${project.challenges}` : "",
      project.results ? `Results: ${project.results}` : "",
      project.technologies.length > 0
        ? `Technologies used: ${project.technologies.join(", ")}.`
        : "",
      project.githubUrl ? `GitHub repository: ${project.githubUrl}.` : "",
      project.liveUrl ? `Live demo: ${project.liveUrl}.` : "",
    ]);

    chunks.push({
      id: `project:${project.slug}`,
      type: "project",
      title: project.title,
      href: `/projects/${project.slug}`,
      text,
      metadata: {
        slug: project.slug,
        category: project.category,
        featured: project.featured,
        technologies: project.technologies.join(", "),
      },
    });
  });

  /* ------------------------------- Services ------------------------------ */
  if (services.length > 0) {
    const list = services
      .map((service) => `${service.title} - ${service.description}`)
      .join(" | ");

    chunks.push({
      id: "services:all",
      type: "service",
      title: "Services Offered",
      text: `${profile?.name || "The developer"} offers these services: ${list}.`,
      metadata: { count: services.length },
    });
  }

  /* ------------------------------- Education ----------------------------- */
  if (education.length > 0) {
    const entries = education
      .map(
        (edu) =>
          `${edu.degree} from ${edu.institution} (${edu.startYear} - ${
            edu.endYear ?? "Present"
          })${edu.description ? `. ${edu.description}` : ""}`,
      )
      .join(" ");

    chunks.push({
      id: "education:all",
      type: "education",
      title: "Education",
      text: `${profile?.name || "The developer"}'s education: ${entries}`,
      metadata: { count: education.length },
    });
  }

  return chunks;
}
