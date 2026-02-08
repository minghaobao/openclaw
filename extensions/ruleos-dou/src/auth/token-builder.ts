import type { SignatureResult, AuthTokenPayload, AuthHeaders } from './types.js';

/**
 * 从签名结果构建 AuthTokenPayload
 */
export function buildAuthTokenPayload(signature: SignatureResult): AuthTokenPayload {
  return {
    type: 'Wallet',
    token: '',
    chainId: signature.chainId,
    address: signature.address,
    expireTime: signature.expireTime,
    signature: signature.signature,
  };
}

/**
 * 从签名结果构建完整的认证 Headers
 *
 * token 和 admin 使用相同的 payload（单钱包场景）
 */
export function buildAuthHeaders(signature: SignatureResult): AuthHeaders {
  const payload = buildAuthTokenPayload(signature);
  const serialized = JSON.stringify(payload);

  return {
    token: serialized,
    admin: serialized,
    chainId: String(signature.chainId),
  };
}
