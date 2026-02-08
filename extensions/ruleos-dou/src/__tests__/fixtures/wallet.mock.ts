import { Wallet } from 'ethers';

export const MOCK_WALLET_ADDRESS = '0x1234567890123456789012345678901234567890';
export const MOCK_WALLET_PRIVATE_KEY = '0x' + '1'.repeat(64);

export const createMockWallet = (): Wallet => {
  return new Wallet(MOCK_WALLET_PRIVATE_KEY);
};

export const MOCK_WALLET_DATA = {
  address: MOCK_WALLET_ADDRESS,
  privateKey: MOCK_WALLET_PRIVATE_KEY,
};

export const MOCK_BALANCE = '1000000000000000000'; // 1 ETH
export const MOCK_TX_HASH = '0x' + 'a'.repeat(64);
export const MOCK_BLOCK_NUMBER = 12345;
