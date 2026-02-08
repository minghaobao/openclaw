/**
 * RuleOS DOU 错误类型体系
 */

export class DouError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'DouError';
    Object.setPrototypeOf(this, DouError.prototype);
  }
}

export class WalletError extends DouError {
  constructor(message: string, code: string = 'WALLET_ERROR', details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'WalletError';
    Object.setPrototypeOf(this, WalletError.prototype);
  }
}

export class WalletNotConfiguredError extends WalletError {
  constructor() {
    super(
      '钱包未配置，请先配置 walletPrivateKey 或使用 dou wallet create',
      'WALLET_NOT_CONFIGURED',
    );
    this.name = 'WalletNotConfiguredError';
    Object.setPrototypeOf(this, WalletNotConfiguredError.prototype);
  }
}

export class InsufficientBalanceError extends WalletError {
  constructor(required: string, available: string) {
    super(
      `余额不足: 需要 ${required}, 当前 ${available}`,
      'INSUFFICIENT_BALANCE',
      { required, available },
    );
    this.name = 'InsufficientBalanceError';
    Object.setPrototypeOf(this, InsufficientBalanceError.prototype);
  }
}

export class InvalidPrivateKeyError extends WalletError {
  constructor(reason?: string) {
    super(
      `无效的私钥${reason ? `: ${reason}` : ''}`,
      'INVALID_PRIVATE_KEY',
    );
    this.name = 'InvalidPrivateKeyError';
    Object.setPrototypeOf(this, InvalidPrivateKeyError.prototype);
  }
}

export class ContractError extends DouError {
  constructor(message: string, code: string = 'CONTRACT_ERROR', details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'ContractError';
    Object.setPrototypeOf(this, ContractError.prototype);
  }
}

export class ContractNotFoundError extends ContractError {
  constructor(contractType: string) {
    super(
      `合约未找到: ${contractType}`,
      'CONTRACT_NOT_FOUND',
      { contractType },
    );
    this.name = 'ContractNotFoundError';
    Object.setPrototypeOf(this, ContractNotFoundError.prototype);
  }
}

export class ContractCallError extends ContractError {
  constructor(method: string, reason?: string) {
    super(
      `合约调用失败: ${method}${reason ? ` - ${reason}` : ''}`,
      'CONTRACT_CALL_FAILED',
      { method, reason },
    );
    this.name = 'ContractCallError';
    Object.setPrototypeOf(this, ContractCallError.prototype);
  }
}

export class ApiError extends DouError {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly endpoint?: string,
  ) {
    super(message, 'API_ERROR', { statusCode, endpoint });
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class ApiRequestError extends ApiError {
  constructor(endpoint: string, reason: string) {
    super(`API请求失败: ${endpoint} - ${reason}`, undefined, endpoint);
    this.code = 'API_REQUEST_FAILED';
    this.name = 'ApiRequestError';
    Object.setPrototypeOf(this, ApiRequestError.prototype);
  }
}

export class ApiResponseError extends ApiError {
  constructor(endpoint: string, statusCode: number, message: string) {
    super(`API响应错误: ${endpoint} (${statusCode}) - ${message}`, statusCode, endpoint);
    this.code = 'API_RESPONSE_ERROR';
    this.name = 'ApiResponseError';
    Object.setPrototypeOf(this, ApiResponseError.prototype);
  }
}

export class ConfigError extends DouError {
  constructor(message: string, field?: string) {
    super(`配置错误${field ? `: ${field}` : ''} - ${message}`, 'CONFIG_ERROR', { field });
    this.name = 'ConfigError';
    Object.setPrototypeOf(this, ConfigError.prototype);
  }
}

export class TransactionError extends DouError {
  constructor(message: string, txHash?: string) {
    super(`交易错误: ${message}`, 'TRANSACTION_ERROR', { txHash });
    this.name = 'TransactionError';
    Object.setPrototypeOf(this, TransactionError.prototype);
  }
}

export class TransactionFailedError extends TransactionError {
  constructor(txHash: string, reason?: string) {
    super(`交易失败${reason ? ` - ${reason}` : ''}`, txHash);
    this.code = 'TRANSACTION_FAILED';
    this.name = 'TransactionFailedError';
    Object.setPrototypeOf(this, TransactionFailedError.prototype);
  }
}

export class TimeoutError extends DouError {
  constructor(operation: string, timeout: number) {
    super(
      `操作超时: ${operation} (${timeout}ms)`,
      'TIMEOUT',
      { operation, timeout },
    );
    this.name = 'TimeoutError';
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

// --- 认证错误 ---

export class AuthError extends DouError {
  constructor(message: string, code: string = 'AUTH_ERROR', details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'AuthError';
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

export class AuthSignatureError extends AuthError {
  constructor(reason?: string) {
    super(`签名失败${reason ? `: ${reason}` : ''}`, 'AUTH_SIGNATURE_FAILED');
    this.name = 'AuthSignatureError';
    Object.setPrototypeOf(this, AuthSignatureError.prototype);
  }
}

export class AuthExpiredError extends AuthError {
  constructor() {
    super('认证已过期，需要重新签名', 'AUTH_EXPIRED');
    this.name = 'AuthExpiredError';
    Object.setPrototypeOf(this, AuthExpiredError.prototype);
  }
}

export class AuthWalletRequiredError extends AuthError {
  constructor() {
    super('认证需要钱包，请先配置钱包', 'AUTH_WALLET_REQUIRED');
    this.name = 'AuthWalletRequiredError';
    Object.setPrototypeOf(this, AuthWalletRequiredError.prototype);
  }
}

// --- 龙头错误 ---

export class FaucetError extends DouError {
  constructor(message: string, code: string = 'FAUCET_ERROR', details?: Record<string, unknown>) {
    super(message, code, details);
    this.name = 'FaucetError';
    Object.setPrototypeOf(this, FaucetError.prototype);
  }
}

export class FaucetRateLimitError extends FaucetError {
  constructor(retryAfter?: number) {
    super(
      `龙头请求过于频繁${retryAfter ? `，请 ${retryAfter} 秒后重试` : ''}`,
      'FAUCET_RATE_LIMIT',
      { retryAfter },
    );
    this.name = 'FaucetRateLimitError';
    Object.setPrototypeOf(this, FaucetRateLimitError.prototype);
  }
}

export class FaucetInsufficientError extends FaucetError {
  constructor() {
    super('龙头余额不足，请稍后重试', 'FAUCET_INSUFFICIENT');
    this.name = 'FaucetInsufficientError';
    Object.setPrototypeOf(this, FaucetInsufficientError.prototype);
  }
}

export class FaucetUnavailableError extends FaucetError {
  constructor(endpoint: string) {
    super(`龙头服务不可用: ${endpoint}`, 'FAUCET_UNAVAILABLE', { endpoint });
    this.name = 'FaucetUnavailableError';
    Object.setPrototypeOf(this, FaucetUnavailableError.prototype);
  }
}
