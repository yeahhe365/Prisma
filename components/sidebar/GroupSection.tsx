import type { Dispatch, DragEvent, KeyboardEvent, RefObject, SetStateAction } from 'react';
import { ChevronDown, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react';
import type { ChatGroup, ChatSession } from '@/types';
import SessionRows from '@/components/sidebar/SessionRows';
import {
  SIDEBAR_MENU_ITEM_DANGER_CLASS,
  SIDEBAR_MENU_ITEM_NORMAL_CLASS,
} from '@/components/sidebar/sidebarConstants';
import type { SessionRowProps } from '@/components/sidebar/SessionRow';
import type { EditingSidebarItem } from '@/components/sidebar/sidebarTypes';

type GroupSectionProps = Omit<SessionRowProps, 'session'> & {
  dragOverGroupId: string | null;
  editingGroup: EditingSidebarItem;
  group: ChatGroup;
  groupEditInputRef: RefObject<HTMLInputElement | null>;
  groupSessions: ChatSession[];
  onDeleteGroup: (id: string) => void;
  onDrop: (event: DragEvent, groupId: string | null) => void;
  onGroupEditChange: (title: string) => void;
  onGroupEditConfirm: () => void;
  onGroupEditKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onRenameGroupStart: (group: ChatGroup) => void;
  onToggleGroupExpansion: (id: string) => void;
  setDragOverGroupId: Dispatch<SetStateAction<string | null>>;
};

const GroupSection = ({
  activeMenu,
  activeMenuRef,
  currentSessionId,
  dragOverGroupId,
  editingGroup,
  editingSession,
  group,
  groupEditInputRef,
  groupSessions,
  onClose,
  onDeleteGroup,
  onDeleteSession,
  onDrop,
  onDuplicateSession,
  onExportSession,
  onGroupEditChange,
  onGroupEditConfirm,
  onGroupEditKeyDown,
  onRenameGroupStart,
  onRenameSessionStart,
  onSelectSession,
  onSessionEditChange,
  onSessionEditConfirm,
  onSessionEditKeyDown,
  onToggleGroupExpansion,
  onTogglePinSession,
  sessionEditInputRef,
  setActiveMenu,
  setDragOverGroupId,
}: GroupSectionProps) => {
  const isExpanded = group.isExpanded ?? true;
  const isGroupMenuOpen = activeMenu?.type === 'group' && activeMenu.id === group.id;

  const rowProps = {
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
    sessionEditInputRef,
    setActiveMenu,
  };

  return (
    <div
      data-group-row
      className={`mb-1 rounded-lg transition-all duration-200 ${
        dragOverGroupId === group.id
          ? 'bg-[var(--theme-bg-accent)]/20 ring-2 ring-[var(--theme-bg-accent)]/50 ring-inset'
          : ''
      } ${isGroupMenuOpen ? 'relative z-20' : 'relative z-0'}`}
      onDragOver={(event) => {
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = 'move';
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragOverGroupId(group.id);
      }}
      onDragLeave={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDragOverGroupId(null);
      }}
      onDrop={(event) => onDrop(event, group.id)}
    >
      <div className="group flex items-center justify-between rounded-lg px-1 py-2 transition-colors hover:bg-[var(--theme-bg-tertiary)]">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
          onClick={(event) => {
            event.stopPropagation();
            onToggleGroupExpansion(group.id);
          }}
          aria-expanded={isExpanded}
        >
          <ChevronDown
            size={16}
            className={`shrink-0 text-[var(--theme-text-tertiary)] transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
            strokeWidth={2}
          />
          {editingGroup?.id === group.id ? (
            <input
              ref={groupEditInputRef}
              type="text"
              value={editingGroup.title}
              onChange={(event) => onGroupEditChange(event.target.value)}
              onBlur={onGroupEditConfirm}
              onKeyDown={onGroupEditKeyDown}
              onClick={(event) => event.stopPropagation()}
              className="w-full rounded-md border border-[var(--theme-border-focus)] bg-transparent px-1 py-0 text-sm font-semibold text-[var(--theme-text-primary)] outline-none"
            />
          ) : (
            <span className="truncate text-sm font-semibold text-[var(--theme-text-secondary)]">
              {group.title}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setActiveMenu((currentMenu) =>
              currentMenu?.type === 'group' && currentMenu.id === group.id
                ? null
                : { type: 'group', id: group.id },
            );
          }}
          className="rounded-full p-1 text-[var(--theme-text-tertiary)] opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto focus:opacity-100 focus:pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--theme-border-focus)]"
          aria-label={`打开 ${group.title} 分组菜单`}
          aria-haspopup="menu"
          aria-expanded={isGroupMenuOpen}
        >
          <MoreHorizontal size={16} strokeWidth={2} />
        </button>
      </div>

      {isGroupMenuOpen && (
        <div ref={activeMenuRef} className="relative z-10">
          <div
            className="absolute right-3 -top-1 w-40 rounded-md border border-[var(--theme-border-secondary)] bg-[var(--theme-bg-primary)] py-1 shadow-lg"
            role="menu"
            aria-label={`${group.title} 分组操作`}
          >
            <button
              type="button"
              className={SIDEBAR_MENU_ITEM_NORMAL_CLASS}
              role="menuitem"
              onClick={() => {
                onRenameGroupStart(group);
                setActiveMenu(null);
              }}
            >
              <SquarePen size={14} strokeWidth={2} />
              <span>编辑</span>
            </button>
            <button
              type="button"
              className={SIDEBAR_MENU_ITEM_DANGER_CLASS}
              role="menuitem"
              onClick={() => {
                onDeleteGroup(group.id);
                setActiveMenu(null);
              }}
            >
              <Trash2 size={14} strokeWidth={2} />
              <span>删除</span>
            </button>
          </div>
        </div>
      )}

      {isExpanded && (
        <div className="pb-1 pl-1">
          <SessionRows sessions={groupSessions} {...rowProps} />
        </div>
      )}
    </div>
  );
};

export default GroupSection;
