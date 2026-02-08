export { buildSignMessage, computeExpireTime, signAuthMessage } from './signer.js';
export { buildAuthTokenPayload, buildAuthHeaders } from './token-builder.js';
export { AuthManager, createAuthManager } from './auth-manager.js';
export type {
  SignMessageParams,
  SignatureResult,
  AuthTokenPayload,
  AuthHeaders,
  AuthManagerConfig,
  CachedAuth,
} from './types.js';
