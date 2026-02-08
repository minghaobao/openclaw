/**
 * 签名消息的组成参数
 */
export type SignMessageParams = {
  chainId: number;
  address: string;
  expireTime: number;
};

/**
 * 签名结果
 */
export type SignatureResult = {
  message: string;
  signature: string;
  address: string;
  chainId: number;
  expireTime: number;
  signedAt: number;
};

/**
 * 认证 Header 中 token/admin 字段的 JSON 结构
 * 来源: dou-creation-flow.test.ts 中已验证的格式
 */
export type AuthTokenPayload = {
  type: 'Wallet';
  token: string;
  chainId: number;
  address: string;
  expireTime: number;
  signature: string;
};

/**
 * 构建后的认证 Headers
 */
export type AuthHeaders = {
  token: string;    // JSON.stringify(AuthTokenPayload)
  admin: string;    // JSON.stringify(AuthTokenPayload)
  chainId: string;  // chainId 字符串
};

/**
 * 认证管理器配置
 */
export type AuthManagerConfig = {
  chainId: number;
  /** 认证有效期（秒），默认 3600（1小时） */
  ttlSeconds: number;
  /** 提前刷新时间（秒），默认 300（5分钟） */
  refreshBeforeSeconds: number;
};

/**
 * 缓存的认证状态
 */
export type CachedAuth = {
  headers: AuthHeaders;
  signature: SignatureResult;
  expiresAt: number;
};
