import { createWalletProvider } from './src/wallet/provider.js';

const config = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  walletPath: process.env.HOME + '/.clawdbot/wallets',
};

try {
  const provider = createWalletProvider(config);
  const address = provider.getAddress();
  const balance = await provider.getBalance();
  
  console.log('钱包地址:', address);
  console.log('余额 (Wei):', balance.toString());
  console.log('余额 (ETH):', (Number(balance) / 1e18).toFixed(4));
} catch (error) {
  console.error('错误:', (error as Error).message);
}
