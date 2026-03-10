import { getStorageItemAsync, setStorageItemAsync } from '@/hooks/use-storage-state';
import type { TokenPair } from './types';
import { STORAGE_KEYS } from './types';

/**
 * Secure storage service for managing authentication tokens.
 * Integrates with existing use-storage-state hook for consistency.
 */
class TokenStorage {
  private keys = STORAGE_KEYS;

  /**
   * Store the complete token pair (access and refresh tokens)
   */
  async saveTokens(tokens: TokenPair): Promise<void> {
    const promises: Promise<void>[] = [
      this.setItem(this.keys.ACCESS_TOKEN, tokens.accessToken),
      this.setItem(this.keys.REFRESH_TOKEN, tokens.refreshToken),
    ];

    if (tokens.expiresAt) {
      promises.push(this.setItem(this.keys.TOKEN_EXPIRES_AT, tokens.expiresAt.toString()));
    }

    await Promise.all(promises);
  }

  /**
   * Get the current access token
   */
  async getAccessToken(): Promise<string | null> {
    return this.getItem(this.keys.ACCESS_TOKEN);
  }

  /**
   * Get the current refresh token
   */
  async getRefreshToken(): Promise<string | null> {
    return this.getItem(this.keys.REFRESH_TOKEN);
  }

  /**
   * Get the token expiration timestamp
   */
  async getTokenExpiresAt(): Promise<number | null> {
    const expiresAt = await this.getItem(this.keys.TOKEN_EXPIRES_AT);
    return expiresAt ? parseInt(expiresAt, 10) : null;
  }

  /**
   * Check if the access token is expired or will expire soon (within buffer time)
   */
  async isTokenExpired(bufferMs: number = 60000): Promise<boolean> {
    const expiresAt = await this.getTokenExpiresAt();
    if (!expiresAt) return false;

    return Date.now() + bufferMs >= expiresAt;
  }

  /**
   * Get all token data as a single object
   */
  async getTokens(): Promise<TokenPair | null> {
    const [accessToken, refreshToken, expiresAt] = await Promise.all([
      this.getAccessToken(),
      this.getRefreshToken(),
      this.getTokenExpiresAt(),
    ]);

    if (!accessToken || !refreshToken) {
      return null;
    }

    return {
      accessToken,
      refreshToken,
      expiresAt: expiresAt || undefined,
    };
  }

  /**
   * Clear all stored tokens
   */
  async clearTokens(): Promise<void> {
    const promises = Object.values(this.keys).map((key) => this.removeItem(key));
    await Promise.all(promises);
  }

  // ============================================================================
  // Private Platform-Specific Methods
  // ============================================================================

  private async setItem(key: string, value: string | number): Promise<void> {
    const stringValue = typeof value === 'string' ? value : value.toString();
    await setStorageItemAsync(key, stringValue);
  }

  private async getItem(key: string): Promise<string | null> {
    return await getStorageItemAsync(key);
  }

  private async removeItem(key: string): Promise<void> {
    await setStorageItemAsync(key, null);
  }
}

// Export singleton instance
export const tokenStorage = new TokenStorage();
