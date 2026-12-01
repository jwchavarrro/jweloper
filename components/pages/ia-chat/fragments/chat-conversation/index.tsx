/**
 * @file index.tsx
 * @description Conversación del chat de IA: envía preguntas al endpoint, muestra la respuesta
 * en streaming y guarda el historial en el navegador.
 */

"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

// Import of components custom
import { Typography } from "@/components/atomic-design/atoms";
import { Button } from "@/components/atomic-design/molecules";
import { InputSearch } from "@/components/pages/ia-chat/components";
import { ChatMessage } from "@/components/pages/ia-chat/fragments/chat-message";
import { ChatPlaceholder } from "@/components/pages/ia-chat/fragments/chat-placeholder";

// Import of utilities
import { CHAT_API_PATH, CHAT_ERROR_CODE } from "@/lib/ai/constants";
import { LAYOUT_CLASSES } from "@/config";
import { cn } from "@/lib/utils";
import { getMessageText } from "@/lib/ai/message-text";
import {
  readChatHistory,
  saveChatHistory,
} from "@/components/pages/ia-chat/utils";

/**
 * @name ERROR_MESSAGE_KEYS
 * @description Clave de `iaChat.errors` según el código que devuelve el endpoint.
 */
const ERROR_MESSAGE_KEYS = {
  [CHAT_ERROR_CODE.RATE_LIMITED]: "rateLimited",
  [CHAT_ERROR_CODE.UNAVAILABLE]: "unavailable",
  [CHAT_ERROR_CODE.INVALID_REQUEST]: "generic",
} as const;

/**
 * @name getErrorMessageKey
 * @description Traduce el error del transporte a una clave de mensaje.
 */
const getErrorMessageKey = (error: Error) =>
  ERROR_MESSAGE_KEYS[error.message as keyof typeof ERROR_MESSAGE_KEYS] ??
  "generic";

export interface ChatConversationProps {
  /** Id de la conversación (segmento `[id]` de la URL) */
  readonly id: string;
  /** Primera pregunta llegada por query param, si es una conversación nueva */
  readonly initialQuery: string | null;
}

/**
 * @name ChatConversation
 * @description Chat contra `/api/chat` con historial persistido por id.
 */
export const ChatConversation = ({
  id,
  initialQuery,
}: Readonly<ChatConversationProps>) => {
  // Hooks
  const t = useTranslations("iaChat");
  const locale = useLocale();
  const [initialMessages] = useState(() => readChatHistory(id));
  const [input, setInput] = useState("");

  const { messages, sendMessage, regenerate, status, error } = useChat({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: CHAT_API_PATH,
      body: { locale },
    }),
    onFinish: ({ messages: finishedMessages }) =>
      saveChatHistory(id, finishedMessages),
  });

  // Validations
  const isBusy = status === "submitted" || status === "streaming";
  const visibleMessages = messages.filter(
    (message) => message.role !== "system"
  );

  // Envía la pregunta inicial y la quita de la URL para que recargar no la reenvíe.
  // Diferido y cancelable: en Strict Mode el desmontaje simulado llama a `chat.stop()`,
  // así solo se envía en el montaje definitivo.
  useEffect(() => {
    if (!initialQuery?.trim() || initialMessages.length > 0) return;

    const timer = setTimeout(() => {
      window.history.replaceState(null, "", window.location.pathname);
      sendMessage({ text: initialQuery.trim() });
    });
    return () => clearTimeout(timer);
  }, [initialQuery, initialMessages.length, sendMessage]);

  // Handlers
  /**
   * @name handleSubmit
   * @description Envía una nueva pregunta si no hay una respuesta en curso.
   * @param value Texto del input
   */
  const handleSubmit = (value: string) => {
    if (isBusy || !value.trim()) return;
    sendMessage({ text: value.trim() });
    setInput("");
  };

  return (
    <div
      className={cn(
        LAYOUT_CLASSES.PAGE_HEIGHT,
        "flex flex-col overflow-y-auto"
      )}
    >
      {/* Chat Messages */}
      <div className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        {visibleMessages.length === 0 && !error && (
          <ChatPlaceholder text={t("starting")} className="h-full" />
        )}

        <ul
          className="space-y-6"
          aria-live="polite"
          aria-label={t("conversationLabel")}
        >
          {visibleMessages.map((message) => (
            <ChatMessage
              key={message.id}
              role={message.role === "user" ? "user" : "assistant"}
              text={getMessageText(message)}
            />
          ))}
        </ul>

        {status === "submitted" && (
          <Typography
            variant="small"
            className="mt-6 text-muted-foreground animate-pulse"
          >
            {t("thinking")}
          </Typography>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-col items-start gap-2 text-destructive"
          >
            <Typography variant="small">
              {t(`errors.${getErrorMessageKey(error)}`)}
            </Typography>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => regenerate()}
            >
              {t("retry")}
            </Button>
          </div>
        )}
      </div>

      {/* Input Search */}
      <div className="flex flex-col items-center sticky bottom-0 left-0 bg-background z-10">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <InputSearch
            placeholder={t("placeholder")}
            size="lg"
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
          />
        </div>
        <Typography
          variant="small"
          className="text-xs! text-muted-foreground text-center"
        >
          {t("disclaimer")}
        </Typography>
      </div>
    </div>
  );
};
