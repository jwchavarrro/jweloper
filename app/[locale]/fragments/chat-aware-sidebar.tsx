/**
 * @file chat-aware-sidebar.tsx
 * @description Conecta el Sidebar genérico con las conversaciones del chat de IA guardadas en el navegador.
 */

"use client";

// Import of components custom
import { Sidebar } from "@/components/atomic-design/organism/navigate";

// Import of utilities
import { APP_ROUTES } from "@/config";
import { usePathname, useRouter } from "@/app/[locale]/i18n-navigation";
import { SIDEBAR_DATA } from "@/components/atomic-design/organism/navigate/sidebar/utils";
import {
  deleteChatHistory,
  useChatList,
} from "@/components/pages/ia-chat/utils";

// Import of types
import type { ChatItemType } from "@/components/atomic-design/organism/navigate/sidebar/utils/types";

/**
 * @name CHAT_ICON
 * @description Icono de cada conversación (clave de `SIDEBAR_ICONS`).
 */
const CHAT_ICON = "MessageSquare";

export interface ChatAwareSidebarProps {
  readonly children: React.ReactNode;
}

/**
 * @name ChatAwareSidebar
 * @description Sidebar de la app con el listado de chats para navegar entre ellos y eliminarlos.
 */
export const ChatAwareSidebar = ({
  children,
}: Readonly<ChatAwareSidebarProps>) => {
  const router = useRouter();
  const pathname = usePathname();

  const chats: ChatItemType[] = useChatList().map((chat) => ({
    id: chat.id,
    name: chat.title,
    url: `${APP_ROUTES.PUBLIC.PORTFOLIO.IA_CHAT.IA_CHAT.path}/${chat.id}`,
    icon: CHAT_ICON,
  }));

  /**
   * @name handleDeleteChat
   * @description Borra el chat; si es el abierto, vuelve al inicio del chat.
   */
  const handleDeleteChat = (chat: ChatItemType) => {
    deleteChatHistory(chat.id);
    if (pathname === chat.url) {
      router.push(APP_ROUTES.PUBLIC.PORTFOLIO.IA_CHAT.IA_CHAT.path);
    }
  };

  return (
    <Sidebar data={SIDEBAR_DATA} chats={chats} onDeleteChat={handleDeleteChat}>
      {children}
    </Sidebar>
  );
};
