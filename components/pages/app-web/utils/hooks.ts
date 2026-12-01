/**
 * @file hooks.ts
 * @description Hooks que combinan los datos de app-web con sus textos traducidos.
 */

import { useTranslations } from "next-intl";

// Import of utilities
import { mapExperiences, mapProjects } from "./functions";

// Import of types
import type { ExperienceType, ProjectType } from "./types";

/**
 * @name useExperiences
 * @description Experiencias profesionales en el idioma activo.
 */
export const useExperiences = (): ExperienceType[] =>
  mapExperiences(useTranslations("appWeb.experiences"));

/**
 * @name useProjects
 * @description Proyectos en el idioma activo.
 */
export const useProjects = (): ProjectType[] =>
  mapProjects(useTranslations("appWeb.projects"));
