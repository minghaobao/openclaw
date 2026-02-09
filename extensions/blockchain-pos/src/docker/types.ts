export type ContainerHealth = 'healthy' | 'unhealthy' | 'starting' | 'unknown';

export type ContainerStatus = {
  name: string;
  id?: string;
  running: boolean;
  status?: string;
  health: ContainerHealth;
  startedAt?: string;
};

export type NodeContainerStatus = {
  node: ContainerStatus;
  database: ContainerStatus;
  pgadmin?: ContainerStatus;
};

export type DockerManagerOptions = {
  composeFilePath: string;
  containerNames: {
    node: string;
    database: string;
    pgadmin?: string;
  };
};
