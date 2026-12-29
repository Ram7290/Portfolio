import { withDb } from "@/lib/mongodb";
import { normalizeProfileImage } from "@/lib/portrait";
import {
  placeholderEducation,
  placeholderExperience,
  placeholderProfile,
  placeholderProjects,
  placeholderServices,
  placeholderSkills,
} from "@/lib/placeholder-data";
import {
  EducationModel,
  ExperienceModel,
  ProfileModel,
  ProjectModel,
  ServiceModel,
  SkillModel,
} from "@/models";
import type { PortfolioSnapshot } from "@/lib/ai/extract";
import type {
  Education,
  Experience,
  Profile,
  Project,
  Service,
  Skill,
} from "@/types/portfolio";

const plain = <T>(doc: T): T => JSON.parse(JSON.stringify(doc));

/**
 * Loads portfolio content for indexing. Uses MongoDB when configured and
 * falls back to the same placeholder data the public site uses otherwise.
 *
 * Kept free of the `server-only` marker so CLI scripts can import it too.
 */
export async function loadPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const [profileDoc, skillDocs, experienceDocs, projectDocs, serviceDocs, educationDocs] =
    await Promise.all([
      withDb(() => ProfileModel.findOne().sort({ updatedAt: -1 }).lean()),
      withDb(() => SkillModel.find({ active: true }).sort({ order: 1 }).lean()),
      withDb(() => ExperienceModel.find().sort({ order: 1 }).lean()),
      withDb(() => ProjectModel.find().sort({ order: 1 }).lean()),
      withDb(() => ServiceModel.find({ active: true }).sort({ order: 1 }).lean()),
      withDb(() => EducationModel.find().sort({ order: 1 }).lean()),
    ]);

  const profile: Profile = profileDoc
    ? {
        ...(plain(profileDoc) as Profile),
        imageUrl: normalizeProfileImage(
          (plain(profileDoc) as Profile).imageUrl,
        ),
      }
    : placeholderProfile;

  const skills: Skill[] = skillDocs?.length
    ? plain(skillDocs)
    : placeholderSkills.filter((skill) => skill.active);

  const experience: Experience[] = experienceDocs?.length
    ? plain(experienceDocs)
    : placeholderExperience;

  const projects: Project[] = projectDocs?.length
    ? plain(projectDocs)
    : placeholderProjects;

  const services: Service[] = serviceDocs?.length
    ? plain(serviceDocs)
    : placeholderServices.filter((service) => service.active);

  const education: Education[] = educationDocs?.length
    ? plain(educationDocs)
    : placeholderEducation;

  return { profile, skills, experience, projects, services, education };
}
