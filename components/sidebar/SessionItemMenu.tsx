import type { RefObject, MouseEvent } from 'react';
import { Copy, Download, Pin, PinOff, SquarePen, Trash2 } from 'lucide-react';
import type { ChatSession } from '@/types';
import {
  SIDEBAR_MENU_ITEM_DANGER_CLASS,
  SIDEBAR_MENU_ITEM_NORMAL_CLASS,
} from '@/components/sidebar/sidebarConstants';
import type { SetActiveSidebarMenu } from '@/components/sidebar/sidebarTypes';

type SessionItemMenuProps = {
  menuRef: RefObject<HTMLDivElement | null>;
  onDeleteSession: (id: string, event: MouseEvent) => void;
  onDuplicateSession: (id: string) => void;
  onExportSession: (id: string) => void;
  onRenameSessionStart: (session: ChatSession) => void;
  onTogglePinSession: (id: string) => void;
  session: ChatSession;
  setActiveMenu: SetActiveSidebarMenu;
};

const SessionItemMenu = ({
  menuRef,
  onDeleteSession,
  onDuplicateSession,
  onExportSession,
  onRenameSessionStart,
  onTogglePinSession,
  session,
  setActiveMenu,
}: SessionItemMenuProps) => (
  <div
    ref={menuRef}
    className="absolute right-3 top-9 z-10 w-40 rounded-md border border-[var(--theme-border-secondary)] bg-[var(--theme-bg-primary)] py-1 shadow-lg"
    role="menu"
    aria-label={`${session.title} 操作`}
  >
    <button
      type="button"
      onClick={() => {
        onRenameSessionStart(session);
        setActiveMenu(null);
      }}
      className={SIDEBAR_MENU_ITEM_NORMAL_CLASS}
      role="menuitem"
    >
      <SquarePen size={14} strokeWidth={2} />
      <span>编辑</span>
    </button>
    <button
      type="button"
      onClick={() => {
        onTogglePinSession(session.id);
        setActiveMenu(null);
      }}
      className={SIDEBAR_MENU_ITEM_NORMAL_CLASS}
      role="menuitem"
    >
      {session.isPinned ? <PinOff size={14} strokeWidth={2} /> : <Pin size={14} strokeWidth={2} />}
      <span>{session.isPinned ? '取消置顶' : '置顶'}</span>
    </button>
    <button
      type="button"
      onClick={() => {
        onDuplicateSession(session.id);
        setActiveMenu(null);
      }}
      className={SIDEBAR_MENU_ITEM_NORMAL_CLASS}
      role="menuitem"
    >
      <Copy size={14} strokeWidth={2} />
      <span>创建副本</span>
    </button>
    <button
      type="button"
      onClick={() => {
        onExportSession(session.id);
        setActiveMenu(null);
      }}
      className={SIDEBAR_MENU_ITEM_NORMAL_CLASS}
      role="menuitem"
      title="导出对话"
    >
      <Download size={14} strokeWidth={2} />
      <span>导出对话</span>
    </button>
    <button
      type="button"
      onClick={(event) => {
        onDeleteSession(session.id, event);
        setActiveMenu(null);
      }}
      className={SIDEBAR_MENU_ITEM_DANGER_CLASS}
      role="menuitem"
    >
      <Trash2 size={14} strokeWidth={2} />
      <span>删除</span>
    </button>
  </div>
);

export default SessionItemMenu;
