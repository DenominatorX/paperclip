/**
 * Model Discovery — Fetch and cache available models from provider APIs
 *
 * Supports live model list discovery from OpenRouter, OpenAI, Anthropic, Google, etc.
 * Falls back to default models on error or timeout.
 * Caches results in localStorage with 24h TTL.
 */

import { providerRegistry, type ProviderType } from './provider-registry';

const CACHE_KEY_PREFIX = 'model-discovery-cache:';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CacheEntry {
  models: string[];
  timestamp: number;
}

/**
 * Check if a cache entry is still valid
 */
function isCacheValid(entry: CacheEntry): boolean {
  return Date.now() - entry.timestamp < CACHE_TTL_MS;
}

/**
 * Fetch available models for a provider
 * Uses cached results if available and valid, otherwise fetches from API
 */
export async function discoverModels(providerId: ProviderType, apiKey: string): Promise<string[]> {
  const cacheKey = `${CACHE_KEY_PREFIX}${providerId}`;

  // Check localStorage cache
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const entry = JSON.parse(cached) as CacheEntry;
      if (isCacheValid(entry)) {
        console.log(`[Discovery] Using cached models for ${providerId} (${entry.models.length} models)`);
        return entry.models;
      }
    }
  } catch (err) {
    console.warn(`[Discovery] Cache read error for ${providerId}:`, err);
  }

  // Fetch from API via registry
  console.log(`[Discovery] Fetching models for ${providerId} from API...`);
  const models = await providerRegistry.fetchModels(providerId, apiKey);

  // Save to cache
  try {
    const entry: CacheEntry = {
      models,
      timestamp: Date.now(),
    };
    localStorage.setItem(cacheKey, JSON.stringify(entry));
  } catch (err) {
    console.warn(`[Discovery] Cache write error for ${providerId}:`, err);
  }

  return models;
}

/**
 * Bulk fetch models for multiple providers
 * Useful for populating the model selector UI
 */
export async function discoverAllModels(
  providerIds: ProviderType[],
  apiKeys: Record<ProviderType, string | undefined>
): Promise<Record<ProviderType, string[]>> {
  const results: Record<ProviderType, string[]> = {} as Record<ProviderType, string[]>;

  // Fetch in parallel
  const promises = providerIds.map(async (providerId) => {
    try {
      const apiKey = apiKeys[providerId];
      if (!apiKey) {
        // Use default models if no API key
        const defaultModels = providerRegistry.listModels(providerId);
        results[providerId] = defaultModels;
        return;
      }

      const models = await discoverModels(providerId, apiKey);
      results[providerId] = models;
    } catch (err) {
      console.error(`[Discovery] Error fetching models for ${providerId}:`, err);
      // Fall back to default models
      const defaultModels = providerRegistry.listModels(providerId);
      results[providerId] = defaultModels;
    }
  });

  await Promise.all(promises);
  return results;
}

/**
 * Clear cache for a specific provider or all providers
 */
export function clearCache(providerId?: ProviderType) {
  if (providerId) {
    localStorage.removeItem(`${CACHE_KEY_PREFIX}${providerId}`);
    console.log(`[Discovery] Cleared cache for ${providerId}`);
  } else {
    // Clear all discovery caches
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    console.log('[Discovery] Cleared all model discovery caches');
  }
}

/**
 * Get cache stats (for debugging/monitoring)
 */
export function getCacheStats(): {
  provider: ProviderType;
  models: number;
  age: number; // ms since cache was written
  valid: boolean;
}[] {
  const stats = [];

  const keys = Object.keys(localStorage);
  for (const key of keys) {
    if (key.startsWith(CACHE_KEY_PREFIX)) {
      try {
        const entry = JSON.parse(localStorage.getItem(key) || '') as CacheEntry;
        const providerId = key.substring(CACHE_KEY_PREFIX.length) as ProviderType;
        const age = Date.now() - entry.timestamp;

        stats.push({
          provider: providerId,
          models: entry.models.length,
          age,
          valid: isCacheValid(entry),
        });
      } catch (err) {
        console.warn(`[Discovery] Error parsing cache for ${key}:`, err);
      }
    }
  }

  return stats;
}

/**
 * Singleton instance for model discovery
 */
export const modelDiscovery = {
  discoverModels,
  discoverAllModels,
  clearCache,
  getCacheStats,
  getCachedModels: (providerId: ProviderType) => {
    const cacheKey = `${CACHE_KEY_PREFIX}${providerId}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const entry = JSON.parse(cached) as CacheEntry;
        if (isCacheValid(entry)) {
          return entry.models;
        }
      }
    } catch (err) {
      console.warn(`[Discovery] Error getting cached models for ${providerId}:`, err);
    }
    return [];
  },
};
