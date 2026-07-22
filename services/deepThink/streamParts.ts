import type { GoogleGenAIStreamChunk } from '@/types';

export const collectGoogleStreamParts = (
  chunk: GoogleGenAIStreamChunk,
): { text: string; thought: string } => {
  let text = '';
  let thought = '';

  chunk.candidates?.[0]?.content?.parts?.forEach((part) => {
    if (part.thought) {
      thought += part.text || '';
    } else if (part.text) {
      text += part.text;
    }
  });

  return { text, thought };
};
