/**
 * @file index.tsx
 * @description Renderiza el markdown de las respuestas de la IA (negritas, listas y links).
 * react-markdown escapa el HTML y limpia URLs peligrosas por defecto.
 */

import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";

// Import of components custom
import { Typography } from "@/components/atomic-design/atoms";

/**
 * @name REMARK_PLUGINS
 * @description GFM convierte en link las URLs sueltas que devuelve la IA.
 */
const REMARK_PLUGINS = [remarkGfm];

/**
 * @name MARKDOWN_COMPONENTS
 * @description Elementos de markdown mapeados a los átomos y estilos del proyecto.
 */
const MARKDOWN_COMPONENTS: Components = {
  p: ({ children }) => (
    <Typography variant="p" className="mt-0!">
      {children}
    </Typography>
  ),
  ul: ({ children }) => (
    <ul className="list-disc ml-5 space-y-1">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal ml-5 space-y-1">{children}</ol>
  ),
  // Sin <p> de Typography: un <li> puede contener sublistas y un <p> no.
  li: ({ children }) => <li className="font-text leading-7">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ href, children }) => (
    <Link
      href={href ?? ""}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-4 break-all hover:text-primary"
    >
      {children}
    </Link>
  ),
};

export interface ChatMarkdownProps {
  /** Texto en markdown */
  readonly text: string;
}

/**
 * @name ChatMarkdown
 * @description Muestra una respuesta en markdown con el estilo del chat.
 */
export const ChatMarkdown = ({ text }: Readonly<ChatMarkdownProps>) => (
  <div className="space-y-3">
    <Markdown components={MARKDOWN_COMPONENTS} remarkPlugins={REMARK_PLUGINS}>
      {text}
    </Markdown>
  </div>
);
