/**
 * @file index.tsx
 * @description Componente principal para la versión 1 de la página principal.
 */

"use client";

import { motion } from "motion/react";
import { useState, useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

// Import of components custom
import { Icon, Typography } from "@/components/atomic-design/atoms";
import { CardA, CardB } from "@/components/pages/app-web/v1/components/cards";

// Import of utilities
import { SOCIAL_MEDIA } from "@/app/utils";
import { NAVIGATION_APP_WEB_V1_SECTIONS } from "@/components/pages/app-web/v1/utils";
import {
  APP_WEB_VERSIONS,
  CV_FILE,
} from "@/components/pages/app-web/utils/constants";
import { APP_ROUTES, MULTIMEDIA, ICONS } from "@/config";
import { Link as LocaleLink } from "@/app/[locale]/i18n-navigation";

// Import of custom hooks
import { useIsMobile } from "@/hooks";
import { useAppDispatch } from "@/store/hooks";

// Import of contexts
import { setVersion } from "@/store/slices/versionSlice";

// Import of types
import {
  useExperiences,
  useProjects,
  type ExperienceType,
  type ProjectType,
} from "@/components/pages/app-web";

export const AppWebV1: React.FC = () => {
  // Implementation of custom hooks
  const isMobile = useIsMobile();
  const dispatch = useAppDispatch();
  const t = useTranslations("appWeb");
  const tHome = useTranslations("home");
  const experiences = useExperiences();
  const mainProjects = useProjects().slice(0, 3);

  // States generals
  const [activeSection, setActiveSection] = useState<string>(
    NAVIGATION_APP_WEB_V1_SECTIONS[0].href
  );
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  /**
   * @name sectionsWithActive
   * @description Secciones con su estado activo.
   * @returns {NavigationAppWebV1SectionsType[]} - Lista de secciones con su estado activo.
   */
  const sectionsWithActive = NAVIGATION_APP_WEB_V1_SECTIONS.map((section) => ({
    ...section,
    active: activeSection === section.href,
  }));

  /**
   * @name handleScrollToSection
   * @description Manejador para scroll a una sección específica.
   * @param {string} section - La sección a la que se va a scroll.
   */
  const handleScrollToSection = (section: string) => {
    setActiveSection(section);

    // Actualizar la URL con el hash
    if (globalThis.window) {
      globalThis.window.history.pushState(null, "", section);
    }

    const sectionId = section.replace("#", "");
    const element = document.getElementById(sectionId);
    if (!element) return;

    // Usar requestAnimationFrame para asegurar que el DOM esté actualizado
    requestAnimationFrame(() => {
      if (isMobile) {
        // En mobile, el scroll es del documento completo
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        // En desktop, el scroll es del contenedor específico
        const container = scrollContainerRef.current;
        if (container) {
          // Calcular la posición del elemento relativa al contenedor
          // usando getBoundingClientRect para obtener posiciones absolutas
          const containerRect = container.getBoundingClientRect();
          const elementRect = element.getBoundingClientRect();
          // La diferencia entre las posiciones del viewport más el scroll actual
          const relativeTop = elementRect.top - containerRect.top;
          const scrollTop = container.scrollTop + relativeTop - 20;
          container.scrollTo({
            top: Math.max(0, scrollTop),
            behavior: "smooth",
          });
        }
      }
    });
  };

  return (
    <motion.div className="relative h-full grid grid-cols-1 lg:grid-cols-2 gap-2 overflow-y-auto lg:overscroll-none">
      {/* Column 1 - Content */}
      <div className="h-fit lg:h-[calc(100dvh-96px)] lg:overflow-hidden lg:sticky lg:top-0">
        <div className="flex flex-col justify-between lg:max-w-xl mx-auto h-full pt-6 pb-2 lg:py-10 gap-5 lg:gap-0">
          <div className="space-y-8">
            <div className="lg:max-w-md">
              <Typography
                variant="h1"
                color="gradient"
                className="text-4xl! md:text-6xl! text-wrap lg:max-w-xl"
              >
                John Chavarro Urrea
              </Typography>
              <Typography
                variant="h1"
                color="gradient"
                className="text-base! md:text-lg! tracking-widest font-accent"
              >
                {t("role")}
              </Typography>
              <Typography>{tHome("description")}</Typography>
            </div>

            {!isMobile && (
              <nav className="hidden lg:block space-y-2">
                {sectionsWithActive.map(({ title, href, active }) => (
                  <div
                    key={href}
                    className={`group flex items-center space-x-4 ${active ? "" : "opacity-70"}`}
                  >
                    <span
                      className={`h-px ${active ? "w-20" : "w-10"} bg-foreground group-hover:w-20 transition-all duration-300`}
                    />
                    <Link
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleScrollToSection(href);
                      }}
                    >
                      <Typography
                        className={`uppercase tracking-widest ${
                          active ? "font-bold" : "font-semibold"
                        } text-base`}
                      >
                        {t(title)}
                      </Typography>
                    </Link>
                  </div>
                ))}
              </nav>
            )}
          </div>

          {/* Social Media */}
          <div className="flex items-center space-x-4">
            {SOCIAL_MEDIA.map((socialMedia) => (
              <Link
                key={socialMedia.name}
                href={socialMedia.url}
                className="hover:scale-110 transition-all duration-300"
                target="_blank"
              >
                <Icon
                  icon={socialMedia.icon}
                  className="size-6 text-foreground cursor-pointer"
                />
              </Link>
            ))}
            <button
              type="button"
              onClick={() => dispatch(setVersion("v2"))}
              className="group flex items-center gap-1 text-[9px]! text-sm/3"
            >
              {APP_WEB_VERSIONS.V1} |{" "}
              <span className="group-hover:underline cursor-pointer">
                {t("viewNewVersion")}
              </span>
              <Icon
                icon={ICONS.ARROW_RIGHT_01}
                className="group-hover:translate-x-1 transition-all duration-300"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Column 2 - Scrollable Content */}
      <div
        ref={scrollContainerRef}
        className="lg:h-[calc(100dvh-96px)] lg:overflow-y-auto lg:max-w-3xl lg:[&::-webkit-scrollbar]:hidden"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          scrollBehavior: "smooth",
        }}
      >
        {/* About */}
        <div id="sobre-mi" className="space-y-4 py-6 lg:py-10">
          <Typography className="block lg:hidden uppercase tracking-widest font-bold text-base">
            {t("sections.about")}
          </Typography>
          <Typography>{t("about")}</Typography>
        </div>

        {/* Experience */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-100px" }}
          transition={{ duration: 1, ease: "easeOut" }}
          id="experiencia"
          className="space-y-4 py-6 lg:py-10"
        >
          <Typography className="block lg:hidden uppercase tracking-widest font-bold text-base">
            {t("sections.experience")}
          </Typography>
          {experiences.map((experience: ExperienceType) => (
            <CardA key={experience.dates} data={experience} />
          ))}
          <Link
            href={CV_FILE.path}
            target="_blank"
            rel="noopener noreferrer"
            className="group"
          >
            <Typography
              variant="h4"
              className="text-base flex items-center gap-2 group-hover:underline"
            >
              {t("viewFullCv")}
              <Icon
                icon={ICONS.OPEN_IN_NEW}
                className="group-hover:translate-x-1 transition-all duration-300"
              />
            </Typography>
          </Link>
        </motion.div>

        {/* Projects */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "-100px" }}
          transition={{ duration: 1, ease: "easeOut" }}
          id="proyectos"
          className="space-y-4 py-6 lg:py-10"
        >
          <Typography className="block lg:hidden uppercase tracking-widest font-bold text-base">
            {t("sections.projects")}
          </Typography>
          {mainProjects.map((project: ProjectType) => (
            <CardB
              key={project.id}
              data={{
                mainImage: project.image || MULTIMEDIA.BACKGROUNDS.PATH_001,
                title: project.name,
                url: project.url || "/",
                description:
                  project.description
                    .split("\n")
                    .map((item: string) => item.trim()) || [],
                technologies: project.technologies,
              }}
            />
          ))}

          {/* Link to all projects */}
          <LocaleLink
            href={
              APP_ROUTES.PUBLIC.PORTFOLIO.APP_WEB.PROJECTS.ALL_PROJECTS.path
            }
            className="group"
          >
            <Typography
              variant="h4"
              className="text-base flex items-center gap-2 group-hover:underline"
            >
              {t("viewAllProjects")}
              <Icon
                icon={ICONS.ARROW_RIGHT_01}
                className="group-hover:translate-x-1 transition-all duration-300"
              />
            </Typography>
          </LocaleLink>

          <Typography variant="muted" className="pt-2 text-xs">
            {t("projectsDisclaimer")}
          </Typography>
        </motion.div>
      </div>
    </motion.div>
  );
};
