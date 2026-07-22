import type { ModelOption } from './config';

export type ExpertConfig = {
  id: string;
  role: string;
  description: string;
  temperature: number;
  prompt: string;
};

export type ExpertResult = ExpertConfig & {
  status: 'pending' | 'thinking' | 'completed' | 'error';
  content?: string;
  thoughts?: string;
  thoughtProcess?: string;
  startTime?: number;
  endTime?: number;
  /** Recursive loop round this expert belongs to. */
  round?: number;
};

export type AnalysisResult = {
  thought_process: string;
  experts: Omit<ExpertConfig, 'id'>[];
};

export type ReviewResult = {
  satisfied: boolean;
  critique: string;
  next_round_strategy?: string;
  refined_experts?: Omit<ExpertConfig, 'id'>[];
};

export type AppState =
  | 'idle'
  | 'analyzing'
  | 'experts_working'
  | 'reviewing'
  | 'synthesizing'
  | 'completed';

export type MessageAttachment = {
  id: string;
  type: 'image' | 'pdf' | 'video' | 'audio' | 'document';
  name?: string;
  mimeType: string;
  /** Base64 payload without the data URL prefix. */
  data: string;
  /** Temporary preview URL for browser display. */
  url?: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'model';
  content: string;
  attachments?: MessageAttachment[];
  /** DeepThink analysis attached to model messages. */
  analysis?: AnalysisResult | null;
  experts?: ExpertResult[];
  synthesisThoughts?: string;
  isThinking?: boolean;
  /** Total generation duration in milliseconds. */
  totalDuration?: number;
};

export type ChatGroup = {
  id: string;
  title: string;
  createdAt: number;
  isExpanded?: boolean;
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  model: ModelOption;
  groupId?: string | null;
  isPinned?: boolean;
};
