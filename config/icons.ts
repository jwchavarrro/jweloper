/**
 * @file icons.ts
 * @description Configuración de los iconos de la aplicación.
 */

// Import of types
import { EnumSkills, EnumSocialMedia } from "@/app/utils/types";

/**
 * @name ICONS
 * @type {Record<string, string>}
 * @description Map de iconos para la aplicación.
 */
export const ICONS: Record<string, string> = {
  [EnumSkills.HTML]: "devicon-plain:html5",
  [EnumSkills.CSS]: "devicon-plain:css3",
  [EnumSkills.JavaScript]: "devicon-plain:javascript",
  [EnumSkills.TypeScript]: "devicon-plain:typescript",
  [EnumSkills.React]: "bxl:react",
  [EnumSkills.Nextjs]: "devicon-plain:nextjs",
  [EnumSkills.Tailwind]: "file-icons:tailwind",
  [EnumSkills.Git]: "devicon-plain:git",
  [EnumSkills.Github]: "cib:github",
  [EnumSkills.ApiRest]: "dashicons:rest-api",
  [EnumSkills.GraphQL]: "devicon-plain:graphql",
  [EnumSocialMedia.Linkedin]: "devicon-plain:linkedin",
  [EnumSocialMedia.Whatsapp]: "mdi:whatsapp",
  [EnumSocialMedia.Email]: "mdi:email-outline",
  ARROW_LEFT: "hugeicons:circle-arrow-left-02",
  ARROW_RIGHT_01: "hugeicons:arrow-right-01",
  OPEN_IN_NEW: "hugeicons:square-arrow-up-right",
  CALENDAR: "hugeicons:calendar-03",
};
