import type {
  AIClient,
  ModelOption,
  ExpertResult,
  MessageAttachment,
  ThinkingLevel,
} from '@/types';
import { getExpertSystemInstruction, getExpertUserPrompt } from '@/services/deepThink/prompts';
import { generateContentStream as generateOpenAIStream } from '@/services/deepThink/openaiClient';
import { buildGoogleContents, buildOpenAIContent } from '@/services/deepThink/contentBuilder';
import { buildGoogleThinkingConfig } from '@/services/deepThink/googleThinkingConfig';
import { collectGoogleStreamParts } from '@/services/deepThink/streamParts';

import { isGoogleProvider } from '@/api';

export const streamExpertResponse = async (
  ai: AIClient,
  model: ModelOption,
  expert: ExpertResult,
  context: string,
  attachments: MessageAttachment[],
  budget: number,
  thinkingLevel: ThinkingLevel,
  signal: AbortSignal,
  onChunk: (text: string, thought: string) => void,
): Promise<void> => {
  const isGoogle = isGoogleProvider(ai);

  if (isGoogle) {
    const contents = buildGoogleContents(getExpertUserPrompt(expert.prompt, context), attachments);

    const streamResult = await ai.models.generateContentStream({
      model,
      contents,
      config: {
        systemInstruction: getExpertSystemInstruction(expert.role, expert.description),
        temperature: expert.temperature,
        thinkingConfig: buildGoogleThinkingConfig(model, budget, thinkingLevel),
      },
    });

    try {
      for await (const chunk of streamResult) {
        if (signal.aborted) break;

        const { text, thought } = collectGoogleStreamParts(chunk);
        if (text || thought) {
          onChunk(text, thought);
        }
      }
    } catch (streamError) {
      console.error(`Stream interrupted for expert ${expert.role}:`, streamError);
      throw streamError;
    }
  } else {
    const { content } = buildOpenAIContent(
      getExpertUserPrompt(expert.prompt, context),
      attachments,
    );
    const stream = generateOpenAIStream(ai, {
      model,
      systemInstruction: getExpertSystemInstruction(expert.role, expert.description),
      content,
      temperature: expert.temperature,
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
      console.error(`Stream interrupted for expert ${expert.role}:`, streamError);
      throw streamError;
    }
  }
};
