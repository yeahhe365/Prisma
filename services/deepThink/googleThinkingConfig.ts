import { ThinkingLevel as GoogleThinkingLevel } from '@google/genai';
import type { ModelOption, ThinkingLevel as AppThinkingLevel } from '@/types';

export type GoogleThinkingConfig = {
  includeThoughts: true;
  thinkingBudget?: number;
  thinkingLevel?: GoogleThinkingLevel;
};

const GOOGLE_THINKING_LEVEL: Record<AppThinkingLevel, GoogleThinkingLevel> = {
  minimal: GoogleThinkingLevel.MINIMAL,
  low: GoogleThinkingLevel.LOW,
  medium: GoogleThinkingLevel.MEDIUM,
  high: GoogleThinkingLevel.HIGH,
};

const normalizeModelId = (model: ModelOption): string => model.trim().toLowerCase();

const isGeminiThreeModel = (model: ModelOption): boolean => {
  return normalizeModelId(model).startsWith('gemini-3');
};

const supportsMinimalThinkingLevel = (model: ModelOption): boolean => {
  const normalizedModel = normalizeModelId(model);
  return !normalizedModel.startsWith('gemini-3') || !normalizedModel.includes('pro');
};

export const buildGoogleThinkingConfig = (
  model: ModelOption,
  budget: number,
  level: AppThinkingLevel,
): GoogleThinkingConfig => {
  if (isGeminiThreeModel(model)) {
    const resolvedLevel =
      level === 'minimal' && !supportsMinimalThinkingLevel(model) ? 'low' : level;

    return {
      includeThoughts: true,
      thinkingLevel: GOOGLE_THINKING_LEVEL[resolvedLevel],
    };
  }

  return {
    includeThoughts: true,
    thinkingBudget: budget,
  };
};
