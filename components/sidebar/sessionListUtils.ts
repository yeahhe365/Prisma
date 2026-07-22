import type { ChatGroup, ChatSession } from '@/types';

type SessionBucket = {
  title: string;
  sessions: ChatSession[];
};

const monthFormatter = new Intl.DateTimeFormat('zh-CN-u-nu-hanidec', {
  year: 'numeric',
  month: 'long',
});

const getSessionTime = (session: ChatSession) => session.createdAt || 0;

const sortSessions = (items: ChatSession[]) =>
  [...items].sort((firstSession, secondSession) => {
    if (firstSession.isPinned && !secondSession.isPinned) return -1;
    if (!firstSession.isPinned && secondSession.isPinned) return 1;
    return getSessionTime(secondSession) - getSessionTime(firstSession);
  });

const appendSessionToBucket = <Key>(
  buckets: Map<Key, ChatSession[]>,
  key: Key,
  session: ChatSession,
) => {
  const sessions = buckets.get(key);
  if (sessions) {
    sessions.push(session);
    return;
  }

  buckets.set(key, [session]);
};

export const categorizeSessionsByDate = (items: ChatSession[]): SessionBucket[] => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(todayStart.getDate() - 1);
  const sevenDaysAgoStart = new Date(todayStart);
  sevenDaysAgoStart.setDate(todayStart.getDate() - 8);
  const thirtyDaysAgoStart = new Date(todayStart);
  thirtyDaysAgoStart.setDate(todayStart.getDate() - 30);

  const buckets = new Map<string, ChatSession[]>();

  sortSessions(items).forEach((session) => {
    const sessionDate = new Date(getSessionTime(session));
    const title =
      sessionDate >= todayStart
        ? '今天'
        : sessionDate >= yesterdayStart
          ? '昨天'
          : sessionDate >= sevenDaysAgoStart
            ? '近 7 天'
            : sessionDate >= thirtyDaysAgoStart
              ? '近 30 天'
              : monthFormatter.format(sessionDate);

    appendSessionToBucket(buckets, title, session);
  });

  return Array.from(buckets, ([title, sessions]) => ({ title, sessions }));
};

export const groupSessionsByGroupId = (items: ChatSession[], groups: ChatGroup[]) => {
  const groupsById = new Map(groups.map((group) => [group.id, group]));
  const sessionsByGroupId = new Map<string | null, ChatSession[]>();

  sessionsByGroupId.set(null, []);
  groups.forEach((group) => sessionsByGroupId.set(group.id, []));

  items.forEach((session) => {
    const key = session.groupId && groupsById.has(session.groupId) ? session.groupId : null;
    appendSessionToBucket(sessionsByGroupId, key, session);
  });

  sessionsByGroupId.forEach((sessions, key) => {
    sessionsByGroupId.set(key, sortSessions(sessions));
  });

  return sessionsByGroupId;
};
