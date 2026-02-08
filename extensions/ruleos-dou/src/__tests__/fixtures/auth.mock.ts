export const MOCK_CHAIN_ID = 801;
export const MOCK_EXPIRE_TIME = 1999999999;
export const MOCK_SIGNATURE = '0x' + 'a'.repeat(130);
export const MOCK_ADDRESS = '0x1234567890123456789012345678901234567890';

export const MOCK_AUTH_TOKEN_PAYLOAD = {
  type: 'Wallet' as const,
  token: '',
  chainId: MOCK_CHAIN_ID,
  address: MOCK_ADDRESS,
  expireTime: MOCK_EXPIRE_TIME,
  signature: MOCK_SIGNATURE,
};

export const MOCK_AUTH_HEADERS = {
  token: JSON.stringify(MOCK_AUTH_TOKEN_PAYLOAD),
  admin: JSON.stringify(MOCK_AUTH_TOKEN_PAYLOAD),
  chainId: String(MOCK_CHAIN_ID),
};

export const MOCK_FAUCET_RESPONSES = {
  success: {
    success: true,
    txHash: '0x' + 'b'.repeat(64),
    amount: '1000000000000000000',
    message: 'Faucet claim successful',
  },
  rateLimited: {
    success: false,
    message: 'Rate limit exceeded',
    retryAfter: 3600,
  },
  insufficient: {
    success: false,
    message: 'Faucet insufficient balance',
  },
};
