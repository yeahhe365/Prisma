import {
  type Dispatch,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  type SetStateAction,
  useMemo,
} from 'react';
import type { ChatGroup, ChatSession } from '@/types';
import GroupSection from '@/components/sidebar/GroupSection';
import SessionRows from '@/components/sidebar/SessionRows';
import {
  SIDEBAR_SESSION_DRAG_KEY,
  SIDEBAR_UNGROUPED_DROP_ID,
} from '@/components/sidebar/sidebarConstants';
import {
  categorizeSessionsByDate,
  groupSessionsByGroupId,
} from '@/components/sidebar/sessionListUtils';
import type {
  ActiveSidebarMenu,
  EditingSidebarItem,
  SetActiveSidebarMenu,
} from '@/components/sidebar/sidebarTypes';

type SessionListProps = {
  activeMenu: ActiveSidebarMenu;
  activeMenuRef: RefObject<HTMLDivElement | null>;
  currentSessionId: string | null;
  filteredSessions: ChatSession[];
  groups: ChatGroup[];
  editingGroup: EditingSidebarItem;
  editingSession: EditingSidebarItem;
  groupEditInputRef: RefObject<HTMLInputElement | null>;
  sessionEditInputRef: RefObject<HTMLInputElement | null>;
  dragOverGroupId: string | null;
  onClose: () => void;
  onDeleteSession: (id: string, event: MouseEvent) => void;
  onDeleteGroup: (id: string) => void;
  onDuplicateSession: (id: string) => void;
  onEmptySpaceClick: (event: MouseEvent<HTMLDivElement>) => void;
  onExportSession: (id: string) => void;
  onGroupEditChange: (title: string) => void;
  onGroupEditConfirm: () => void;
  onGroupEditKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onMoveSessionToGroup: (sessionId: string, groupId: string | null) => void;
  onRenameGroupStart: (group: ChatGroup) => void;
  onRenameSessionStart: (session: ChatSession) => void;
  onSelectSession: (id: string) => void;
  onSessionEditChange: (title: string) => void;
  onSessionEditConfirm: () => void;
  onSessionEditKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onTogglePinSession: (id: string) => void;
  onToggleGroupExpansion: (id: string) => void;
  sessions: ChatSession[];
  setActiveMenu: SetActiveSidebarMenu;
  setDragOverGroupId: Dispatch<SetStateAction<string | null>>;
};

const SessionList = ({
  activeMenu,
  activeMenuRef,
  currentSessionId,
  dragOverGroupId,
  editingGroup,
  editingSession,
  filteredSessions,
  groupEditInputRef,
  groups,
  onClose,
  onDeleteGroup,
  onDeleteSession,
  onDuplicateSession,
  onEmptySpaceClick,
  onExportSession,
  onGroupEditChange,
  onGroupEditConfirm,
  onGroupEditKeyDown,
  onMoveSessionToGroup,
  onRenameGroupStart,
  onRenameSessionStart,
  onSelectSession,
  onSessionEditChange,
  onSessionEditConfirm,
  onSessionEditKeyDown,
  onTogglePinSession,
  onToggleGroupExpansion,
  sessionEditInputRef,
  sessions,
  setActiveMenu,
  setDragOverGroupId,
}: SessionListProps) => {
  const sessionsByGroupId = useMemo(
    () => groupSessionsByGroupId(filteredSessions, groups),
    [filteredSessions, groups],
  );
  const sortedGroups = useMemo(
    () =>
      [...groups].sort((firstGroup, secondGroup) => secondGroup.createdAt - firstGroup.createdAt),
    [groups],
  );
  const ungroupedSessions = useMemo(() => sessionsByGroupId.get(null) || [], [sessionsByGroupId]);
  const pinnedUngroupedSessions = useMemo(
    () => ungroupedSessions.filter((session) => session.isPinned),
    [ungroupedSessions],
  );
  const ungroupedBuckets = useMemo(
    () => categorizeSessionsByDate(ungroupedSessions.filter((session) => !session.isPinned)),
    [ungroupedSessions],
  );

  const handleDrop = (event: DragEvent, groupId: string | null) => {
    event.preventDefault();
    event.stopPropagation();
    const sessionId = event.dataTransfer.getData(SIDEBAR_SESSION_DRAG_KEY);
    if (sessionId) {
      onMoveSessionToGroup(sessionId, groupId);
    }
    setDragOverGroupId(null);
  };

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

  const hasGroups = sortedGroups.length > 0;
  const hasAnySessions = sessions.length > 0;
  const hasVisibleSessions = filteredSessions.length > 0;

  return (
    <div
      data-sidebar-session-scroller
      className="custom-scrollbar flex-grow cursor-ew-resize overflow-y-auto p-2"
      onClick={onEmptySpaceClick}
    >
      {!hasAnySessions && !hasGroups ? (
        <p className="cursor-auto p-4 text-center text-xs text-[var(--theme-text-tertiary)] sm:text-sm">
          暂无对话记录
        </p>
      ) : !hasVisibleSessions && !hasGroups ? (
        <p className="cursor-auto p-4 text-center text-xs text-[var(--theme-text-tertiary)] sm:text-sm">
          未找到结果
        </p>
      ) : (
        <div
          data-sidebar-session-list
          className={`min-h-[50px] cursor-auto rounded-lg transition-colors ${
            dragOverGroupId === SIDEBAR_UNGROUPED_DROP_ID
              ? 'bg-[var(--theme-bg-accent)]/10 ring-2 ring-[var(--theme-bg-accent)]/50 ring-inset'
              : ''
          }`}
          onDragOver={(event) => {
            event.preventDefault();
            event.dataTransfer.dropEffect = 'move';
          }}
          onDragEnter={() => setDragOverGroupId(SIDEBAR_UNGROUPED_DROP_ID)}
          onDragLeave={(event) => {
            if (event.currentTarget.contains(event.relatedTarget as Node)) return;
            setDragOverGroupId(null);
          }}
          onDrop={(event) => handleDrop(event, null)}
        >
          {sortedGroups.map((group) => (
            <GroupSection
              key={group.id}
              {...rowProps}
              dragOverGroupId={dragOverGroupId}
              editingGroup={editingGroup}
              group={group}
              groupEditInputRef={groupEditInputRef}
              groupSessions={sessionsByGroupId.get(group.id) || []}
              onDeleteGroup={onDeleteGroup}
              onDrop={handleDrop}
              onGroupEditChange={onGroupEditChange}
              onGroupEditConfirm={onGroupEditConfirm}
              onGroupEditKeyDown={onGroupEditKeyDown}
              onRenameGroupStart={onRenameGroupStart}
              onToggleGroupExpansion={onToggleGroupExpansion}
              setDragOverGroupId={setDragOverGroupId}
            />
          ))}

          {pinnedUngroupedSessions.length > 0 && (
            <div>
              <div className="px-3 pb-1 pt-4 text-sm font-medium text-[var(--theme-text-primary)]">
                已置顶
              </div>
              <SessionRows sessions={pinnedUngroupedSessions} {...rowProps} />
            </div>
          )}

          {ungroupedBuckets.map((bucket) => (
            <div key={bucket.title}>
              <div className="px-3 pb-1 pt-4 text-sm font-medium text-[var(--theme-text-primary)]">
                {bucket.title}
              </div>
              <SessionRows sessions={bucket.sessions} {...rowProps} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SessionList;
