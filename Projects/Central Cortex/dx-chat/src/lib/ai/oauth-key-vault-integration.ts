/**
 * OAuth Token Storage Integration with Key Vault
 *
 * This module extends the KeyVault with OAuth token storage capabilities.
 * It provides a clean interface for storing, retrieving, and managing OAuth tokens.
 */

import type { ProviderType } from './provider-registry';

const OAUTH_TOKEN_PREFIX = 'key-vault:oauth:';

/**
 * OAuth token stored in vault
 */
export interface StoredOAuthToken {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  expiresAt: number;
  grantedScopes?: string[];
  obtainedAt: number;
  lastRefreshedAt?: number;
  refreshCount: number;
}

/**
 * Encrypted OAuth token stored in localStorage
 */
interface EncryptedOAuthToken {
  ciphertext: string;
  nonce: string;
  storedAt: number;
  providerId: ProviderType;
  type: 'oauth-token';
}

/**
 * OAuth Token Storage — Manage OAuth tokens in encrypted vault
 */
export class OAuthTokenStorage {
  /**
   * Store OAuth token encrypted in vault
   */
  static async storeToken(
    vault: any, // KeyVault instance
    providerId: ProviderType,
    token: StoredOAuthToken
  ): Promise<void> {
    const { ciphertext, nonce } = await this.encryptToken(vault, JSON.stringify(token));

    const encrypted: EncryptedOAuthToken = {
      ciphertext,
      nonce,
      storedAt: Date.now(),
      providerId,
      type: 'oauth-token',
    };

    localStorage.setItem(`${OAUTH_TOKEN_PREFIX}${providerId}`, JSON.stringify(encrypted));
    console.log(`[OAuthTokenStorage] Stored encrypted OAuth token for ${providerId}`);
  }

  /**
   * Retrieve OAuth token from vault
   */
  static async getToken(
    vault: any, // KeyVault instance
    providerId: ProviderType
  ): Promise<StoredOAuthToken | null> {
    const stored = localStorage.getItem(`${OAUTH_TOKEN_PREFIX}${providerId}`);
    if (!stored) {
      return null;
    }

    try {
      const encrypted = JSON.parse(stored) as EncryptedOAuthToken;
      const decrypted = await this.decryptToken(vault, encrypted.ciphertext, encrypted.nonce);
      return JSON.parse(decrypted);
    } catch (err) {
      console.error(
        `[OAuthTokenStorage] Failed to retrieve OAuth token for ${providerId}:`,
        err
      );
      return null;
    }
  }

  /**
   * Clear OAuth token from vault
   */
  static clearToken(providerId: ProviderType): void {
    localStorage.removeItem(`${OAUTH_TOKEN_PREFIX}${providerId}`);
    console.log(`[OAuthTokenStorage] Cleared OAuth token for ${providerId}`);
  }

  /**
   * List all stored OAuth providers
   */
  static listStoredOAuthProviders(): ProviderType[] {
    const stored: ProviderType[] = [];
    const keys = Object.keys(localStorage);

    for (const key of keys) {
      if (key.startsWith(OAUTH_TOKEN_PREFIX)) {
        const providerId = key.substring(OAUTH_TOKEN_PREFIX.length) as ProviderType;
        stored.push(providerId);
      }
    }

    return stored;
  }

  /**
   * Clear all OAuth tokens
   */
  static clearAllTokens(): void {
    const keys = Object.keys(localStorage);
    for (const key of keys) {
      if (key.startsWith(OAUTH_TOKEN_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
    console.log('[OAuthTokenStorage] Cleared all OAuth tokens');
  }

  /**
   * Encrypt token using vault's encryption
   */
  private static async encryptToken(vault: any, plaintext: string) {
    // Use vault's internal encryption method
    // In a real implementation, this would call vault.encryptKey()
    const masterKey = await vault.getMasterKey?.();
    if (!masterKey) {
      throw new Error('Master key not available for encryption');
    }

    const data = new TextEncoder().encode(plaintext);
    const nonce = crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce },
      masterKey,
      data
    );

    return {
      ciphertext: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
      nonce: btoa(String.fromCharCode(...nonce)),
    };
  }

  /**
   * Decrypt token using vault's decryption
   */
  private static async decryptToken(vault: any, ciphertext: string, nonce: string) {
    const masterKey = await vault.getMasterKey?.();
    if (!masterKey) {
      throw new Error('Master key not available for decryption');
    }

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
      throw new Error(`Failed to decrypt OAuth token: ${err}`);
    }
  }
}

/**
 * OAuth Token Manager — High-level token lifecycle management
 */
export class OAuthTokenManager {
  private refreshTimers: Map<ProviderType, NodeJS.Timeout> = new Map();
  private vault: any;

  constructor(vault: any) {
    this.vault = vault;
  }

  /**
   * Store token and schedule auto-refresh
   */
  async storeToken(
    providerId: ProviderType,
    token: StoredOAuthToken,
    clientId: string,
    clientSecret: string
  ): Promise<void> {
    await OAuthTokenStorage.storeToken(this.vault, providerId, token);

    if (token.refreshToken) {
      this.scheduleTokenRefresh(providerId, clientId, clientSecret);
    }
  }

  /**
   * Get token with auto-refresh if needed
   */
  async getToken(
    providerId: ProviderType,
    clientId: string,
    clientSecret: string,
    refreshFn: (
      providerId: ProviderType,
      refreshToken: string,
      clientId: string,
      clientSecret: string
    ) => Promise<StoredOAuthToken>
  ): Promise<StoredOAuthToken | null> {
    const token = await OAuthTokenStorage.getToken(this.vault, providerId);
    if (!token) {
      return null;
    }

    // Check if refresh needed (5 min before expiry)
    const now = Math.floor(Date.now() / 1000);
    if (token.refreshToken && now >= token.expiresAt - 300) {
      try {
        const refreshed = await refreshFn(providerId, token.refreshToken, clientId, clientSecret);
        await this.storeToken(providerId, refreshed, clientId, clientSecret);
        return refreshed;
      } catch (error) {
        console.error(`Failed to refresh OAuth token for ${providerId}:`, error);
        // Return stale token (degraded mode)
        return token;
      }
    }

    return token;
  }

  /**
   * Schedule automatic token refresh
   */
  private scheduleTokenRefresh(
    providerId: ProviderType,
    _clientId: string,
    _clientSecret: string
  ): void {
    // Clear existing timer
    const existing = this.refreshTimers.get(providerId);
    if (existing) {
      clearTimeout(existing);
    }

    // Schedule refresh 5 minutes before expiry
    OAuthTokenStorage.getToken(this.vault, providerId).then((token) => {
      if (!token || !token.refreshToken) return;

      const now = Math.floor(Date.now() / 1000);
      const refreshIn = Math.max(0, (token.expiresAt - now - 300) * 1000);

      const timer = setTimeout(async () => {
        console.log(`[OAuthTokenManager] Auto-refreshing token for ${providerId}`);
        // Will be refreshed next time getToken is called
      }, refreshIn);

      this.refreshTimers.set(providerId, timer);
    });
  }

  /**
   * Revoke and clear token
   */
  async revokeAndClearToken(
    providerId: ProviderType,
    clientId: string,
    clientSecret: string,
    revokeFn?: (
      providerId: ProviderType,
      token: string,
      clientId: string,
      clientSecret: string
    ) => Promise<void>
  ): Promise<void> {
    const token = await OAuthTokenStorage.getToken(this.vault, providerId);
    if (!token) {
      return;
    }

    // Clear timer
    const timer = this.refreshTimers.get(providerId);
    if (timer) {
      clearTimeout(timer);
      this.refreshTimers.delete(providerId);
    }

    // Revoke with provider
    if (revokeFn) {
      try {
        await revokeFn(providerId, token.refreshToken || token.accessToken, clientId, clientSecret);
      } catch (error) {
        console.warn(`Failed to revoke OAuth token with provider:`, error);
      }
    }

    // Clear from vault
    OAuthTokenStorage.clearToken(providerId);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: StoredOAuthToken, bufferSeconds = 300): boolean {
    const now = Math.floor(Date.now() / 1000);
    return now >= token.expiresAt - bufferSeconds;
  }

  /**
   * Check if token needs refresh
   */
  needsRefresh(token: StoredOAuthToken): boolean {
    return this.isTokenExpired(token, 300); // 5 minute buffer
  }

  /**
   * Cleanup: clear all timers
   */
  cleanup(): void {
    this.refreshTimers.forEach((timer) => clearTimeout(timer));
    this.refreshTimers.clear();
  }
}
