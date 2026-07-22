import { describe, expect, it } from 'vitest';
import { ThinkingLevel } from '@google/genai';

import { buildGoogleThinkingConfig } from '@/services/deepThink/googleThinkingConfig';

describe('buildGoogleThinkingConfig', () => {
  it('uses token budgets for Gemini 2.5 compatible models', () => {
    expect(buildGoogleThinkingConfig('gemini-2.5-flash', 8192, 'medium')).toEqual({
      includeThoughts: true,
      thinkingBudget: 8192,
    });
  });

  it('uses thinking levels for Gemini 3 models', () => {
    expect(buildGoogleThinkingConfig('gemini-3.1-pro-preview', 32768, 'high')).toEqual({
      includeThoughts: true,
      thinkingLevel: ThinkingLevel.HIGH,
    });
  });

  it('keeps minimal thinking for Gemini 3 Flash models', () => {
    expect(buildGoogleThinkingConfig('gemini-3.5-flash', 0, 'minimal')).toEqual({
      includeThoughts: true,
      thinkingLevel: ThinkingLevel.MINIMAL,
    });
  });

  it('maps unsupported minimal thinking to low for Gemini 3 Pro models', () => {
    expect(buildGoogleThinkingConfig('gemini-3.1-pro-preview', 0, 'minimal')).toEqual({
      includeThoughts: true,
      thinkingLevel: ThinkingLevel.LOW,
    });
  });
});
