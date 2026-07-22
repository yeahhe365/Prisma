import { describe, expect, it, vi } from 'vitest';

import { generateContent, generateContentStream } from '@/services/deepThink/openaiClient';
import type { OpenAIClient } from '@/types';

type DeltaChunk = {
  content?: string;
  reasoning_content?: string;
};

async function* streamChunks(chunks: DeltaChunk[]) {
  for (const delta of chunks) {
    yield { choices: [{ delta }] };
  }
}

const createMockOpenAIClient = (create: ReturnType<typeof vi.fn>) => {
  const client = {
    chat: {
      completions: {
        create,
      },
    },
  } as unknown as OpenAIClient;

  return { client, create };
};

const makeCompletionClient = (content = 'answer') =>
  createMockOpenAIClient(
    vi.fn(async () => ({
      choices: [{ message: { content } }],
    })),
  );

const makeStreamClient = (chunks: DeltaChunk[]) => {
  return createMockOpenAIClient(vi.fn(async () => streamChunks(chunks)));
};

const collectStream = async (chunks: DeltaChunk[]) => {
  const { client } = makeStreamClient(chunks);
  const collected: Array<{ text: string; thought?: string }> = [];

  for await (const chunk of generateContentStream(client, {
    model: 'glm-5-turbo',
    content: 'prompt',
    thinkingConfig: {
      includeThoughts: true,
      thinkingBudget: 100,
      thinkingLevel: 'medium',
    },
  })) {
    collected.push(chunk);
  }

  return collected;
};

describe('generateContent', () => {
  it('passes JSON mode and reasoning effort for GPT-5 chat completions', async () => {
    const { client, create } = makeCompletionClient();

    await generateContent(client, {
      model: 'gpt-5',
      systemInstruction: 'system',
      content: 'prompt',
      responseFormat: 'json_object',
      thinkingConfig: {
        includeThoughts: true,
        thinkingBudget: 100,
        thinkingLevel: 'high',
      },
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gpt-5',
        response_format: { type: 'json_object' },
        reasoning_effort: 'high',
      }),
    );
  });

  it('does not send OpenAI-only reasoning effort to compatible non-OpenAI model IDs', async () => {
    const { client, create } = makeCompletionClient();

    await generateContent(client, {
      model: 'glm-5-turbo',
      content: 'prompt',
      thinkingConfig: {
        includeThoughts: true,
        thinkingBudget: 100,
        thinkingLevel: 'high',
      },
    });

    expect(create).toHaveBeenCalledWith(
      expect.not.objectContaining({
        reasoning_effort: expect.anything(),
      }),
    );
  });
});

describe('generateContentStream', () => {
  it('passes reasoning effort to GPT-5.1 streaming chat completions', async () => {
    const { client, create } = makeStreamClient([{ content: 'answer' }]);

    for await (const chunk of generateContentStream(client, {
      model: 'gpt-5.1',
      content: 'prompt',
      thinkingConfig: {
        includeThoughts: true,
        thinkingBudget: 100,
        thinkingLevel: 'medium',
      },
    })) {
      expect(chunk).toEqual(expect.objectContaining({ text: expect.any(String) }));
      // Drain the stream so request construction is exercised.
    }

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'gpt-5.1',
        stream: true,
        reasoning_effort: 'medium',
      }),
    );
  });

  it('preserves visible text when thinking tags share a stream chunk with the answer', async () => {
    const chunks = await collectStream([
      { content: 'Intro <thinking>hidden plan</thinking>final answer' },
    ]);

    expect(chunks.map((chunk) => chunk.text).join('')).toBe('Intro final answer');
    expect(chunks.map((chunk) => chunk.thought || '').join('')).toBe('hidden plan');
  });

  it('handles thinking tags split across multiple stream chunks', async () => {
    const chunks = await collectStream([
      { content: 'Intro <thin' },
      { content: 'king>hidden ' },
      { content: 'plan</think' },
      { content: 'ing>final answer' },
    ]);

    expect(chunks.map((chunk) => chunk.text).join('')).toBe('Intro final answer');
    expect(chunks.map((chunk) => chunk.thought || '').join('')).toBe('hidden plan');
  });

  it('passes reasoning_content deltas through as thought text', async () => {
    const chunks = await collectStream([
      { reasoning_content: 'reasoning ', content: 'answer' },
      { reasoning_content: 'trace' },
    ]);

    expect(chunks.map((chunk) => chunk.text).join('')).toBe('answer');
    expect(chunks.map((chunk) => chunk.thought || '').join('')).toBe('reasoning trace');
  });
});
