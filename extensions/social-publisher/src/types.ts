import type { PublishResult, PublishTask } from "@openclaw/content-core";

export type PublishAdapter = {
  platform: string;
  publish: (task: PublishTask) => Promise<PublishResult>;
};

export type SocialPublisher = {
  publish: (task: PublishTask) => Promise<PublishResult>;
};
