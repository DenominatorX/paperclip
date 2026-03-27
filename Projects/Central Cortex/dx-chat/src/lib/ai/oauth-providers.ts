/**
 * OAuth2 Integration — Multi-provider OAuth flow management
 *
 * Architecture:
 * - OAuthConfig: Per-provider OAuth endpoint configuration
 * - OAuthFlow: Unified OAuth2 flow handler (PKCE-enabled)
 * - Token storage: Encrypted in key vault with auto-refresh
 * - Supported providers: OpenAI, Google, xAI (GitHub for fallback)
 *
 * Flow:
 * 1. User clicks "Connect" for a provider
 * 2. App initiates login, opens authorization URL in browser
 * 3. User approves, browser redirects with authorization code
 * 4. Backend exchanges code for access token (+ refresh token)
 * 5. Tokens stored encrypted in key vault
 * 6. Auto-refresh before expiry
 */

import { keyVault, type ProviderType } from './key-vault';

/**
 * OAuth2 configuration per provider
 */
export interface OAuthConfig {
  /** Unique provider identifier */
  providerId: ProviderType;

  /** OAuth2 authorization endpoint */
  authorizationUrl: string;

  /** OAuth2 token exchange endpoint */
  tokenUrl: string;

  /** OAuth2 token revocation endpoint (if supported) */
  revokeUrl?: string;

  /** Scopes required for this provider */
  scopes: string[];

  /** Whether to use PKCE (Proof Key for Public Clients) */
  usePKCE: boolean;
}

/**
 * OAuth2 token (access + refresh)
 */
export interface OAuthToken {
  /** Access token for API calls */
  accessToken: string;

  /** Refresh token to get new access token */
  refreshToken?: string;

  /** Token type (usually "Bearer") */
  tokenType: string;

  /** Expiry time (Unix timestamp in seconds) */
  expiresAt: number;

  /** Scopes granted */
  grantedScopes?: string[];

  /** When this token was obtained */
  obtainedAt: number;
}

/**
 * Stored OAuth token with metadata
 */
export interface StoredOAuthToken extends OAuthToken {
  /** Provider this token belongs to */
  providerId: ProviderType;

  /** When token was last refreshed */
  lastRefreshedAt?: number;

  /** Number of refresh attempts */
  refreshCount: number;
}

/**
 * PKCE challenge for OAuth2
 */
interface PKCEChallenge {
  codeVerifier: string;
  codeChallenge: string;
}

/**
 * OAuth2 token response from provider
 */
interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

/**
 * OAuthFlow — Unified OAuth2 handler
 */
export class OAuthFlow {
  private static configs: Map<ProviderType, OAuthConfig> = new Map();
  private static pkceCache: Map<string, PKCEChallenge> = new Map();

  /**
   * Register OAuth configuration for a provider
   */
  static registerConfig(config: OAuthConfig) {
    this.configs.set(config.providerId, config);
  }

  /**
   * Generate PKCE challenge (code verifier + challenge)
   */
  private static async generatePKCEChallenge(): Promise<PKCEChallenge> {
    // Generate random 43-128 character code verifier
    const codeVerifier = this.generateRandomString(128);

    // Create code challenge = BASE64URL(SHA256(code_verifier))
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const hash = await crypto.subtle.digest('SHA-256', data);
    const codeChallenge = this.base64UrlEncode(hash);

    return { codeVerifier, codeChallenge };
  }

  /**
   * Generate cryptographically secure random string
   */
  private static generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
    return result;
  }

  /**
   * BASE64URL encode buffer (no padding)
   */
  private static base64UrlEncode(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }

  /**
   * Initiate OAuth2 login flow
   *
   * @param providerId Provider to authenticate with
   * @param clientId OAuth2 client ID
   * @param redirectUri Callback URI after user approves
   * @returns Authorization URL user should visit
   */
  static async initiateLogin(
    providerId: ProviderType,
    clientId: string,
    redirectUri: string
  ): Promise<string> {
    const config = this.configs.get(providerId);
    if (!config) {
      throw new Error(`OAuth not configured for provider: ${providerId}`);
    }

    // Generate PKCE challenge if supported
    let codeChallenge: string | undefined;
    let codeVerifier: string | undefined;

    if (config.usePKCE) {
      const pkce = await this.generatePKCEChallenge();
      codeChallenge = pkce.codeChallenge;
      codeVerifier = pkce.codeVerifier;

      // Cache verifier for later use in token exchange
      this.pkceCache.set(clientId, { codeVerifier, codeChallenge });
    }

    // Generate state for CSRF protection
    const state = this.generateRandomString(32);
    sessionStorage.setItem(`oauth-state:${providerId}`, state);

    // Build authorization URL
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: config.scopes.join(' '),
      state,
    });

    if (codeChallenge) {
      params.append('code_challenge', codeChallenge);
      params.append('code_challenge_method', 'S256');
    }

    return `${config.authorizationUrl}?${params.toString()}`;
  }

  /**
   * Exchange authorization code for access token
   *
   * @param providerId Provider to exchange with
   * @param code Authorization code from redirect
   * @param clientId OAuth2 client ID
   * @param clientSecret OAuth2 client secret
   * @param redirectUri Must match the redirect URI used in initiateLogin
   * @returns OAuthToken with access token and refresh token
   */
  static async exchangeCode(
    providerId: ProviderType,
    code: string,
    clientId: string,
    clientSecret: string,
    redirectUri: string
  ): Promise<OAuthToken> {
    const config = this.configs.get(providerId);
    if (!config) {
      throw new Error(`OAuth not configured for provider: ${providerId}`);
    }

    const body: Record<string, string> = {
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    };

    // Add PKCE verifier if available
    const pkce = this.pkceCache.get(clientId);
    if (pkce) {
      body.code_verifier = pkce.codeVerifier;
      this.pkceCache.delete(clientId); // Single-use
    }

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(body).toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OAuth token exchange failed: ${error}`);
    }

    const data: TokenResponse = await response.json();

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      tokenType: data.token_type,
      expiresAt: Math.floor(Date.now() / 1000) + data.expires_in,
      grantedScopes: data.scope?.split(' '),
      obtainedAt: Math.floor(Date.now() / 1000),
    };
  }

  /**
   * Refresh an access token using refresh token
   *
   * @param providerId Provider to refresh with
   * @param refreshToken Refresh token from previous exchange
   * @param clientId OAuth2 client ID
   * @param clientSecret OAuth2 client secret
   * @returns New OAuthToken
   */
  static async refreshToken(
    providerId: ProviderType,
    refreshToken: string,
    clientId: string,
    clientSecret: string
  ): Promise<OAuthToken> {
    const config = this.configs.get(providerId);
    if (!config) {
      throw new Error(`OAuth not configured for provider: ${providerId}`);
    }

    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    });

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OAuth token refresh failed: ${error}`);
    }

    const data: TokenResponse = await response.json();

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken, // Keep old refresh token if new one not provided
      tokenType: data.token_type,
      expiresAt: Math.floor(Date.now() / 1000) + data.expires_in,
      grantedScopes: data.scope?.split(' '),
      obtainedAt: Math.floor(Date.now() / 1000),
    };
  }

  /**
   * Revoke an access or refresh token
   *
   * @param providerId Provider to revoke with
   * @param token Access or refresh token to revoke
   * @param clientId OAuth2 client ID
   * @param clientSecret OAuth2 client secret
   */
  static async revokeToken(
    providerId: ProviderType,
    token: string,
    clientId: string,
    clientSecret: string
  ): Promise<void> {
    const config = this.configs.get(providerId);
    if (!config || !config.revokeUrl) {
      throw new Error(`OAuth revocation not supported for provider: ${providerId}`);
    }

    const body = new URLSearchParams({
      token,
      client_id: clientId,
      client_secret: clientSecret,
    });

    const response = await fetch(config.revokeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OAuth token revocation failed: ${error}`);
    }
  }

  /**
   * Check if token is expired
   */
  static isTokenExpired(token: OAuthToken, bufferSeconds = 300): boolean {
    const now = Math.floor(Date.now() / 1000);
    return now >= (token.expiresAt - bufferSeconds);
  }

  /**
   * Check if token needs refresh (within 5 minutes of expiry)
   */
  static needsRefresh(token: OAuthToken): boolean {
    return this.isTokenExpired(token, 300); // 5 minute buffer
  }
}

/**
 * Initialize default OAuth configurations for supported providers
 */
export function initializeOAuthConfigs() {
  // OpenAI OAuth2 Configuration
  OAuthFlow.registerConfig({
    providerId: 'openai',
    authorizationUrl: 'https://openai.com/oauth/authorize',
    tokenUrl: 'https://openai.com/oauth/token',
    revokeUrl: 'https://openai.com/oauth/revoke',
    scopes: ['openid', 'profile', 'email'],
    usePKCE: true,
  });

  // Google OAuth2 Configuration
  OAuthFlow.registerConfig({
    providerId: 'google',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    revokeUrl: 'https://oauth2.googleapis.com/revoke',
    scopes: [
      'https://www.googleapis.com/auth/cloud-platform',
      'https://www.googleapis.com/auth/generative-language',
    ],
    usePKCE: true,
  });

  // xAI OAuth2 Configuration
  OAuthFlow.registerConfig({
    providerId: 'xai',
    authorizationUrl: 'https://x.ai/oauth/authorize',
    tokenUrl: 'https://x.ai/oauth/token',
    revokeUrl: 'https://x.ai/oauth/revoke',
    scopes: ['openid', 'profile', 'email', 'api'],
    usePKCE: true,
  });
}

/**
 * OAuthTokenManager — High-level token management with auto-refresh
 */
export class OAuthTokenManager {
  private refreshTimers: Map<ProviderType, NodeJS.Timeout> = new Map();

  /**
   * Store token in encrypted vault and schedule auto-refresh
   */
  async storeToken(
    providerId: ProviderType,
    token: OAuthToken,
    clientId: string,
    clientSecret: string
  ): Promise<void> {
    const stored: StoredOAuthToken = {
      ...token,
      providerId,
      refreshCount: 0,
    };

    // Store encrypted in key vault
    await keyVault.storeOAuthToken(providerId, (stored as any));

    // Schedule auto-refresh if refresh token available
    if (token.refreshToken) {
      this.scheduleTokenRefresh(providerId, clientId, clientSecret);
    }
  }

  /**
   * Get token from vault, auto-refresh if needed
   */
  async getToken(
    providerId: ProviderType,
    clientId: string,
    clientSecret: string
  ): Promise<OAuthToken | null> {
    const stored = (await keyVault.getOAuthToken(providerId)) as any;
    if (!stored) {
      return null;
    }

    // Check if refresh needed
    if (stored.refreshToken && OAuthFlow.needsRefresh(stored)) {
      try {
        const refreshed = await OAuthFlow.refreshToken(
          providerId,
          stored.refreshToken,
          clientId,
          clientSecret
        );

        stored.accessToken = refreshed.accessToken;
        stored.expiresAt = refreshed.expiresAt;
        stored.refreshToken = refreshed.refreshToken;
        stored.lastRefreshedAt = Math.floor(Date.now() / 1000);
        stored.refreshCount++;

        // Store updated token
        await keyVault.storeOAuthToken(providerId, (stored as any));

        // Reschedule refresh
        this.scheduleTokenRefresh(providerId, clientId, clientSecret);
      } catch (error) {
        console.error(`Failed to refresh OAuth token for ${providerId}:`, (error as any)?.message || String(error));
        // Return stale token if refresh fails (degraded mode)
      }
    }

    return stored;
  }

  /**
   * Schedule automatic token refresh before expiry
   */
  private scheduleTokenRefresh(
    providerId: ProviderType,
    clientId: string,
    clientSecret: string
  ): void {
    // Clear existing timer
    const existing = this.refreshTimers.get(providerId);
    if (existing) {
      clearTimeout(existing);
    }

    // Schedule refresh 5 minutes before expiry
    keyVault.getOAuthToken(providerId).then((token) => {
      if (!token) return;

      const now = Math.floor(Date.now() / 1000);
      const refreshIn = Math.max(0, (((token as any)?.expiresAt || 0) - now - 300) * 1000);

      const timer = setTimeout(async () => {
        try {
          const refreshed = await OAuthFlow.refreshToken(
            providerId,
            ((token as any)?.refreshToken || ''),
            clientId,
            clientSecret
          );

          await this.storeToken(providerId, refreshed, clientId, clientSecret);
          console.log(`[OAuthTokenManager] Auto-refreshed token for ${providerId}`);
        } catch (error) {
          console.error(`[OAuthTokenManager] Failed to auto-refresh ${providerId}:`, (error as any)?.message || String(error));
        }
      }, refreshIn);

      this.refreshTimers.set(providerId, timer);
    });
  }

  /**
   * Revoke token and clear from vault
   */
  async revokeAndClearToken(
    providerId: ProviderType,
    clientId: string,
    clientSecret: string
  ): Promise<void> {
    const token = await keyVault.getOAuthToken(providerId);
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
    try {
      await OAuthFlow.revokeToken(
        providerId,
        ((token as any)?.refreshToken || (token as any)?.accessToken || ''),
        clientId,
        clientSecret
      );
    } catch (error) {
      console.warn(`Failed to revoke OAuth token with provider:`, error);
    }

    // Clear from vault
    await keyVault.clearOAuthToken(providerId);
  }
}
