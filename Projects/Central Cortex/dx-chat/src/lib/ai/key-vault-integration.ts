/**
 * Key Vault Integration — Bridge between config store and key vault
 *
 * Provides utilities to save/load keys to/from vault and sync with config store
 */

import { keyVault } from './key-vault';
import { useConfigStore } from './config';
import { providerRegistry, type ProviderType } from './provider-registry';

/**
 * Save an API key to the vault and update config
 */
export async function saveKeyToVault(providerId: ProviderType, apiKey: string): Promise<void> {
  // Validate the key first
  const isValid = await keyVault.validateKey(providerId, apiKey);
  if (!isValid) {
    throw new Error(`API key validation failed for ${providerId}. Please check your key.`);
  }

  // Store encrypted in vault
  await keyVault.storeKey(providerId, apiKey);

  // Update config store (with placeholder)
  const configKey = getConfigKeyForProvider(providerId);
  if (configKey) {
    useConfigStore.getState().setConfig({
      [configKey]: `***stored-in-vault***`,
    });
  }

  console.log(`[KeyVaultIntegration] Saved key for ${providerId} to vault`);
}

/**
 * Load an API key from the vault
 */
export async function loadKeyFromVault(providerId: ProviderType): Promise<string | null> {
  try {
    const key = await keyVault.getKey(providerId);
    return key;
  } catch (err) {
    console.error(`[KeyVaultIntegration] Failed to load key for ${providerId}:`, err);
    return null;
  }
}

/**
 * Get the config key name for a provider
 * Maps provider ID to AIConfig key name
 */
function getConfigKeyForProvider(providerId: ProviderType): string | undefined {
  const mapping: Record<ProviderType, string> = {
    anthropic: 'anthropicKey',
    openai: 'openaiKey',
    xai: 'xaiKey',
    google: 'googleKey',
    openrouter: 'openRouterKey',
    minimax: 'minimaxKey',
    cohere: 'cohereKey',
    mistral: 'mistralKey',
    deepseek: 'deepseekKey',
    ollama: 'ollamaUrl',
  };

  return mapping[providerId];
}

/**
 * Sync all keys from vault to config store
 * Useful on app startup
 */
export async function syncVaultToConfig(): Promise<void> {
  const storedProviders = keyVault.listStoredProviders();

  for (const providerId of storedProviders) {
    const configKey = getConfigKeyForProvider(providerId);
    if (configKey) {
      useConfigStore.getState().setConfig({
        [configKey]: `***stored-in-vault***`,
      });
    }
  }

  console.log(`[KeyVaultIntegration] Synced ${storedProviders.length} keys from vault to config`);
}

/**
 * Get API key with fallback to config store
 * First tries vault, then falls back to config (for backward compatibility)
 */
export async function getApiKeyForProvider(providerId: ProviderType): Promise<string | null> {
  // Try vault first
  const vaultKey = await loadKeyFromVault(providerId);
  if (vaultKey) {
    return vaultKey;
  }

  // Fallback to config store (backward compatibility)
  const config = useConfigStore.getState().config;
  const configKey = getConfigKeyForProvider(providerId);

  if (configKey && configKey in config) {
    const value = (config as any)[configKey];
    // Ignore vault placeholders and empty strings
    if (value && value !== '***stored-in-vault***' && value.length > 0) {
      return value;
    }
  }

  return null;
}

/**
 * Delete an API key from vault and config
 */
export async function deleteApiKey(providerId: ProviderType): Promise<void> {
  keyVault.deleteKey(providerId);

  const configKey = getConfigKeyForProvider(providerId);
  if (configKey) {
    const config = useConfigStore.getState().config;
    const updated = { ...config };
    delete updated[configKey as keyof typeof config];
    useConfigStore.getState().setConfig(updated);
  }

  console.log(`[KeyVaultIntegration] Deleted key for ${providerId}`);
}

/**
 * Export key vault status (for UI display)
 */
export function getVaultStatus(): {
  provider: ProviderType;
  stored: boolean;
  storedAt?: Date;
}[] {
  const status: {
    provider: ProviderType;
    stored: boolean;
    storedAt?: Date;
  }[] = [];

  const providers = providerRegistry.listProviders();
  for (const provider of providers) {
    const stored = localStorage.getItem(`key-vault:${provider.id}`) !== null;
    const storedData = stored ? JSON.parse(localStorage.getItem(`key-vault:${provider.id}`) || '{}') : null;

    status.push({
      provider: provider.id,
      stored,
      storedAt: stored ? new Date(storedData.storedAt) : undefined,
    });
  }

  return status;
}
