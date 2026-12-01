/**
 * @file page.tsx
 * @description Página principal de la aplicación.
 */

"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronUp } from "lucide-react";

// Import of components custom
import { Typography } from "@/components/atomic-design/atoms";
import { InputSearch } from "@/components/pages/ia-chat/components";
import { SearchInstructions } from "@/components/pages/ia-chat/fragments";
import { INITIAL_QUERY_PARAM } from "@/components/pages/ia-chat/utils";

// Import of utilities
import { APP_ROUTES, LAYOUT_CLASSES } from "@/config";
import { cn } from "@/lib/utils";
import { useRouter } from "@/app/[locale]/i18n-navigation";

export default function IaChat() {
  // Hooks
  const router = useRouter();
  const t = useTranslations("iaChat");
  const [queryChat, setQueryChat] = useState<string>("");

  // State generals
  const [showInstructions, setShowInstructions] = useState<boolean>(true);

  // Handlers
  /**
   * @name handleSubmit
   * @description Maneja el envío del formulario
   * @param value Valor del input
   */
  const handleSubmitChat = (value: string) => {
    if (!value.trim()) return;

    // Generar ID único para la conversación
    const chatId = crypto.randomUUID();

    // Redirigir a la página del chat con la pregunta como query param
    router.push(
      `${APP_ROUTES.PUBLIC.PORTFOLIO.IA_CHAT.IA_CHAT.path}/${chatId}?${INITIAL_QUERY_PARAM}=${encodeURIComponent(value.trim())}`
    );
  };

  /**
   * @name toggleInstructions
   * @description Alterna la visibilidad de las instrucciones
   */
  const toggleInstructions = () => {
    setShowInstructions((prev) => !prev);
  };

  return (
    <div
      className={cn(
        LAYOUT_CLASSES.PAGE_HEIGHT,
        "flex items-center justify-center"
      )}
    >
      <section className="h-full container mx-auto grid grid-rows-2 gap-20 lg:gap-10">
        {/* Flow 1 */}
        <header className="flex items-center lg:items-end justify-center">
          <Typography variant="h1" color="gradient" className="text-center">
            {t("title")}
          </Typography>
        </header>

        {/* Flow 2 -- Input Search */}
        <main className="flex flex-col justify-end lg:justify-start gap-5">
          <div className="w-full md:max-w-xl lg:max-w-2xl mx-auto">
            <InputSearch
              placeholder={t("placeholder")}
              size="lg"
              value={queryChat}
              onChange={setQueryChat}
              onSubmit={handleSubmitChat}
            />
          </div>

          <div className="flex flex-col items-center gap-2 justify-center">
            <button
              type="button"
              onClick={toggleInstructions}
              className="transition-transform hover:scale-110"
              aria-label={
                showInstructions ? t("hideInstructions") : t("showInstructions")
              }
            >
              <ChevronUp
                className={`size-5 animate-bounce transition-transform ${
                  showInstructions ? "rotate-0" : "rotate-180"
                }`}
              />
            </button>
            {showInstructions && <SearchInstructions />}
          </div>
        </main>
      </section>
    </div>
  );
}
