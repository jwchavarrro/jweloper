/**
 * @file constants.ts
 * @description Constantes para la página de proyectos.
 */

import type { Messages } from "next-intl";

/**
 * @name HEADERS_PROYECTOS
 * @type {string[]}
 * @description Encabezados de la tabla de proyectos.
 */
export const HEADERS_ALL_PROJECTS = [
  "year",
  "project",
  "madeAt",
  "builtWith",
  "link",
] as const satisfies ReadonlyArray<
  keyof Messages["appWeb"]["allProjects"]["headers"]
>;

/**
 * @name ALL_PROJECTS_COLUMN_CLASSES
 * @description Visibilidad de cada columna por breakpoint: en mobile solo año, proyecto y enlace
 * (las tecnologías no caben y se cortaban; siguen visibles en las tarjetas de app-web).
 */
export const ALL_PROJECTS_COLUMN_CLASSES = {
  year: "",
  project: "",
  madeAt: "hidden md:table-cell",
  builtWith: "hidden sm:table-cell",
  link: "",
} as const satisfies Record<(typeof HEADERS_ALL_PROJECTS)[number], string>;
