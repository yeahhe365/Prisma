import { useState, useEffect, useCallback } from 'react';
import type { ChatSession, ChatMessage, ModelOption, ChatGroup } from '@/types';
import {
  getAllSessions,
  getAllGroups,
  putSession,
  putGroup,
  deleteSession as deleteFromDB,
  deleteGroup as deleteGroupFromDB,
  autoCleanup,
  migrateFromLocalStorage,
} from '@/services/storage';
import {
  cloneMessagesWithFreshIds,
  createDuplicateTitle,
  createSessionTitle,
} from '@/services/sessionUtils';

const persistSession = (session: ChatSession, errorMessage: string) => {
  putSession(session).catch((error) => console.error(errorMessage, error));
};

const persistGroup = (group: ChatGroup, errorMessage: string) => {
  putGroup(group).catch((error) => console.error(errorMessage, error));
};

const persistUpdatedSession = (
  sessions: ChatSession[],
  sessionId: string,
  errorMessage: string,
) => {
  const session = sessions.find((item) => item.id === sessionId);
  if (session) {
    persistSession(session, errorMessage);
  }
};

const persistUpdatedGroup = (groups: ChatGroup[], groupId: string, errorMessage: string) => {
  const group = groups.find((item) => item.id === groupId);
  if (group) {
    persistGroup(group, errorMessage);
  }
};

export const useChatSessions = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Load sessions from IndexedDB on mount
  useEffect(() => {
    const init = async () => {
      await migrateFromLocalStorage();
      await autoCleanup();
      const [allSessions, allGroups] = await Promise.all([
        getAllSessions<ChatSession>(),
        getAllGroups<ChatGroup>(),
      ]);
      setSessions(allSessions);
      setGroups(allGroups.map((group) => ({ ...group, isExpanded: group.isExpanded ?? true })));
    };
    init();
  }, []);

  const getSession = useCallback(
    (id: string) => {
      return sessions.find((session) => session.id === id);
    },
    [sessions],
  );

  const createSession = useCallback((initialMessages: ChatMessage[], model: ModelOption) => {
    const newId = crypto.randomUUID();
    const title = createSessionTitle(initialMessages);

    const newSession: ChatSession = {
      id: newId,
      title,
      messages: initialMessages,
      createdAt: Date.now(),
      model,
      groupId: null,
    };

    setSessions((previousSessions) => [newSession, ...previousSessions]);
    setCurrentSessionId(newId);
    persistSession(newSession, '[Storage] Failed to save session:');
    return newId;
  }, []);

  const updateSessionMessages = useCallback((sessionId: string, messages: ChatMessage[]) => {
    setSessions((previousSessions) => {
      const updated = previousSessions.map((session) =>
        session.id === sessionId ? { ...session, messages } : session,
      );
      persistUpdatedSession(updated, sessionId, '[Storage] Failed to update session:');
      return updated;
    });
  }, []);

  const renameSession = useCallback((sessionId: string, title: string) => {
    const nextTitle = title.trim();
    if (!nextTitle) return;

    setSessions((previousSessions) => {
      const updated = previousSessions.map((session) =>
        session.id === sessionId ? { ...session, title: nextTitle } : session,
      );
      persistUpdatedSession(updated, sessionId, '[Storage] Failed to rename session:');
      return updated;
    });
  }, []);

  const togglePinSession = useCallback((sessionId: string) => {
    setSessions((previousSessions) => {
      const updated = previousSessions.map((session) =>
        session.id === sessionId ? { ...session, isPinned: !session.isPinned } : session,
      );
      persistUpdatedSession(updated, sessionId, '[Storage] Failed to toggle session pin:');
      return updated;
    });
  }, []);

  const duplicateSession = useCallback((sessionId: string) => {
    let newSessionId: string | null = null;

    setSessions((previousSessions) => {
      const session = previousSessions.find((item) => item.id === sessionId);
      if (!session) return previousSessions;

      const duplicate: ChatSession = {
        ...session,
        id: crypto.randomUUID(),
        title: createDuplicateTitle(session.title),
        messages: cloneMessagesWithFreshIds(session.messages),
        createdAt: Date.now(),
        groupId: null,
        isPinned: false,
      };

      newSessionId = duplicate.id;
      persistSession(duplicate, '[Storage] Failed to duplicate session:');
      return [duplicate, ...previousSessions];
    });

    return newSessionId;
  }, []);

  const deleteSession = useCallback(
    (id: string) => {
      setSessions((previousSessions) => previousSessions.filter((session) => session.id !== id));
      deleteFromDB(id).catch((error) =>
        console.error('[Storage] Failed to delete session:', error),
      );
      if (currentSessionId === id) {
        setCurrentSessionId(null);
      }
    },
    [currentSessionId],
  );

  const createGroup = useCallback(() => {
    const newGroup: ChatGroup = {
      id: `group-${crypto.randomUUID()}`,
      title: '新分组',
      createdAt: Date.now(),
      isExpanded: true,
    };

    setGroups((previousGroups) => [newGroup, ...previousGroups]);
    persistGroup(newGroup, '[Storage] Failed to save group:');
    return newGroup.id;
  }, []);

  const renameGroup = useCallback((groupId: string, title: string) => {
    const nextTitle = title.trim();
    if (!nextTitle) return;

    setGroups((previousGroups) => {
      const updated = previousGroups.map((group) =>
        group.id === groupId ? { ...group, title: nextTitle } : group,
      );
      persistUpdatedGroup(updated, groupId, '[Storage] Failed to rename group:');
      return updated;
    });
  }, []);

  const toggleGroupExpansion = useCallback((groupId: string) => {
    setGroups((previousGroups) => {
      const updated = previousGroups.map((group) =>
        group.id === groupId ? { ...group, isExpanded: !(group.isExpanded ?? true) } : group,
      );
      persistUpdatedGroup(updated, groupId, '[Storage] Failed to update group expansion:');
      return updated;
    });
  }, []);

  const moveSessionToGroup = useCallback((sessionId: string, groupId: string | null) => {
    setSessions((previousSessions) => {
      const updated = previousSessions.map((session) =>
        session.id === sessionId ? { ...session, groupId } : session,
      );
      persistUpdatedSession(updated, sessionId, '[Storage] Failed to move session to group:');
      return updated;
    });
  }, []);

  const deleteGroup = useCallback((groupId: string) => {
    setGroups((previousGroups) => previousGroups.filter((group) => group.id !== groupId));
    setSessions((previousSessions) => {
      const affectedSessions: ChatSession[] = [];
      const updated = previousSessions.map((session) => {
        if (session.groupId !== groupId) {
          return session;
        }

        const ungroupedSession = { ...session, groupId: null };
        affectedSessions.push(ungroupedSession);
        return ungroupedSession;
      });
      affectedSessions.forEach((session) => {
        persistSession(session, '[Storage] Failed to ungroup session after group deletion:');
      });
      return updated;
    });
    deleteGroupFromDB(groupId).catch((error) =>
      console.error('[Storage] Failed to delete group:', error),
    );
  }, []);

  return {
    sessions,
    groups,
    currentSessionId,
    setCurrentSessionId,
    createSession,
    updateSessionMessages,
    renameSession,
    togglePinSession,
    duplicateSession,
    deleteSession,
    createGroup,
    deleteGroup,
    renameGroup,
    moveSessionToGroup,
    toggleGroupExpansion,
    getSession,
  };
};
