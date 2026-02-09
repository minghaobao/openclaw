export type PosNodeRole = 'seed' | 'validator' | 'sentry';

export type PosNodeStatus = {
  name: string;
  role: PosNodeRole;
  running: boolean;
  status?: string;
};

export type PosNetworkStatus = {
  chainId: string;
  nodes: PosNodeStatus[];
};
