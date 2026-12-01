/**
 * @file rate-limit.ts
 * @description Rate limit por clave (IP) con ventana deslizante en memoria.
 */

// Import of utilities
import { RATE_LIMIT } from "./server/constants";

// lazy: memoria por instancia del servidor (en serverless cada instancia cuenta aparte y se reinicia); mover a Upstash Ratelimit si hay abuso.
const requestsByKey = new Map<string, number[]>();

/**
 * @name pruneExpiredKeys
 * @description Borra las IPs sin peticiones dentro de la ventana para que el Map no crezca sin límite.
 * @param windowStart Inicio de la ventana actual.
 */
const pruneExpiredKeys = (windowStart: number): void => {
  requestsByKey.forEach((timestamps, key) => {
    if (timestamps.every((timestamp) => timestamp <= windowStart)) {
      requestsByKey.delete(key);
    }
  });
};

/**
 * @name isRateLimited
 * @description Registra la petición y devuelve `true` si la clave superó el límite de la ventana.
 * @param key Identificador del cliente (IP).
 * @param now Marca de tiempo actual (inyectable para pruebas).
 */
export const isRateLimited = (key: string, now = Date.now()): boolean => {
  const windowStart = now - RATE_LIMIT.windowMs;
  if (requestsByKey.size > RATE_LIMIT.maxTrackedKeys) {
    pruneExpiredKeys(windowStart);
  }
  const recent = (requestsByKey.get(key) ?? []).filter(
    (timestamp) => timestamp > windowStart
  );

  if (recent.length >= RATE_LIMIT.maxRequests) {
    requestsByKey.set(key, recent);
    return true;
  }

  requestsByKey.set(key, [...recent, now]);
  return false;
};
