import { describe, expect, it } from "vitest";

import { createSocialPublisher } from "./publisher.js";

const task = {
  id: "task-1",
  contentId: "content-1",
  target: { platform: "x" },
  bundle: { text: "Hello", assets: [] },
};

describe("social publisher", () => {
  it("returns skipped when adapter missing", async () => {
    const publisher = createSocialPublisher([]);
    const result = await publisher.publish(task);
    expect(result.status).toBe("skipped");
  });
});
