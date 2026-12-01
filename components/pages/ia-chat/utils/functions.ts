/**
 * @file functions.ts
 * @description Lectura y guardado del historial de cada conversación en localStorage.
 * El storage puede fallar (modo privado, cuota llena): en ese caso el chat sigue en memoria.
 */

import { z } from "zod";

// Import of utilities
import { CHAT_HISTORY_STORAGE } from "./constants";
import { getMessageText } from "@/lib/ai/message-text";

// Import of types
import type { UIMessage } from "ai";

/**
 * @name STORED_MESSAGES_SCHEMA
 * @description Forma guardada: solo mensajes de usuario/asistente con partes de texto.
 * Lo leído del navegador no es confiable, por eso se valida.
 */
const STORED_MESSAGES_SCHEMA = z.array(
  z.object({
    id: z.string(),
    role: z.enum(["user", "assistant"]),
    parts: z.array(z.object({ type: z.literal("text"), text: z.string() })),
  })
);

/**
 * @name IDS_SCHEMA
 * @description Índice de ids guardados (del más viejo al más nuevo).
 */
const IDS_SCHEMA = z.array(z.string());

/**
 * @name getStorageKey
 * @description Clave de localStorage de una conversación.
 */
const getStorageKey = (id: string): string =>
  `${CHAT_HISTORY_STORAGE.keyPrefix}${id}`;

/**
 * @name readJson
 * @description Lee y valida un valor de localStorage; `null` si no existe, no valida o el storage falla.
 */
const readJson = <T>(key: string, schema: z.ZodType<T>): T | null => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};

/**
 * @name toStoredMessages
 * @description Deja solo los mensajes y partes de texto que se guardan.
 */
const toStoredMessages = (
  messages: UIMessage[]
): z.infer<typeof STORED_MESSAGES_SCHEMA> =>
  messages.flatMap((message) =>
    message.role === "system"
      ? []
      : [
          {
            id: message.id,
            role: message.role,
            parts: message.parts.flatMap((part) =>
              part.type === "text" ? [{ type: part.type, text: part.text }] : []
            ),
          },
        ]
  );

/**
 * @name readChatHistory
 * @description Mensajes guardados de la conversación (vacío si no hay o no son válidos).
 * @param id Id de la conversación.
 */
export const readChatHistory = (id: string): UIMessage[] =>
  readJson(getStorageKey(id), STORED_MESSAGES_SCHEMA) ?? [];

/**
 * @name saveChatHistory
 * @description Guarda la conversación y borra las más viejas al pasar el tope.
 * @param id Id de la conversación.
 * @param messages Mensajes actuales.
 */
export const saveChatHistory = (id: string, messages: UIMessage[]): void => {
  const ids = [
    ...(readJson(CHAT_HISTORY_STORAGE.indexKey, IDS_SCHEMA) ?? []).filter(
      (storedId) => storedId !== id
    ),
    id,
  ];
  const expiredIds = ids.slice(
    0,
    Math.max(0, ids.length - CHAT_HISTORY_STORAGE.maxConversations)
  );

  try {
    localStorage.setItem(
      getStorageKey(id),
      JSON.stringify(toStoredMessages(messages))
    );
    expiredIds.forEach((expiredId) =>
      localStorage.removeItem(getStorageKey(expiredId))
    );
    localStorage.setItem(
      CHAT_HISTORY_STORAGE.indexKey,
      JSON.stringify(ids.slice(expiredIds.length))
    );
    window.dispatchEvent(new Event(CHAT_HISTORY_STORAGE.changeEvent));
  } catch (error) {
    // El chat sigue funcionando en memoria; solo se pierde al recargar.
    console.error("[ia-chat] Could not save chat history", error);
  }
};

/**
 * @name deleteChatHistory
 * @description Borra una conversación guardada y avisa del cambio.
 * @param id Id de la conversación.
 */
export const deleteChatHistory = (id: string): void => {
  const ids = (
    readJson(CHAT_HISTORY_STORAGE.indexKey, IDS_SCHEMA) ?? []
  ).filter((storedId) => storedId !== id);

  try {
    localStorage.removeItem(getStorageKey(id));
    localStorage.setItem(CHAT_HISTORY_STORAGE.indexKey, JSON.stringify(ids));
    window.dispatchEvent(new Event(CHAT_HISTORY_STORAGE.changeEvent));
  } catch (error) {
    console.error("[ia-chat] Could not delete chat history", error);
  }
};

/**
 * @name getChatTitle
 * @description Título de la conversación: texto de la primera pregunta.
 */
const getChatTitle = (messages: UIMessage[]): string =>
  getMessageText(messages.find((message) => message.role === "user"));

/**
 * @name readChatSummaries
 * @description Conversaciones guardadas (la más reciente primero), serializadas para que
 * `useSyncExternalStore` compare el snapshot por valor.
 */
export const readChatSummaries = (): string =>
  JSON.stringify(
    [...(readJson(CHAT_HISTORY_STORAGE.indexKey, IDS_SCHEMA) ?? [])]
      .reverse()
      .map((id) => ({ id, title: getChatTitle(readChatHistory(id)) }))
      .filter((summary) => summary.title)
  );
