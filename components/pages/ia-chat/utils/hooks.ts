/**
 * @file hooks.ts
 * @description Hooks del chat de IA.
 */

import { useSyncExternalStore } from "react";

// Import of utilities
import { CHAT_HISTORY_STORAGE } from "./constants";
import { readChatSummaries } from "./functions";

// Import of types
import type { ChatSummary } from "./types";

/**
 * @name EMPTY_SUMMARIES
 * @description Snapshot del servidor (no hay localStorage): lista vacía.
 */
const EMPTY_SUMMARIES = "[]";

/**
 * @name subscribe
 * @description Escucha cambios del historial en esta pestaña (evento propio) y en otras (`storage`).
 */
const subscribe = (onChange: () => void) => {
  window.addEventListener(CHAT_HISTORY_STORAGE.changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHAT_HISTORY_STORAGE.changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
};

/**
 * @name useChatList
 * @description Conversaciones guardadas en el navegador, la más reciente primero.
 */
export const useChatList = (): ChatSummary[] =>
  JSON.parse(
    useSyncExternalStore(subscribe, readChatSummaries, () => EMPTY_SUMMARIES)
  ) as ChatSummary[];
