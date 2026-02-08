import type { Wallet } from 'ethers';
import type { SignMessageParams, SignatureResult } from './types.js';
import { AuthSignatureError, AuthWalletRequiredError } from '../errors.js';

/**
 * 构建签名消息
 * 格式: ${chainId}-${address.toLowerCase()}-${expireTime}
 */
export function buildSignMessage(params: SignMessageParams): string {
  const { chainId, address, expireTime } = params;
  return `${chainId}-${address.toLowerCase()}-${expireTime}`;
}

/**
 * 计算过期时间戳
 */
export function computeExpireTime(ttlSeconds: number): number {
  return Math.floor(Date.now() / 1000) + ttlSeconds;
}

/**
 * 使用钱包对消息签名
 */
export async function signAuthMessage(
  wallet: Wallet,
  params: SignMessageParams,
): Promise<SignatureResult> {
  if (!wallet) {
    throw new AuthWalletRequiredError();
  }

  const message = buildSignMessage(params);

  try {
    const signature = await wallet.signMessage(message);
    return {
      message,
      signature,
      address: wallet.address,
      chainId: params.chainId,
      expireTime: params.expireTime,
      signedAt: Math.floor(Date.now() / 1000),
    };
  } catch (error) {
    throw new AuthSignatureError((error as Error).message);
  }
}
