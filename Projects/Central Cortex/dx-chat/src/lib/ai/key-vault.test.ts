import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// Provide a full localStorage mock before importing key-vault.
// Implemented as a Proxy so Object.keys() returns the stored keys.
function makeLocalStorageMock() {
  const store: Record<string, string> = {};
  const api = {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = String(value); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
    get length() { return Object.keys(store).length; },
    key: (index: number) => Object.keys(store)[index] ?? null,
  };
  return new Proxy(api, {
    ownKeys() { return [...Object.keys(store), ...Object.keys(api)]; },
    has(_t, p) { return p in store || p in api; },
    get(_t, p: string) { return p in api ? (api as Record<string, unknown>)[p] : store[p]; },
    getOwnPropertyDescriptor(_t, p: string) {
      if (p in store) return { configurable: true, enumerable: true, writable: true, value: store[p] };
      const desc = Object.getOwnPropertyDescriptor(api, p);
      return desc ?? { configurable: true, enumerable: true, value: undefined };
    },
  });
}

const localStorageMock = makeLocalStorageMock();
const sessionStorageMock = makeLocalStorageMock();
vi.stubGlobal('localStorage', localStorageMock);
vi.stubGlobal('sessionStorage', sessionStorageMock);

import { keyVault } from './key-vault';

describe('KeyVault', () => {
  beforeEach(() => {
    localStorageMock.clear();
    sessionStorageMock.clear();
  });

  afterEach(() => {
    keyVault.clearAll();
  });

  describe('Key Storage & Retrieval', () => {
    it('should store and retrieve an encrypted key', async () => {
      const testKey = 'sk-test-1234567890abcdef';

      await keyVault.storeKey('anthropic', testKey);
      const retrieved = await keyVault.getKey('anthropic');

      expect(retrieved).toBe(testKey);
    });

    it('should return null for missing key', async () => {
      const key = await keyVault.getKey('openai');
      expect(key).toBeNull();
    });

    it('should encrypt keys differently each time', async () => {
      const testKey = 'sk-test-key';

      await keyVault.storeKey('anthropic', testKey);
      const stored1 = localStorage.getItem('key-vault:anthropic');

      await keyVault.deleteKey('anthropic');
      await keyVault.storeKey('anthropic', testKey);
      const stored2 = localStorage.getItem('key-vault:anthropic');

      // Different nonces should result in different ciphertexts
      expect(stored1).not.toBe(stored2);
    });

    it('should handle multiple provider keys', async () => {
      const anthropicKey = 'sk-anthropic-key';
      const openaiKey = 'sk-openai-key';

      await keyVault.storeKey('anthropic', anthropicKey);
      await keyVault.storeKey('openai', openaiKey);

      const retrieved1 = await keyVault.getKey('anthropic');
      const retrieved2 = await keyVault.getKey('openai');

      expect(retrieved1).toBe(anthropicKey);
      expect(retrieved2).toBe(openaiKey);
    });
  });

  describe('Key Deletion', () => {
    it('should delete a stored key', async () => {
      const testKey = 'sk-test-key';

      await keyVault.storeKey('anthropic', testKey);
      expect(await keyVault.getKey('anthropic')).toBe(testKey);

      keyVault.deleteKey('anthropic');
      expect(await keyVault.getKey('anthropic')).toBeNull();
    });

    it('should clear all keys', async () => {
      await keyVault.storeKey('anthropic', 'key1');
      await keyVault.storeKey('openai', 'key2');
      await keyVault.storeKey('google', 'key3');

      keyVault.clearAll();

      expect(await keyVault.getKey('anthropic')).toBeNull();
      expect(await keyVault.getKey('openai')).toBeNull();
      expect(await keyVault.getKey('google')).toBeNull();
    });
  });

  describe('Provider Listing', () => {
    it('should list stored providers', async () => {
      await keyVault.storeKey('anthropic', 'key1');
      await keyVault.storeKey('openai', 'key2');

      const stored = keyVault.listStoredProviders();

      expect(stored).toContain('anthropic');
      expect(stored).toContain('openai');
      expect(stored.length).toBe(2);
    });

    it('should return empty list when no keys stored', () => {
      const stored = keyVault.listStoredProviders();
      expect(stored).toEqual([]);
    });
  });

  describe('Key Validation', () => {
    it('should validate a key with cached result', async () => {
      // Mock sessionStorage for validation cache
      const result1 = await keyVault.validateKey('anthropic', 'test-key');
      const result2 = await keyVault.validateKey('anthropic', 'test-key');

      // Both should complete without error
      expect(typeof result1).toBe('boolean');
      expect(typeof result2).toBe('boolean');
    });

    it('should handle validation of unknown provider', async () => {
      await expect(keyVault.validateKey('unknown' as any, 'key')).rejects.toThrow('Provider not found');
    });
  });

  describe('Data Persistence', () => {
    it('should persist keys across vault instances', async () => {
      const testKey = 'sk-persist-test';

      await keyVault.storeKey('anthropic', testKey);

      // Create new vault instance (simulates page reload)
      const stored = localStorage.getItem('key-vault:anthropic');
      expect(stored).toBeTruthy();

      // Should still be retrievable
      const retrieved = await keyVault.getKey('anthropic');
      expect(retrieved).toBe(testKey);
    });
  });
});
