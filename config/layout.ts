/**
 * @file layout.ts
 * @description Clases de layout compartidas entre páginas.
 */

/**
 * @name LAYOUT_CLASSES
 * @description Alto visible bajo el header del layout (64px de header + 32px de márgenes).
 * `PAGE_HEIGHT` fija el alto; `PAGE_MIN_HEIGHT` deja crecer el contenido si no cabe (mobile).
 */
export const LAYOUT_CLASSES = {
  PAGE_HEIGHT: "h-[calc(100vh-96px)]",
  PAGE_MIN_HEIGHT: "min-h-[calc(100vh-96px)]",
} as const;
