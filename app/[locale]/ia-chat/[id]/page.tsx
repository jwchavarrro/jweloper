/**
 * @file app/ia-chat/[id]/page.tsx
 * @description Página dinámica de chat individual. El historial vive en el navegador,
 * por eso la conversación se monta solo en el cliente (evita desajustes de hidratación).
 */

"use client";

import { use } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

// Import of components custom
import {
  ChatConversation,
  ChatPlaceholder,
} from "@/components/pages/ia-chat/fragments";

// Import of utilities
import { useIsMounted } from "@/hooks";
import { LAYOUT_CLASSES } from "@/config";
import { INITIAL_QUERY_PARAM } from "@/components/pages/ia-chat/utils";

export interface IaChatIdPageProps {
  /** Params de la ruta dinámica */
  readonly params: Promise<{ id: string }>;
}

export default function IaChatIdPage({ params }: Readonly<IaChatIdPageProps>) {
  const { id } = use(params);
  const t = useTranslations("iaChat");
  const searchParams = useSearchParams();
  const isMounted = useIsMounted();

  if (!isMounted) {
    return (
      <ChatPlaceholder
        text={t("starting")}
        className={LAYOUT_CLASSES.PAGE_HEIGHT}
      />
    );
  }

  return (
    <ChatConversation
      key={id}
      id={id}
      initialQuery={searchParams.get(INITIAL_QUERY_PARAM)}
    />
  );
}
