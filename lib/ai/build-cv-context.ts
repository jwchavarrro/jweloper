/**
 * @file build-cv-context.ts
 * @description Arma el texto del CV (por idioma) que recibe el modelo, a partir de los datos del portafolio.
 */

import { getTranslations } from "next-intl/server";

// Import of utilities
import {
  SKILLS,
  mapExperiences,
  mapProjects,
} from "@/components/pages/app-web/utils";
import { SOCIAL_MEDIA } from "@/app/utils/constants";

// Import of types
import type { Locale } from "@/app/[locale]/i18n-routing";

/**
 * @name toList
 * @description Une líneas como lista de texto plano.
 */
const toList = (lines: string[]): string =>
  lines.map((line) => `- ${line}`).join("\n");

/**
 * @name buildCvContext
 * @description Devuelve el CV en texto plano dentro de `<cv>` para el idioma pedido.
 * @param locale Idioma de los textos.
 */
export const buildCvContext = async (locale: Locale): Promise<string> => {
  const [t, tExperiences, tProjects] = await Promise.all([
    getTranslations({ locale, namespace: "appWeb" }),
    getTranslations({ locale, namespace: "appWeb.experiences" }),
    getTranslations({ locale, namespace: "appWeb.projects" }),
  ]);

  const experiences = mapExperiences(tExperiences).map(
    (experience) =>
      `${experience.title} @ ${experience.company.name} (${experience.dates}) · ${experience.location}${experience.isRemote ? " · remote" : ""}. ${experience.description.join(" ")} Stack: ${experience.technologies.join(", ")}.`
  );

  const projects = mapProjects(tProjects).map(
    (project) =>
      `${project.name} (${project.date})${project.company ? ` @ ${project.company.name}` : ""}: ${project.description} Stack: ${project.technologies.join(", ")}. URL: ${project.url}`
  );

  const skills = SKILLS.map(
    (skill) => `${skill.name} (${skill.experience} years)`
  );

  const contact = SOCIAL_MEDIA.map((media) => `${media.name}: ${media.url}`);

  return `<cv>
${t("greeting")} — ${t("role")}

## About
${t("about")}

## Education
${t("education")}

## Currently learning
${t("learning")}

## Experience
${toList(experiences)}

## Projects
${toList(projects)}

## Skills
${toList(skills)}

## Contact
${toList(contact)}
</cv>`;
};
