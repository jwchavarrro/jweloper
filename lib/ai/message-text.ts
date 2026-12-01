/**
 * @file message-text.ts
 * @description Utilidad compartida (cliente y servidor) para leer el texto de un mensaje del chat.
 */

// Import of types
import type { UIMessage } from "ai";

/**
 * @name getMessageText
 * @description Une las partes de texto de un mensaje (ignora otras partes como herramientas).
 * @param message Mensaje del chat, o `undefined` si no existe.
 */
export const getMessageText = (
  message: Pick<UIMessage, "parts"> | undefined
): string =>
  message?.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("") ?? "";
