import type { Dispatch, SetStateAction } from 'react';

export type ActiveSidebarMenu = {
  type: 'session' | 'group';
  id: string;
} | null;

export type SetActiveSidebarMenu = Dispatch<SetStateAction<ActiveSidebarMenu>>;

export type EditingSidebarItem = { id: string; title: string } | null;

export type RecentChatsOpenMode = 'hover' | 'focus' | 'click';
