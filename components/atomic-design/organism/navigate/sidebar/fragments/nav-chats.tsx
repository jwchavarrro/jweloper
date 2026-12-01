/**
 * @file nav-chats.tsx
 * @description Sección de chats en la barra lateral: lista, chat activo y eliminación.
 */

"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Import of utilities
import { getSidebarIcon } from "../utils";
import { Link, usePathname } from "@/app/[locale]/i18n-navigation";

// Import of types
import type { ChatItemType } from "../utils/types";

export interface NavChatsProps {
  /** Chats a listar */
  readonly chats: ChatItemType[];
  /** Elimina un chat; sin él no se muestra la acción */
  readonly onDelete?: (chat: ChatItemType) => void;
}

/**
 * @name NavChats
 * @description Lista de chats con enlace, estado activo y acción de eliminar.
 */
export function NavChats({ chats, onDelete }: Readonly<NavChatsProps>) {
  const t = useTranslations("navigation");
  const pathname = usePathname();

  // Sin chats no se muestra el grupo (evita un título vacío)
  if (chats.length === 0) return null;

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel>{t("chats")}</SidebarGroupLabel>
      <SidebarMenu>
        {chats.map((item) => {
          const Icon = getSidebarIcon(item.icon);
          return (
            <SidebarMenuItem key={item.id}>
              <SidebarMenuButton asChild isActive={pathname === item.url}>
                <Link href={item.url}>
                  <Icon />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuButton>
              {onDelete && (
                <SidebarMenuAction
                  showOnHover
                  onClick={() => onDelete(item)}
                  aria-label={t("deleteChat", { name: item.name })}
                >
                  <Trash2 />
                </SidebarMenuAction>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
