import type {
  ModelOption,
  ThinkingLevel,
  AppConfig,
  ApiProvider,
  ModelPreferences,
  ModelCatalogItem,
  CustomModel,
} from '@/types';

export const DEFAULT_MODEL: ModelOption | null = null;

export const STORAGE_KEYS = {
  SETTINGS: 'prisma-settings',
  MODEL: 'prisma-selected-model',
  SESSION_ID: 'prisma-active-session-id',
  SIDEBAR_OPEN: 'prisma-sidebar-open',
};

export const DEFAULT_CONFIG: AppConfig = {
  planningLevel: 'high',
  expertLevel: 'high',
  synthesisLevel: 'high',
  customModels: [],
  expertConcurrency: 3,
  enableRecursiveLoop: true,
  modelPreferences: {},
};

const MIGRATION_REMOVED_BUNDLED_CUSTOM_MODELS: CustomModel[] = [
  {
    id: 'custom-glm-5-turbo',
    name: 'glm-5-turbo',
    displayName: 'GLM-5 Turbo',
    provider: 'openai',
  },
  {
    id: 'custom-glm-5-turbo-nothinking',
    name: 'glm-5-turbo-nothinking',
    displayName: 'GLM-5 Turbo Nothinking',
    provider: 'openai',
  },
];

const MIGRATION_PRESET_MODEL_LABELS: Record<string, string> = {
  'gemini-3.5-flash': 'Gemini 3.5 Flash',
  'gemini-3.1-pro-preview': 'Gemini 3.1 Pro Preview',
  'gemini-3.1-flash-lite': 'Gemini 3.1 Flash-Lite',
};

const OPENAI_REASONING_MODEL_PATTERN = /^(?:o[134](?:-|$)|gpt-5(?:[.-]|$))/;

const normalizeModelId = (model: ModelOption): string => model.toLowerCase();

const isGeminiProModel = (model: ModelOption): boolean => {
  const normalizedModel = normalizeModelId(model);
  return normalizedModel.includes('gemini') && normalizedModel.includes('pro');
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isStoredCustomModel = (model: unknown): model is CustomModel => {
  return (
    isPlainObject(model) &&
    typeof model.id === 'string' &&
    typeof model.name === 'string' &&
    (model.provider === 'google' || model.provider === 'openai')
  );
};

const isRemovedBundledCustomModel = (model: CustomModel): boolean => {
  return MIGRATION_REMOVED_BUNDLED_CUSTOM_MODELS.some((legacyModel) => {
    return (
      model.id === legacyModel.id &&
      model.name === legacyModel.name &&
      model.displayName === legacyModel.displayName &&
      model.provider === legacyModel.provider &&
      !model.apiKey &&
      !model.baseUrl
    );
  });
};

export const normalizeConfig = (rawConfig: unknown): AppConfig => {
  if (!isPlainObject(rawConfig)) return DEFAULT_CONFIG;

  const {
    customModels: storedCustomModels,
    presetOverrides: storedPresetOverrides,
    ...rawConfigValues
  } = rawConfig;
  const removedLegacyModelNames = new Set<string>();
  const customModels: CustomModel[] = Array.isArray(storedCustomModels)
    ? storedCustomModels.filter(isStoredCustomModel).filter((model) => {
        const shouldRemove = isRemovedBundledCustomModel(model);
        if (shouldRemove) removedLegacyModelNames.add(model.name);
        return !shouldRemove;
      })
    : [];

  const migratedPresetOverrides = Array.isArray(storedPresetOverrides)
    ? storedPresetOverrides.filter(isStoredCustomModel)
    : [];
  const migratedPresetModels = migratedPresetOverrides
    .filter((model) => !customModels.some((customModel) => customModel.name === model.name))
    .map((model) => ({
      ...model,
      id: model.id || `custom-${model.name}`,
      displayName: model.displayName || MIGRATION_PRESET_MODEL_LABELS[model.name] || model.name,
    }));
  const userModels = [...customModels, ...migratedPresetModels];

  const modelPreferences = isPlainObject(rawConfig.modelPreferences)
    ? { ...(rawConfig.modelPreferences as Record<string, ModelPreferences>) }
    : { ...DEFAULT_CONFIG.modelPreferences };

  for (const removedModelName of removedLegacyModelNames) {
    if (!userModels.some((model) => model.name === removedModelName)) {
      delete modelPreferences[removedModelName];
    }
  }

  return {
    ...DEFAULT_CONFIG,
    ...(rawConfigValues as Partial<AppConfig>),
    customModels: userModels,
    modelPreferences,
  };
};

export const getValidThinkingLevels = (model: ModelOption): ThinkingLevel[] => {
  if (isGeminiProModel(model)) {
    return ['low', 'medium', 'high'];
  }
  if (supportsOpenAIReasoningEffort(model)) {
    return ['low', 'medium', 'high'];
  }
  return ['minimal', 'low', 'medium', 'high'];
};

export const supportsOpenAIReasoningEffort = (model: ModelOption): boolean => {
  return OPENAI_REASONING_MODEL_PATTERN.test(model.trim().toLowerCase());
};

/**
 * Resolve the effective config for a specific model.
 * Per-model preferences override global defaults.
 */
export const getEffectiveConfig = (model: ModelOption, config: AppConfig): AppConfig => {
  const prefs = config.modelPreferences?.[model];
  if (!prefs) return config;

  return {
    ...config,
    planningLevel: prefs.planningLevel ?? config.planningLevel,
    expertLevel: prefs.expertLevel ?? config.expertLevel,
    synthesisLevel: prefs.synthesisLevel ?? config.synthesisLevel,
    expertConcurrency: prefs.expertConcurrency ?? config.expertConcurrency,
    enableRecursiveLoop: prefs.enableRecursiveLoop ?? config.enableRecursiveLoop,
  };
};

/**
 * Update a per-model preference. Returns a new config object.
 */
export const setModelPreference = (
  config: AppConfig,
  model: string,
  update: Partial<ModelPreferences>,
): AppConfig => {
  const existing = config.modelPreferences?.[model] || {};
  const newPrefs: ModelPreferences = { ...existing, ...update };
  // Remove undefined values to keep storage clean
  for (const key of Object.keys(newPrefs) as (keyof ModelPreferences)[]) {
    if (newPrefs[key] === undefined) delete newPrefs[key];
  }

  const modelPreferences = { ...config.modelPreferences };
  if (Object.keys(newPrefs).length > 0) {
    modelPreferences[model] = newPrefs;
  } else {
    delete modelPreferences[model];
  }

  return {
    ...config,
    modelPreferences,
  };
};

/**
 * Get thinking budget for Google Gemini models (controls thinking token allocation).
 * For OpenAI-compatible models, see getReasoningEffort() instead.
 */
export const getThinkingBudget = (level: ThinkingLevel, model: ModelOption): number => {
  switch (level) {
    case 'minimal':
      return 0;
    case 'low':
      return 2048;
    case 'medium':
      return 8192;
    case 'high':
      if (isGeminiProModel(model)) return 32768;
      return 16384;
    default:
      return 0;
  }
};

/**
 * Map thinking level to OpenAI reasoning_effort parameter.
 * Supported by OpenAI GPT-5 and o-series models.
 * Other OpenAI-compatible models (GLM, DeepSeek) handle thinking server-side
 * and don't support this parameter — they return reasoning_content passively.
 */
export const getReasoningEffort = (level: ThinkingLevel): string | undefined => {
  switch (level) {
    case 'minimal':
      return 'low';
    case 'low':
      return 'low';
    case 'medium':
      return 'medium';
    case 'high':
      return 'high';
    default:
      return undefined;
  }
};

export const getProvider = (model: ModelOption): ApiProvider => {
  return normalizeModelId(model).includes('gemini') ? 'google' : 'openai';
};

export const getAllModels = (config: AppConfig): ModelCatalogItem[] => {
  const customModels = (config.customModels || []).map((m) => ({
    value: m.name,
    label: m.displayName || m.name,
    desc: m.provider === 'google' ? 'Gemini API 模型' : 'OpenAI 兼容 API 模型',
    provider: m.provider,
  }));

  return customModels;
};

export const getInitialSelectedModel = (
  cachedModel: string | null,
  config: AppConfig = DEFAULT_CONFIG,
): ModelOption | null => {
  const availableModels = getAllModels(config);
  if (cachedModel && availableModels.some((item) => item.value === cachedModel)) {
    return cachedModel;
  }

  return availableModels[0]?.value ?? DEFAULT_MODEL;
};
