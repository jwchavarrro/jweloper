/**
 * @file index.tsx
 * @description Mensaje centrado del chat mientras no hay conversación que mostrar.
 */

// Import of components custom
import { Typography } from "@/components/atomic-design/atoms";

// Import of utilities
import { cn } from "@/lib/utils";

export interface ChatPlaceholderProps {
  /** Texto a mostrar */
  readonly text: string;
  /** Clases del contenedor (alto según dónde se use) */
  readonly className?: string;
}

/**
 * @name ChatPlaceholder
 * @description Texto centrado para estados de carga o conversación vacía.
 */
export const ChatPlaceholder = ({
  text,
  className,
}: Readonly<ChatPlaceholderProps>) => (
  <div className={cn("flex items-center justify-center", className)}>
    <Typography variant="p" className="text-center">
      {text}
    </Typography>
  </div>
);
