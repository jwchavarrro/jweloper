/**
 * @file index.tsx
 * @description Burbuja de un mensaje del chat de IA (usuario o asistente).
 */

// Import of components custom
import { Typography } from "@/components/atomic-design/atoms";
import { ChatMarkdown } from "@/components/pages/ia-chat/fragments/chat-markdown";

// Import of utilities
import { cn } from "@/lib/utils";

/**
 * @name MESSAGE_VARIANTS
 * @description Alineación y estilo de la burbuja según el rol.
 */
const MESSAGE_VARIANTS = {
  user: {
    row: "justify-end",
    bubble: "bg-muted-foreground text-muted animate-in slide-in-from-bottom-10",
  },
  assistant: {
    row: "justify-start",
    bubble: "bg-muted animate-in slide-in-from-top-10",
  },
} as const;

export interface ChatMessageProps {
  /** Autor del mensaje */
  readonly role: keyof typeof MESSAGE_VARIANTS;
  /** Texto del mensaje */
  readonly text: string;
}

/**
 * @name ChatMessage
 * @description Muestra un mensaje alineado según su autor.
 */
export const ChatMessage = ({ role, text }: Readonly<ChatMessageProps>) => (
  <li className={cn("flex", MESSAGE_VARIANTS[role].row)}>
    <div
      className={cn(
        "max-w-[80%] rounded-md px-4 py-2 duration-300 ease-in-out",
        MESSAGE_VARIANTS[role].bubble
      )}
    >
      {role === "assistant" ? (
        <ChatMarkdown text={text} />
      ) : (
        <Typography variant="p" className="whitespace-pre-wrap">
          {text}
        </Typography>
      )}
    </div>
  </li>
);
