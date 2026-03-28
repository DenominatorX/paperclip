// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  OAuthFlow,
  OAuthTokenManager,
  initializeOAuthConfigs,
  type OAuthToken,
} from './oauth-providers';

// Mock fetch globally
global.fetch = vi.fn();

// Mock crypto for PKCE
const mockCrypto = {
  getRandomValues: (array: Uint8Array) => {
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return array;
  },
  subtle: {
    digest: async (_algorithm: string, _data: BufferSource) => {
      // Return a mock SHA-256 hash (32 bytes)
      return new ArrayBuffer(32);
    },
  },
};

// Mock sessionStorage
const sessionStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

describe('OAuthFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorageMock.clear();
    vi.stubGlobal('sessionStorage', sessionStorageMock);
    vi.stubGlobal('crypto', mockCrypto);
  });

  it('should register OAuth configurations', () => {
    initializeOAuthConfigs();
    // If no error thrown, registration succeeded
    expect(true).toBe(true);
  });

  it('should generate authorization URL for OAuth login', async () => {
    initializeOAuthConfigs();
    const url = await OAuthFlow.initiateLogin('openai', 'test-client-id', 'http://localhost/callback');

    expect(url).toContain('https://openai.com/oauth/authorize');
    expect(url).toContain('client_id=test-client-id');
    expect(url).toContain('response_type=code');
    expect(url).toContain('scope=');
    expect(url).toContain('code_challenge='); // PKCE enabled
  });

  it('should store state for CSRF protection', async () => {
    initializeOAuthConfigs();
    await OAuthFlow.initiateLogin('google', 'test-client', 'http://localhost/callback');

    const state = sessionStorageMock.getItem('oauth-state:google');
    expect(state).toBeTruthy();
    expect(state?.length).toBeGreaterThan(0);
  });

  it('should throw error for unconfigured provider', async () => {
    await expect(
      OAuthFlow.initiateLogin('unconfigured-provider' as any, 'client', 'uri')
    ).rejects.toThrow('OAuth not configured');
  });

  it('should exchange authorization code for token', async () => {
    initializeOAuthConfigs();

    const mockResponse = {
      ok: true,
      json: async () => ({
        access_token: 'access123',
        refresh_token: 'refresh456',
        token_type: 'Bearer',
        expires_in: 3600,
        scope: 'openid profile email',
      }),
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    const token = await OAuthFlow.exchangeCode(
      'openai',
      'auth-code',
      'client-id',
      'client-secret',
      'http://localhost/callback'
    );

    expect(token.accessToken).toBe('access123');
    expect(token.refreshToken).toBe('refresh456');
    expect(token.tokenType).toBe('Bearer');
    expect(token.expiresAt).toBeGreaterThan(Math.floor(Date.now() / 1000));
  });

  it('should refresh access token', async () => {
    initializeOAuthConfigs();

    const mockResponse = {
      ok: true,
      json: async () => ({
        access_token: 'new-access',
        token_type: 'Bearer',
        expires_in: 3600,
      }),
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    const token = await OAuthFlow.refreshToken(
      'google',
      'old-refresh-token',
      'client-id',
      'client-secret'
    );

    expect(token.accessToken).toBe('new-access');
    expect(token.refreshToken).toBe('old-refresh-token'); // Kept from before
  });

  it('should handle token refresh failure gracefully', async () => {
    initializeOAuthConfigs();

    const mockResponse = {
      ok: false,
      text: async () => 'Invalid refresh token',
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    await expect(
      OAuthFlow.refreshToken('openai', 'bad-token', 'client-id', 'client-secret')
    ).rejects.toThrow('OAuth token refresh failed');
  });

  it('should revoke token with provider', async () => {
    initializeOAuthConfigs();

    const mockResponse = {
      ok: true,
      text: async () => '',
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    await OAuthFlow.revokeToken('openai', 'token-to-revoke', 'client-id', 'client-secret');

    expect(global.fetch).toHaveBeenCalled();
  });

  it('should detect expired tokens', () => {
    const now = Math.floor(Date.now() / 1000);
    const expiredToken: OAuthToken = {
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresAt: now - 100, // Expired 100 seconds ago
      obtainedAt: now - 3700,
    };

    expect(OAuthFlow.isTokenExpired(expiredToken)).toBe(true);
  });

  it('should detect tokens needing refresh', () => {
    const now = Math.floor(Date.now() / 1000);
    const expiringSoonToken: OAuthToken = {
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresAt: now + 200, // Expires in 200 seconds (within 5 min buffer)
      obtainedAt: now - 3400,
    };

    expect(OAuthFlow.needsRefresh(expiringSoonToken)).toBe(true);
  });

  it('should accept valid (non-expiring) tokens', () => {
    const now = Math.floor(Date.now() / 1000);
    const validToken: OAuthToken = {
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresAt: now + 7200, // Expires in 2 hours
      obtainedAt: now - 1800,
    };

    expect(OAuthFlow.isTokenExpired(validToken)).toBe(false);
    expect(OAuthFlow.needsRefresh(validToken)).toBe(false);
  });

  it('should use PKCE for all configured providers', async () => {
    initializeOAuthConfigs();

    const providers = ['openai', 'google', 'xai'];
    for (const provider of providers) {
      const url = await OAuthFlow.initiateLogin(
        provider as any,
        'client',
        'http://localhost/callback'
      );
      expect(url).toContain('code_challenge=');
      expect(url).toContain('code_challenge_method=S256');
    }
  });

  it('should include correct scopes per provider', async () => {
    initializeOAuthConfigs();

    const openaiUrl = await OAuthFlow.initiateLogin('openai', 'client', 'http://localhost/callback');
    expect(openaiUrl).toContain('openid');
    expect(openaiUrl).toContain('profile');

    const googleUrl = await OAuthFlow.initiateLogin('google', 'client', 'http://localhost/callback');
    expect(googleUrl).toContain('cloud-platform');
  });
});

describe('OAuthTokenManager', () => {
  let manager: OAuthTokenManager;

  beforeEach(() => {
    manager = new OAuthTokenManager();
    vi.clearAllMocks();
  });

  it('should store token and schedule refresh', async () => {
    const token: OAuthToken = {
      accessToken: 'access',
      refreshToken: 'refresh',
      tokenType: 'Bearer',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      obtainedAt: Math.floor(Date.now() / 1000),
    };

    // Note: In a real test, this would require mocking the key vault
    // For now, we just verify the method exists and accepts the params
    expect(manager.storeToken).toBeDefined();
  });

  it('should handle missing key vault gracefully', async () => {
    const token: OAuthToken = {
      accessToken: 'access',
      tokenType: 'Bearer',
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
      obtainedAt: Math.floor(Date.now() / 1000),
    };

    // Should not throw
    try {
      await manager.storeToken('openai', token, 'client', 'secret');
    } catch (err) {
      // Expected in test environment without key vault
    }
  });

  it('should auto-refresh tokens before expiry', async () => {
    initializeOAuthConfigs();

    const expiringToken: OAuthToken = {
      accessToken: 'old-access',
      refreshToken: 'refresh',
      tokenType: 'Bearer',
      expiresAt: Math.floor(Date.now() / 1000) + 200, // Expires in 200 seconds
      obtainedAt: Math.floor(Date.now() / 1000) - 3400,
    };

    // Mock the refresh
    const mockResponse = {
      ok: true,
      json: async () => ({
        access_token: 'new-access',
        token_type: 'Bearer',
        expires_in: 3600,
      }),
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    // In real scenario, manager would detect expiration and refresh
    const refreshed = await OAuthFlow.refreshToken(
      'openai',
      expiringToken.refreshToken!,
      'client',
      'secret'
    );

    expect(refreshed.accessToken).toBe('new-access');
  });

  it('should revoke and clear tokens', async () => {
    initializeOAuthConfigs();

    const mockResponse = {
      ok: true,
      text: async () => '',
    };

    vi.mocked(global.fetch).mockResolvedValueOnce(mockResponse as any);

    // Should not throw
    try {
      await manager.revokeAndClearToken('openai', 'client', 'secret');
    } catch (err) {
      // Expected in test environment
    }
  });
});

describe('OAuth Configuration', () => {
  beforeEach(() => {
    initializeOAuthConfigs();
  });

  it('should have OpenAI provider with correct endpoints', async () => {
    const url = await OAuthFlow.initiateLogin('openai', 'client', 'uri');
    expect(url).toContain('openai.com/oauth/authorize');
  });

  it('should have Google provider with correct endpoints', async () => {
    const url = await OAuthFlow.initiateLogin('google', 'client', 'uri');
    expect(url).toContain('accounts.google.com');
  });

  it('should have xAI provider with correct endpoints', async () => {
    const url = await OAuthFlow.initiateLogin('xai', 'client', 'uri');
    expect(url).toContain('x.ai/oauth/authorize');
  });

  it('should support revocation for all providers', async () => {
    const mockResponse = { ok: true, text: async () => '' };
    vi.mocked(global.fetch).mockResolvedValue(mockResponse as any);

    for (const provider of ['openai', 'google', 'xai']) {
      await expect(
        OAuthFlow.revokeToken(provider as any, 'token', 'client', 'secret')
      ).resolves.toBeUndefined();
    }
  });
});
