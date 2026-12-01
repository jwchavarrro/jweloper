/**
 * @file app-sidebar.tsx
 * @description Componente para la barra lateral de navegación.
 */

"use client";

import { EqualNot } from "lucide-react";

import { Link } from "@/app/[locale]/i18n-navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Import of fragments
import { NavChats, NavMain, NavSecondary } from "../fragments";

// Import of types
import type { ChatItemType, SidebarDataType } from "../utils/types";

export interface AppSidebarProps {
  data: SidebarDataType;
  chats?: ChatItemType[];
  onDeleteChat?: (chat: ChatItemType) => void;
}

export const AppSidebar: React.FC<Readonly<AppSidebarProps>> = ({
  data,
  chats = [],
  onDeleteChat,
  ...props
}) => {
  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="text-foreground flex items-center justify-center">
                  <EqualNot className="size-8" />
                  <span className="text-xl font-bold font-text uppercase tracking-wide">
                    Jweloper
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavChats chats={chats} onDelete={onDeleteChat} />
        <NavSecondary className="mt-auto" />
      </SidebarContent>
    </Sidebar>
  );
};
