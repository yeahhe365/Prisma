import type {
  AIClient,
  ModelOption,
  ExpertResult,
  MessageAttachment,
  ThinkingLevel,
} from '@/types';
import { getSynthesisPrompt } from '@/services/deepThink/prompts';
import { generateContentStream as generateOpenAIStream } from '@/services/deepThink/openaiClient';
import { buildGoogleContents, buildOpenAIContent } from '@/services/deepThink/contentBuilder';
import { buildGoogleThinkingConfig } from '@/services/deepThink/googleThinkingConfig';
import { collectGoogleStreamParts } from '@/services/deepThink/streamParts';

import { isGoogleProvider } from '@/api';

export const streamSynthesisResponse = async (
  ai: AIClient,
  model: ModelOption,
  query: string,
  historyContext: string,
  expertResults: ExpertResult[],
  attachments: MessageAttachment[],
  budget: number,
  thinkingLevel: ThinkingLevel,
  signal: AbortSignal,
  onChunk: (text: string, thought: string) => void,
): Promise<void> => {
  const prompt = getSynthesisPrompt(historyContext, query, expertResults);
  const isGoogle = isGoogleProvider(ai);

  if (isGoogle) {
    const contents = buildGoogleContents(prompt, attachments);

    const synthesisStream = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        thinkingConfig: buildGoogleThinkingConfig(model, budget, thinkingLevel),
      },
    });

    try {
      for await (const chunk of synthesisStream) {
        if (signal.aborted) break;

        const { text, thought } = collectGoogleStreamParts(chunk);
        if (text || thought) {
          onChunk(text, thought);
        }
      }
    } catch (streamError) {
      console.error('Synthesis stream interrupted:', streamError);
      throw streamError;
    }
  } else {
    const { content } = buildOpenAIContent(prompt, attachments);

    const stream = generateOpenAIStream(ai, {
      model,
      systemInstruction: undefined,
      content,
      temperature: 0.7,
      thinkingConfig: {
        thinkingBudget: budget,
        thinkingLevel,
        includeThoughts: true,
      },
    });

    try {
      for await (const chunk of stream) {
        if (signal.aborted) break;

        onChunk(chunk.text, chunk.thought || '');
      }
    } catch (streamError) {
      console.error('Synthesis stream interrupted:', streamError);
      throw streamError;
    }
  }
};
