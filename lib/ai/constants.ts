/**
 * @file constants.ts
 * @description Constantes del chat de IA compartidas por cliente y servidor (el cliente las importa: nada exclusivo del servidor aquí).
 */

/**
 * @name CHAT_API_PATH
 * @description Endpoint del route handler del chat.
 */
export const CHAT_API_PATH = "/api/chat";

/**
 * @name CHAT_ERROR_CODE
 * @description Códigos de error que el endpoint devuelve como texto y el cliente traduce.
 */
export const CHAT_ERROR_CODE = {
  RATE_LIMITED: "RATE_LIMITED",
  INVALID_REQUEST: "INVALID_REQUEST",
  UNAVAILABLE: "UNAVAILABLE",
} as const;
