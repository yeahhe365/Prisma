import type OpenAI from 'openai';

export type AIClient = GoogleGenAIClient | OpenAIClient;

export interface GoogleGenAIClient {
  provider: 'google';
  models: {
    generateContent(params: Record<string, unknown>): Promise<GoogleGenAIResponse>;
    generateContentStream(
      params: Record<string, unknown>,
    ): Promise<AsyncIterable<GoogleGenAIStreamChunk>>;
  };
}

export interface GoogleGenAIResponse {
  text: string;
  candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
}

export interface GoogleGenAIStreamChunk {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
}

export type OpenAIClient = Pick<OpenAI, 'chat'>;

export type OpenAIChatCompletion = OpenAI.Chat.ChatCompletion;

export type ApiProvider = 'google' | 'openai';
