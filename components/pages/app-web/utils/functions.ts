/**
 * @file functions.ts
 * @description Funciones puras que combinan los datos de app-web con sus textos traducidos.
 * Las usan los hooks (cliente) y el contexto del chat de IA (servidor).
 */

// Import of utilities
import { EXPERIENCES_APP_WEB, PROJECTS_APP_WEB } from "./constants";

// Import of types
import type {
  ExperienceId,
  ExperienceType,
  ProjectId,
  ProjectType,
} from "./types";

/**
 * @name ExperienceTranslator
 * @description Traductor del namespace `appWeb.experiences`.
 */
export type ExperienceTranslator = (
  key: `${ExperienceId}.${"dates" | "title" | "description"}`
) => string;

/**
 * @name ProjectTranslator
 * @description Traductor del namespace `appWeb.projects`.
 */
export type ProjectTranslator = (
  key: `${ProjectId}.${"name" | "description"}`
) => string;

/**
 * @name mapExperiences
 * @description Experiencias profesionales con los textos del traductor recibido.
 * @param t Traductor de `appWeb.experiences`.
 */
export const mapExperiences = (t: ExperienceTranslator): ExperienceType[] =>
  EXPERIENCES_APP_WEB.map((experience) => ({
    ...experience,
    dates: t(`${experience.id}.dates`),
    title: t(`${experience.id}.title`),
    description: [t(`${experience.id}.description`)],
  }));

/**
 * @name mapProjects
 * @description Proyectos con los textos del traductor recibido.
 * @param t Traductor de `appWeb.projects`.
 */
export const mapProjects = (t: ProjectTranslator): ProjectType[] =>
  PROJECTS_APP_WEB.map((project) => ({
    ...project,
    name: t(`${project.id}.name`),
    description: t(`${project.id}.description`),
  }));
