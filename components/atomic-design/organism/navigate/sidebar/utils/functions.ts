/**
 * @file functions.ts
 * @description Contiene funciones auxiliares genéricas y utilidades para el sidebar.
 */

import { SquareTerminal } from "lucide-react";

// Import of utilities
import { SIDEBAR_ICONS } from "./constants";

// Import of types
import type { LucideIcon } from "lucide-react";

/**
 * Función para obtener el icono correspondiente a un nombre de icono
 * @param iconName - Nombre del icono
 * @returns Icono correspondiente
 */
export const getSidebarIcon = (iconName: string): LucideIcon => {
  const Icon = SIDEBAR_ICONS[iconName];
  if (!Icon) {
    console.warn(`Icon "${iconName}" not found in SIDEBAR_ICONS`);
    return SquareTerminal;
  }
  return Icon;
};

/**
 * @name scrollToSameHash
 * @description Si el enlace apunta a la misma página y al mismo hash que la URL actual, hace scroll
 * a la sección (el navegador no lo hace porque considera que ya está ahí). Devuelve si hizo scroll.
 * @param url Destino del enlace sin locale (ej. `/app-web#sobre-mi`).
 * @param pathname Ruta actual sin locale (de `usePathname` de i18n-navigation).
 */
export const scrollToSameHash = (url: string, pathname: string): boolean => {
  const [path, hash] = url.split("#");
  if (!hash || path !== pathname || globalThis.location.hash !== `#${hash}`) {
    return false;
  }

  const section = document.getElementById(hash);
  if (!section) return false;

  const prefersReducedMotion = globalThis.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  section.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "start",
  });
  return true;
};
