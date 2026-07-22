import type { ApiProvider } from './api';

export type ModelOption = string;
export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export type ModelCatalogItem = {
  value: ModelOption;
  label: string;
  desc: string;
  provider: ApiProvider;
};

export type ModelPreferences = {
  planningLevel?: ThinkingLevel;
  expertLevel?: ThinkingLevel;
  synthesisLevel?: ThinkingLevel;
  expertConcurrency?: number;
  enableRecursiveLoop?: boolean;
};

export type CustomModel = {
  id: string;
  name: string; // The Actual Model ID (e.g., 'gpt-4o')
  displayName?: string; // Friendly name for UI (e.g., 'My GPT-4')
  provider: ApiProvider;
  apiKey?: string;
  baseUrl?: string;
};

export type AppConfig = {
  planningLevel: ThinkingLevel;
  expertLevel: ThinkingLevel;
  synthesisLevel: ThinkingLevel;
  enableRecursiveLoop?: boolean;
  customModels?: CustomModel[];
  expertConcurrency?: number;
  /** Per-model preference overrides. Key = model name (e.g. 'glm-5-turbo'). */
  modelPreferences?: Record<string, ModelPreferences>;
};
