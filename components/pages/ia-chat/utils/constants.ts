/**
 * @file constants.ts
 * @description Constantes del chat de IA.
 */

/**
 * @name INITIAL_QUERY_PARAM
 * @description Query param con la primera pregunta al abrir una conversación nueva.
 */
export const INITIAL_QUERY_PARAM = "q";

/**
 * @name CHAT_HISTORY_STORAGE
 * @description Claves de localStorage, tope de conversaciones guardadas y evento que avisa cambios.
 */
export const CHAT_HISTORY_STORAGE = {
  keyPrefix: "ia-chat:",
  indexKey: "ia-chat:index",
  maxConversations: 20,
  changeEvent: "ia-chat:change",
} as const;
