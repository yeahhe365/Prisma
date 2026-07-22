import type { KeyboardEvent, MouseEvent, RefObject } from 'react';
import { MoreHorizontal, Pin } from 'lucide-react';
import type { ChatSession } from '@/types';
import SessionItemMenu from '@/components/sidebar/SessionItemMenu';
import { SIDEBAR_SESSION_DRAG_KEY } from '@/components/sidebar/sidebarConstants';
import type {
  ActiveSidebarMenu,
  EditingSidebarItem,
  SetActiveSidebarMenu,
} from '@/components/sidebar/sidebarTypes';
import { isCompactViewport } from '@/utils/viewport';

export type SessionRowProps = {
  activeMenu: ActiveSidebarMenu;
  activeMenuRef: RefObject<HTMLDivElement | null>;
  currentSessionId: string | null;
  editingSession: EditingSidebarItem;
  onClose: () => void;
  onDeleteSession: (id: string, event: MouseEvent) => void;
  onDuplicateSession: (id: string) => void;
  onExportSession: (id: string) => void;
  onRenameSessionStart: (session: ChatSession) => void;
  onSelectSession: (id: string) => void;
  onSessionEditChange: (title: string) => void;
  onSessionEditConfirm: () => void;
  onSessionEditKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onTogglePinSession: (id: string) => void;
  session: ChatSession;
  sessionEditInputRef: RefObject<HTMLInputElement | null>;
  setActiveMenu: SetActiveSidebarMenu;
};

const SessionRow = ({
  activeMenu,
  activeMenuRef,
  currentSessionId,
  editingSession,
  onClose,
  onDeleteSession,
  onDuplicateSession,
  onExportSession,
  onRenameSessionStart,
  onSelectSession,
  onSessionEditChange,
  onSessionEditConfirm,
  onSessionEditKeyDown,
  onTogglePinSession,
  session,
  sessionEditInputRef,
  setActiveMenu,
}: SessionRowProps) => {
  const isCurrentSession = currentSessionId === session.id;
  const isEditingSession = editingSession?.id === session.id;
  const isMenuOpen = activeMenu?.type === 'session' && activeMenu.id === session.id;

  return (
    <div
      data-session-row
      draggable
      onContextMenu={(event) => {
        event.preventDefault();
        setActiveMenu({ type: 'session', id: session.id });
      }}
      onDragStart={(event) => {
        event.dataTransfer.setData(SIDEBAR_SESSION_DRAG_KEY, session.id);
        event.dataTransfer.effectAllowed = 'move';
      }}
      className={`group relative my-0.5 rounded-lg transition-colors duration-100 ease-out ${
        isCurrentSession ? 'bg-[var(--theme-bg-tertiary)]' : ''
      } ${isMenuOpen ? 'z-20' : ''}`}
    >
      <div
        className={`relative w-full rounded-lg py-2 pl-2.5 pr-1 text-left text-sm transition-colors ${
          isCurrentSession
            ? 'text-[var(--theme-text-primary)]'
            : 'text-[var(--theme-text-secondary)] hover:bg-[var(--theme-bg-tertiary)] hover:text-[var(--theme-text-primary)]'
        }`}
      >
        {isEditingSession ? (
          <input
            ref={sessionEditInputRef}
            type="text"
            value={editingSession.title}
            onChange={(event) => onSessionEditChange(event.target.value)}
            onBlur={onSessionEditConfirm}
            onKeyDown={onSessionEditKeyDown}
            onClick={(event) => event.stopPropagation()}
            className="w-full rounded-md border border-[var(--theme-border-focus)] bg-transparent px-1 py-0 text-sm font-medium text-[var(--theme-text-primary)] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              onSelectSession(session.id);
              if (isCompactViewport()) onClose();
            }}
            className="flex w-full min-w-0 items-center pr-8 text-inherit"
            aria-current={isCurrentSession ? 'page' : undefined}
          >
            {session.isPinned && (
              <Pin
                size={12}
                className="mr-2 shrink-0 text-[var(--theme-text-link)]"
                strokeWidth={2}
              />
            )}
            <span className="truncate font-medium" title={session.title}>
              {session.title}
            </span>
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setActiveMenu((currentMenu) =>
            currentMenu?.type === 'session' && currentMenu.id === session.id
              ? null
              : { type: 'session', id: session.id },
          );
        }}
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--theme-text-tertiary)] opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto focus:opacity-100 focus:pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--theme-border-focus)]"
        aria-label={`打开 ${session.title} 操作菜单`}
        aria-haspopup="menu"
        aria-expanded={isMenuOpen}
      >
        <MoreHorizontal size={16} strokeWidth={2} />
      </button>
      {isMenuOpen && (
        <SessionItemMenu
          menuRef={activeMenuRef}
          onDeleteSession={onDeleteSession}
          onDuplicateSession={onDuplicateSession}
          onExportSession={onExportSession}
          onRenameSessionStart={onRenameSessionStart}
          onTogglePinSession={onTogglePinSession}
          session={session}
          setActiveMenu={setActiveMenu}
        />
      )}
    </div>
  );
};

export default SessionRow;
