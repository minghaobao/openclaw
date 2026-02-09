export type WalletRole = 'owner' | 'admin' | 'operator' | 'viewer';

export type WalletPermission =
  | 'wallet.read'
  | 'wallet.write'
  | 'wallet.sign'
  | 'wallet.send'
  | 'explorer.read'
  | 'chain.read'
  | 'assistant.use';

export type WalletAccount = {
  id: string;
  name: string;
  address: string;
  isDefault: boolean;
  createdAt: string;
};

export type WalletActor = {
  actorId: string;
  role: WalletRole;
  permissions: WalletPermission[];
};
