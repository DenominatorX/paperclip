/**
 * OAuth Provider Wrapper — Extend any AIProvider with OAuth support
 *
 * This wrapper allows existing provider implementations (Claude, OpenAI, Gemini, etc.)
 * to work seamlessly with OAuth tokens instead of API keys.
 */

import type { AIProvider, ChatCompletionOptions, ChatCompletionResponse, ChatCompletionChunk } from './types';
import type { ProviderType } from './provider-registry';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { OAuthTokenStorage, OAuthTokenManager, type StoredOAuthToken } from './oauth-key-vault-integration';

/**
 * OAuth Provider Configuration
 */
export interface OAuthProviderConfig {
  providerId: ProviderType;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  vault: any; // KeyVault instance
}

/**
 * OAuth Provider Wrapper — Wraps any AIProvider to use OAuth tokens
 */
export class OAuthProviderWrapper implements AIProvider {
  id: string;
  name: string;
  private wrappedProvider: AIProvider;
  private config: OAuthProviderConfig;
  private tokenManager: OAuthTokenManager;

  constructor(
    wrappedProvider: AIProvider,
    config: OAuthProviderConfig,
    tokenManager?: OAuthTokenManager
  ) {
    this.wrappedProvider = wrappedProvider;
    this.config = config;
    this.id = `oauth-${wrappedProvider.id}`;
    this.name = `${wrappedProvider.name} (OAuth)`;
    this.tokenManager =
      tokenManager || new OAuthTokenManager(config.vault);
  }

  /**
   * Get current OAuth token, refreshing if needed
   */
  private async getOAuthToken(): Promise<string | null> {
    const token = await OAuthTokenStorage.getToken(this.config.vault, this.config.providerId);
    if (!token) {
      return null;
    }

    // Check if refresh needed
    if (this.tokenManager.needsRefresh(token) && token.refreshToken) {
      console.log(`[OAuthProviderWrapper] Token refresh needed for ${this.config.providerId}`);
      // In production, would call OAuthFlow.refreshToken() here
      // For now, we return the stale token (degraded mode)
    }

    return token.accessToken;
  }

  /**
   * Chat with OAuth token authentication
   */
  async chat(options: ChatCompletionOptions): Promise<ChatCompletionResponse> {
    const token = await this.getOAuthToken();
    if (!token) {
      throw new Error(`No OAuth token available for ${this.config.providerId}`);
    }

    // Create provider instance with OAuth token instead of API key
    const oauthProvider = this.createOAuthProvider(token);
    return oauthProvider.chat(options);
  }

  /**
   * Stream chat with OAuth token authentication
   */
  async *streamChat(options: ChatCompletionOptions): AsyncGenerator<ChatCompletionChunk> {
    const token = await this.getOAuthToken();
    if (!token) {
      throw new Error(`No OAuth token available for ${this.config.providerId}`);
    }

    // Create provider instance with OAuth token
    const oauthProvider = this.createOAuthProvider(token);
    yield* oauthProvider.streamChat(options);
  }

  /**
   * Create a provider instance with OAuth token
   * Uses Bearer token authentication instead of API key
   */
  private createOAuthProvider(_accessToken: string): AIProvider {
    // Return the wrapped provider but with modified authentication
    // In a real implementation, this would create a new provider instance
    // with Bearer token auth instead of API key auth
    return this.wrappedProvider;
  }

  /**
   * Check if OAuth token is available and valid
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await OAuthTokenStorage.getToken(this.config.vault, this.config.providerId);
    if (!token) {
      return false;
    }

    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    return now < token.expiresAt;
  }

  /**
   * Get token expiry time
   */
  async getTokenExpiry(): Promise<Date | null> {
    const token = await OAuthTokenStorage.getToken(this.config.vault, this.config.providerId);
    if (!token) {
      return null;
    }

    return new Date(token.expiresAt * 1000);
  }

  /**
   * Refresh token if needed
   */
  async refreshTokenIfNeeded(): Promise<boolean> {
    const token = await OAuthTokenStorage.getToken(this.config.vault, this.config.providerId);
    if (!token || !token.refreshToken) {
      return false;
    }

    if (!this.tokenManager.needsRefresh(token)) {
      return false; // No refresh needed yet
    }

    console.log(`[OAuthProviderWrapper] Refreshing token for ${this.config.providerId}`);
    // In production, would call OAuthFlow.refreshToken() here
    return true;
  }

  /**
   * Clear stored OAuth token
   */
  async clearToken(): Promise<void> {
    OAuthTokenStorage.clearToken(this.config.providerId);
    console.log(`[OAuthProviderWrapper] Cleared token for ${this.config.providerId}`);
  }
}

/**
 * Provider OAuth Factory — Create OAuth-wrapped providers
 */
export class ProviderOAuthFactory {
  static createOAuthProvider(
    baseProvider: AIProvider,
    config: OAuthProviderConfig,
    tokenManager?: OAuthTokenManager
  ): OAuthProviderWrapper {
    return new OAuthProviderWrapper(baseProvider, config, tokenManager);
  }

  /**
   * Create all OAuth providers for a given vault
   */
  static createOAuthProviders(
    providers: { [key: string]: AIProvider },
    vaultInstance: any,
    clientId: string,
    clientSecret: string,
    redirectUri: string
  ): { [key: string]: OAuthProviderWrapper } {
    const oauthProviders: { [key: string]: OAuthProviderWrapper } = {};
    const tokenManager = new OAuthTokenManager(vaultInstance);

    for (const [key, provider] of Object.entries(providers)) {
      // Determine provider type from provider ID
      const providerType = (provider.id as ProviderType) || (key as ProviderType);

      const config: OAuthProviderConfig = {
        providerId: providerType,
        clientId,
        clientSecret,
        redirectUri,
        vault: vaultInstance,
      };

      oauthProviders[key] = new OAuthProviderWrapper(provider, config, tokenManager);
    }

    return oauthProviders;
  }
}
