# Task: social-publish-adapters

## Context
Add IG, LinkedIn, TikTok publish adapters (text + image) and wire them into content-ops runtime.

## Plan
1. Implement Instagram adapter using Graph API create container + publish container.
2. Implement LinkedIn adapter using assets registerUpload + upload + ugcPosts.
3. Implement TikTok adapter using Content Posting API photo init with PULL_FROM_URL.
4. Export adapters in social-publisher index and wire into content-ops runtime createAccountPublisher.

## Files
- extensions/social-publisher/src/instagram-adapter.ts
- extensions/social-publisher/src/linkedin-adapter.ts
- extensions/social-publisher/src/tiktok-adapter.ts
- extensions/social-publisher/src/index.ts
- extensions/content-ops/src/runtime.ts
