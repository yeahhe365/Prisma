import type { ChatSession } from '@/types';
import { downloadTextFile } from '@/utils/download';

const DEFAULT_SESSION_FILE_NAME = 'prisma-chat';
const MAX_SESSION_FILE_NAME_LENGTH = 80;

const getSafeSessionFileName = (title: string) => {
  const safeFileName = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_SESSION_FILE_NAME_LENGTH);

  return safeFileName || DEFAULT_SESSION_FILE_NAME;
};

export const exportSessionAsJson = (session: ChatSession) => {
  downloadTextFile(
    JSON.stringify(session, null, 2),
    `${getSafeSessionFileName(session.title)}.json`,
    'application/json;charset=utf-8',
  );
};
