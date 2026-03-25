import { GoogleGenerativeAI } from '@google/generative-ai';
import { useConfigStore } from '../ai/config';

export type EmbeddingVector = number[];

/**
 * Generate an embedding vector for the given text.
 * Tries Gemini (text-embedding-004) first, falls back to OpenAI (text-embedding-3-small).
 * Returns null if no embedding API key is configured.
 */
export async function embed(text: string): Promise<EmbeddingVector | null> {
  const { config } = useConfigStore.getState();

  if (config.googleKey) {
    try {
      return await embedWithGemini(text, config.googleKey);
    } catch (err) {
      console.warn('[memory] Gemini embed failed, trying OpenAI:', err);
    }
  }

  if (config.openaiKey) {
    try {
      return await embedWithOpenAI(text, config.openaiKey, 'https://api.openai.com/v1');
    } catch (err) {
      console.warn('[memory] OpenAI embed failed:', err);
    }
  }

  if (config.openRouterKey) {
    try {
      return await embedWithOpenAI(text, config.openRouterKey, 'https://openrouter.ai/api/v1');
    } catch (err) {
      console.warn('[memory] OpenRouter embed failed:', err);
    }
  }

  return null;
}

async function embedWithGemini(text: string, apiKey: string): Promise<EmbeddingVector> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

async function embedWithOpenAI(text: string, apiKey: string, baseUrl: string): Promise<EmbeddingVector> {
  const res = await fetch(`${baseUrl}/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model: 'text-embedding-3-small', input: text }),
  });
  if (!res.ok) throw new Error(`Embed API error: ${res.status} ${await res.text()}`);
  const data = await res.json() as { data: Array<{ embedding: number[] }> };
  return data.data[0].embedding;
}

/** Cosine similarity between two equal-length vectors. Returns 0–1. */
export function cosineSimilarity(a: EmbeddingVector, b: EmbeddingVector): number {
  if (a.length !== b.length || a.length === 0) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
