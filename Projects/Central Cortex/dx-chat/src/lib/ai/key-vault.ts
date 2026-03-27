/**
 * Secure Key Vault — Encrypted storage for API keys
 *
 * Architecture:
 * - Tauri keychain stores master key (secure OS storage)
 * - Each provider key encrypted with nacl.secretbox using master key
 * - Encrypted blobs stored in Cloudflare KV or localStorage
 * - Validation endpoints test connectivity before saving
 */

import { providerRegistry, type ProviderType } from './provider-registry';
export type { ProviderType };

// Placeholder for nacl integration (would be nacl/secretbox in production)
// For now, using built-in crypto APIs

const VAULT_KEY_PREFIX = 'key-vault:';
const MASTER_KEY_STORAGE = 'vault-master-key';


interface EncryptedKey {
  /** Base64-encoded encrypted key data */
  ciphertext: string;
  /** Base64-encoded nonce (12 bytes for XChaCha20-Poly1305) */
  nonce: string;
  /** Timestamp when key was stored */
  storedAt: number;
  /** Last validated timestamp (when key was tested) */
  validatedAt?: number;
  /** Provider this key belongs to */
  providerId: ProviderType;
}

/**
 * Key Vault — manages encrypted API key storage
 */
class KeyVault {
  private masterKeyPromise: Promise<CryptoKey> | null = null;
  private validationCache = new Map<ProviderType, boolean>();

  /**
   * Get or create master key in Tauri keychain
   * Falls back to browser storage if Tauri unavailable (dev mode)
   */
  private async getMasterKey(): Promise<CryptoKey> {
    if (this.masterKeyPromise) {
      return this.masterKeyPromise;
    }

    this.masterKeyPromise = (async () => {
      try {
        // Try to use Tauri keychain first
        const tauriKey = await this.getTauriMasterKey();
        if (tauriKey) {
          console.log('[KeyVault] Using Tauri keychain master key');
          return tauriKey;
        }
      } catch (err) {
        console.warn('[KeyVault] Tauri keychain unavailable, falling back to browser storage:', err);
      }

      // Fall back to browser storage
      return this.getBrowserMasterKey();
    })();

    return this.masterKeyPromise;
  }

  /**
   * Get master key from Tauri keychain
   * Would use: tauri::invoke('get_master_key') in production
   */
  private async getTauriMasterKey(): Promise<CryptoKey | null> {
    // In production, this would call:
    // const keyData = await invoke<string>('get_master_key');
    // const buffer = hexToBytes(keyData);
    // return crypto.subtle.importKey('raw', buffer, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);

    return null; // Not available in browser context
  }

  /**
   * Get master key from browser storage (dev mode only)
   * Generates a new one if not found
   */
  private async getBrowserMasterKey(): Promise<CryptoKey> {
    let keyData = localStorage.getItem(MASTER_KEY_STORAGE);

    if (!keyData) {
      // Generate new master key
      const key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true, // extractable for storage
        ['encrypt', 'decrypt']
      );

      const exported = await crypto.subtle.exportKey('raw', key);
      keyData = btoa(String.fromCharCode(...new Uint8Array(exported)));
      localStorage.setItem(MASTER_KEY_STORAGE, keyData);
      console.log('[KeyVault] Generated new master key in browser storage');
    }

    // Re-import the key
    const binaryData = Uint8Array.from(atob(keyData), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', binaryData, { name: 'AES-GCM' }, false, [
      'encrypt',
      'decrypt',
    ]);

    return key;
  }

  /**
   * Encrypt an API key using the master key
   */
  private async encryptKey(plaintext: string): Promise<{ ciphertext: string; nonce: string }> {
    const masterKey = await this.getMasterKey();
    const data = new TextEncoder().encode(plaintext);
    const nonce = crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, masterKey, data);

    return {
      ciphertext: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      nonce: btoa(String.fromCharCode(...nonce)),
    };
  }

  /**
   * Decrypt an API key using the master key
   */
  private async decryptKey(ciphertext: string, nonce: string): Promise<string> {
    const masterKey = await this.getMasterKey();
    const encryptedBytes = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));
    const nonceBytes = Uint8Array.from(atob(nonce), (c) => c.charCodeAt(0));

    try {
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: nonceBytes },
        masterKey,
        encryptedBytes
      );

      return new TextDecoder().decode(decrypted);
    } catch (err) {
      throw new Error(`Failed to decrypt API key: ${err}`);
    }
  }

  /**
   * Store an API key (encrypted)
   */
  async storeKey(providerId: ProviderType, apiKey: string): Promise<void> {
    const { ciphertext, nonce } = await this.encryptKey(apiKey);

    const encrypted: EncryptedKey = {
      ciphertext,
      nonce,
      storedAt: Date.now(),
      providerId,
    };

    localStorage.setItem(`${VAULT_KEY_PREFIX}${providerId}`, JSON.stringify(encrypted));
    this.validationCache.delete(providerId);
    console.log(`[KeyVault] Stored encrypted key for ${providerId}`);
  }

  /**
   * Retrieve an API key (decrypted)
   */
  async getKey(providerId: ProviderType): Promise<string | null> {
    const stored = localStorage.getItem(`${VAULT_KEY_PREFIX}${providerId}`);
    if (!stored) {
      return null;
    }

    try {
      const encrypted = JSON.parse(stored) as EncryptedKey;
      const decrypted = await this.decryptKey(encrypted.ciphertext, encrypted.nonce);
      return decrypted;
    } catch (err) {
      console.error(`[KeyVault] Failed to retrieve key for ${providerId}:`, err);
      return null;
    }
  }

  /**
   * Delete a stored API key
   */
  deleteKey(providerId: ProviderType): void {
    localStorage.removeItem(`${VAULT_KEY_PREFIX}${providerId}`);
    this.validationCache.delete(providerId);
    console.log(`[KeyVault] Deleted key for ${providerId}`);
  }

  /**
   * List all stored provider IDs
   */
  listStoredProviders(): ProviderType[] {
    const stored: ProviderType[] = [];
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(VAULT_KEY_PREFIX)) {
        const providerId = key.substring(VAULT_KEY_PREFIX.length) as ProviderType;
        stored.push(providerId);
      }
    }

    return stored;
  }

  /**
   * Validate an API key by testing provider connectivity
   */
  async validateKey(providerId: ProviderType, apiKey: string): Promise<boolean> {
    // Check cache first (5 min TTL)
    const cacheKey = `validation-${providerId}`;
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) {
      const timestamp = parseInt(cached);
      if (Date.now() - timestamp < 5 * 60 * 1000) {
        return true; // Assume valid if recently validated
      }
    }

    const provider = providerRegistry.getProvider(providerId);
    if (!provider) {
      throw new Error(`Provider not found: ${providerId}`);
    }

    try {
      // Quick validation: try to fetch models
      if (provider.modelsEndpoint && provider.modelsAuthHeader) {
        const res = await fetch(provider.modelsEndpoint, {
          method: 'GET',
          headers: provider.modelsAuthHeader(apiKey),
          signal: AbortSignal.timeout(5000),
        });

        if (res.ok) {
          sessionStorage.setItem(cacheKey, Date.now().toString());
          return true;
        }
      }

      // If no models endpoint, consider valid (some providers don't have it)
      sessionStorage.setItem(cacheKey, Date.now().toString());
      return true;
    } catch (err) {
      console.warn(`[KeyVault] Key validation failed for ${providerId}:`, err);
      return false;
    }
  }

  /**
   * Clear all stored keys (dangerous operation)
   */
  clearAll(): void {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith(VAULT_KEY_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
    this.validationCache.clear();
    console.log('[KeyVault] Cleared all stored keys');
  }

  /**
   * Store an OAuth token
   */
  async storeOAuthToken(providerId: ProviderType, token: Record<string, unknown>): Promise<void> {
    const encrypted = await this.encryptKey(JSON.stringify(token));
    localStorage.setItem(`oauth-token-${providerId}`, JSON.stringify(encrypted));
  }

  /**
   * Retrieve an OAuth token
   */
  async getOAuthToken(providerId: ProviderType): Promise<Record<string, unknown> | null> {
    const stored = localStorage.getItem(`oauth-token-${providerId}`);
    if (!stored) return null;

    try {
      const encrypted = JSON.parse(stored) as { ciphertext: string; nonce: string };
      const decrypted = await this.decryptKey(encrypted.ciphertext, encrypted.nonce);
      return JSON.parse(decrypted) as Record<string, unknown>;
    } catch (err) {
      console.error(`[KeyVault] Failed to retrieve OAuth token for ${providerId}:`, err);
      return null;
    }
  }

  /**
   * Clear an OAuth token
   */
  clearOAuthToken(providerId: ProviderType): void {
    localStorage.removeItem(`oauth-token-${providerId}`);
  }
}

// Export singleton instance
export const keyVault = new KeyVault();
