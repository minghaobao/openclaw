import type { Wallet } from 'ethers';
import type { AuthManagerConfig, AuthHeaders, CachedAuth } from './types.js';
import { signAuthMessage, computeExpireTime } from './signer.js';
import { buildAuthHeaders } from './token-builder.js';
import { AuthWalletRequiredError } from '../errors.js';

const DEFAULT_CONFIG: AuthManagerConfig = {
  chainId: 801,
  ttlSeconds: 3600,
  refreshBeforeSeconds: 300,
};

/**
 * 认证管理器
 *
 * 负责:
 * - 按需签名并缓存认证 headers
 * - 自动检测过期并刷新
 * - 支持手动刷新/清除
 */
export class AuthManager {
  private cachedAuth: CachedAuth | null = null;
  private refreshPromise: Promise<AuthHeaders> | null = null;
  private readonly config: AuthManagerConfig;

  constructor(
    private readonly wallet: Wallet,
    config?: Partial<AuthManagerConfig>,
  ) {
    if (!wallet) {
      throw new AuthWalletRequiredError();
    }
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 获取有效的认证 Headers
   *
   * 如果缓存有效则直接返回，否则自动刷新
   */
  async getAuthHeaders(): Promise<AuthHeaders> {
    if (this.isValid()) {
      return this.cachedAuth!.headers;
    }

    return this.refresh();
  }

  /**
   * 强制刷新认证
   *
   * 防止并发刷新：如果已有刷新请求进行中则复用
   */
  async refresh(): Promise<AuthHeaders> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performRefresh();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  /**
   * 清除缓存的认证状态
   */
  clear(): void {
    this.cachedAuth = null;
    this.refreshPromise = null;
  }

  /**
   * 检查当前缓存是否有效
   */
  isValid(): boolean {
    if (!this.cachedAuth) {
      return false;
    }

    const now = Math.floor(Date.now() / 1000);
    const refreshThreshold = this.cachedAuth.expiresAt - this.config.refreshBeforeSeconds;

    return now < refreshThreshold;
  }

  /**
   * 获取缓存的过期时间（Unix 时间戳）
   */
  getExpiresAt(): number | null {
    return this.cachedAuth?.expiresAt ?? null;
  }

  private async performRefresh(): Promise<AuthHeaders> {
    const expireTime = computeExpireTime(this.config.ttlSeconds);

    const signatureResult = await signAuthMessage(this.wallet, {
      chainId: this.config.chainId,
      address: this.wallet.address,
      expireTime,
    });

    const headers = buildAuthHeaders(signatureResult);

    this.cachedAuth = {
      headers,
      signature: signatureResult,
      expiresAt: expireTime,
    };

    return headers;
  }
}

/**
 * 创建认证管理器
 */
export function createAuthManager(
  wallet: Wallet,
  config?: Partial<AuthManagerConfig>,
): AuthManager {
  return new AuthManager(wallet, config);
}
