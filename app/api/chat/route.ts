/**
 * @file route.ts
 * @description Route handler del chat de IA: responde preguntas sobre el CV con Gemini (la API key nunca llega al navegador).
 */

import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

// Import of utilities
import { routing } from "@/app/[locale]/i18n-routing";
import { buildCvContext } from "@/lib/ai/build-cv-context";
import { isRateLimited } from "@/lib/ai/rate-limit";
import { CHAT_ERROR_CODE } from "@/lib/ai/constants";
import { getMessageText } from "@/lib/ai/message-text";
import {
  CHAT_INSTRUCTIONS,
  CHAT_LIMITS,
  GEMINI_MODEL_ID,
  MAX_OUTPUT_TOKENS,
  getLanguageReminder,
} from "@/lib/ai/server/constants";
import { LANGUAGE_NAMES, detectLanguage } from "@/lib/ai/detect-language";

/**
 * @name HTTP_STATUS
 * @description Códigos HTTP usados por el endpoint.
 */
const HTTP_STATUS = {
  BAD_REQUEST: 400,
  TOO_MANY_REQUESTS: 429,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * @name BODY_SCHEMA
 * @description Forma mínima del body; el contenido de los mensajes se valida después con el SDK.
 */
const BODY_SCHEMA = z.object({
  locale: z.enum(routing.locales),
  messages: z.array(z.unknown()).min(1).max(CHAT_LIMITS.maxMessages),
});

/**
 * @name getClientIp
 * @description IP del cliente según el proxy (Vercel la envía en `x-forwarded-for`).
 */
const getClientIp = (request: Request): string =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/**
 * @name isAllowedMessage
 * @description Solo mensajes de usuario/asistente con texto dentro del límite (bloquea roles `system` inyectados).
 */
const isAllowedMessage = (message: UIMessage): boolean => {
  if (message.role === "system") return false;
  const textLength = message.parts.reduce(
    (total, part) => total + (part.type === "text" ? part.text.length : 0),
    0
  );
  return textLength <= CHAT_LIMITS.maxMessageLength;
};

/**
 * @name errorResponse
 * @description Respuesta de error con un código que el cliente traduce.
 */
const errorResponse = (
  code: (typeof CHAT_ERROR_CODE)[keyof typeof CHAT_ERROR_CODE],
  status: number
): Response => new Response(code, { status });

/**
 * @name POST
 * @description Recibe la conversación y devuelve la respuesta del modelo en streaming.
 */
export async function POST(request: Request): Promise<Response> {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.error("[api/chat] GOOGLE_GENERATIVE_AI_API_KEY is not set");
    return errorResponse(
      CHAT_ERROR_CODE.UNAVAILABLE,
      HTTP_STATUS.SERVICE_UNAVAILABLE
    );
  }

  if (isRateLimited(getClientIp(request))) {
    return errorResponse(
      CHAT_ERROR_CODE.RATE_LIMITED,
      HTTP_STATUS.TOO_MANY_REQUESTS
    );
  }

  const body = BODY_SCHEMA.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return errorResponse(
      CHAT_ERROR_CODE.INVALID_REQUEST,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const validated = await safeValidateUIMessages({
    messages: body.data.messages,
  });
  if (!validated.success || !validated.data.every(isAllowedMessage)) {
    return errorResponse(
      CHAT_ERROR_CODE.INVALID_REQUEST,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const replyLanguage = detectLanguage(
    getMessageText(
      validated.data.findLast((message) => message.role === "user")
    )
  );

  const result = streamText({
    model: google(GEMINI_MODEL_ID),
    instructions: `${CHAT_INSTRUCTIONS}\n\n${await buildCvContext(body.data.locale)}\n\n${getLanguageReminder(replyLanguage ? LANGUAGE_NAMES[replyLanguage] : null)}`,
    messages: await convertToModelMessages(validated.data),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    onError: ({ error }) => console.error("[api/chat] Model error", error),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
