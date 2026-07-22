import type { ChatMessage } from '@/types';

const TITLE_MAX_LENGTH = 40;

const truncateTitle = (title: string) => {
  if (title.length <= TITLE_MAX_LENGTH) {
    return title;
  }

  return `${title.slice(0, TITLE_MAX_LENGTH)}...`;
};

export const createSessionTitle = (initialMessages: ChatMessage[]): string => {
  const firstMessage = initialMessages[0];
  const contentTitle = firstMessage?.content.trim();
  if (contentTitle) {
    return truncateTitle(contentTitle);
  }

  const attachmentNames = firstMessage?.attachments
    ?.map((attachment) => attachment.name?.trim())
    .filter((name): name is string => Boolean(name));

  if (attachmentNames?.length) {
    return truncateTitle(`附件：${attachmentNames.join('、')}`);
  }

  return '新对话';
};

export const createDuplicateTitle = (title: string) => `${title || '新对话'}（副本）`;

export const cloneMessagesWithFreshIds = (messages: ChatMessage[]): ChatMessage[] =>
  messages.map((message) => ({
    ...message,
    id: crypto.randomUUID(),
    attachments: message.attachments?.map((attachment) => ({
      ...attachment,
      id: crypto.randomUUID(),
    })),
    isThinking: message.isThinking ? false : message.isThinking,
  }));
