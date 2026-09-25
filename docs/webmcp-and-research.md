# Browser agents and public research

Voting Topics exposes the whole studio through WebMCP: conversational priority discovery and editing, election drafts, pairing, relevance, candidate assessments, what-if scoring, personal overrides, review, imports, exports, peer forks, and sharing. The agent is a thinking partner and researcher; the website remains the visual workspace. Neither interface requires an AI vendor account maintained by Voting Topics.

## Connect and use

Open **Work with your browser agent**, then enable access for this tab session. This permits your chosen agent to read selected app data and populate your workspace. Its provider may process that data remotely. Disconnect removes the tools. Reloading starts disconnected. Unsupported browsers retain the complete website and copy/paste chatbot handoffs.

The adapter targets the current `document.modelContext.registerTool(tool, { signal })` API. Enable WebMCP in a supporting browser or configure the browser's origin trial as appropriate. There is no injected polyfill or remote MCP server. See the [current specification](https://webmachinelearning.github.io/webmcp/) and [Chrome imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api).

Start with `vt_get_context({section: "summary"})`. Its response includes a revision. Mutating tools require that revision as `expectedRevision`, and a unique `requestId`. Retry an identical request with the same id; changed requests need a fresh id and context. Recent requests are deduplicated within this tab session. Tools execute serially. Human edits invalidate outstanding proposals conservatively, including after preview. Errors describe how to recover.

All 23 tools are described by executable Zod contracts in `src/agent/workflow.ts`; their JSON schemas are registered by the small adapter in `src/agent/webmcp.ts`:

- Context, priority search, navigation, selected artifact, and local creation.
- Complete priority editing (including Unrated, ordering, 0–5 stars, and notes). Never infer ratings the user has not expressed. Ordering is presentation order, not an additional scoring weight.
- Election and contest proposals; relevance proposals; complete per-contest assessment batches.
- Pure what-if scoring, personal ballot overrides, human verification requests.
- Portable imports, local exports, saved/open peer-guide forks, archive/restore.
- Verified guide creation, public research preparation, review status, and proposal discard.

Personal edits save locally immediately. Election facts and evidence proposals enter a visible queue. Assessment claims can be accepted individually. Verification requests display what the human is attesting to; the agent cannot invoke acceptance. Queue entries and the activity log are in memory only, and intentionally expire on reload. Existing copy/paste proposals use the same evidence reference validation and check freshness again on acceptance.

There is no tool to upload a contribution: agents prepare the exact payload, and the user submits it from the page. A generated guide link contains personal choices and is returned only by an explicit sharing tool. Its creation does not send the link to anyone.

## Portable research packs

`vt.research-pack.v1` contains an election, outcome definitions, sources, and assessments. It does not contain a personal profile, importance weights, profile notes, ballot decisions, or agent task context. The exporter builds an allowlisted payload and includes only selected contests and their referenced outcomes/sources. Candidate fit stars remain present: they are research judgments, not the user's importance weights. Citations and statements are still untrusted; source presence is not proof of truth.

Export from Share, prepare with the agent, or import by file/paste/public HTTPS URL from the library. Import creates independent artifacts: unrated priorities, an election with new local id, and draft research awaiting the recipient's review. Original shared research is not overwritten or silently merged into a similarly named candidate or outcome. This first version does not provide automatic name matching, a canonical election database, or a hosted search index; any public host can distribute packs.

## Network and privacy audit

The app's default workflow saves to localStorage. WebMCP registration and tool operations perform no HTTP requests. The browser agent's own network activity is outside the app and is controlled by that agent/provider.

App requests are limited to:

1. Static app assets and schemas (the development server also has its normal development connection).
2. An explicit public-artifact fetch initiated by the user, without credentials.
3. An explicit contribution POST to `/api/research-contributions`, containing exactly the displayed research JSON, with credentials omitted and no referrer.

There is no background synchronization, contribution polling, analytics, or AI-provider call added by this integration. Free-text research could contain information a user entered deliberately or accidentally: preview before publishing. Hosting providers see ordinary request metadata; this is not a claim that no network traffic exists.

Unit tests seed private notes and names and verify their exclusion. Browser tests compare POST bytes with the preview and verify no POST before submission. Relay tests reject personal artifacts and extra fields. Audit the exporter in `src/domain/research.ts`, the one upload in `ContributionPanel.tsx`, the URL import in `src/domain/import.ts`, and the relay in `server/relay.ts`.

## Account-free GitHub relay deployment

The static app remains usable without the relay. This repository includes the service; installing it is a separate deployment from publishing static assets. It is disabled in practice until the endpoint, repository, and server credentials are configured. No production credential belongs in the frontend or a `VITE_` variable.

1. Choose a public research repository, initialize its base branch, and create/install a GitHub App on **only that repository**. Grant Contents: write and Pull requests: write. Keep Actions/workflows from executing submitted content or using privileged `pull_request_target` checkout of contributor branches.
2. Install this checkout and production dependencies (`npm ci --omit=dev`) at `/opt/voting-topics-relay`. Use Node 20+ and a dedicated `voting-topics-relay` service user. The service uses `tsx` at runtime.
3. Store the GitHub App PEM on the VPS readable only by the service user, outside the static root. Create `/etc/voting-topics-relay.env` with restricted permissions and the values below.
4. Install `server/research-relay.service`, adapting Node and checkout paths if needed. The service's StateDirectory is its only writable data directory. Run exactly one worker against this ledger.
5. Merge `server/Caddyfile.example` into the existing HTTPS site config. Its handler must precede the static SPA fallback. Overwrite `X-Real-IP` with the TCP client's address. The Node service binds only to loopback; never expose that port publicly. If placing another proxy/CDN in front, configure and audit trusted client-address handling there instead of blindly trusting forwarded headers.
6. Start the service, verify rate limits and an explicit test submission to a test repository, and then enable the handler on the production site. No submission test should publish private or real voter data.

Required environment:

```
VT_PUBLIC_ORIGIN=https://your-site.example
VT_GITHUB_REPOSITORY=owner/public-research
VT_GITHUB_BASE_BRANCH=main
VT_GITHUB_APP_ID=12345
VT_GITHUB_INSTALLATION_ID=67890
VT_GITHUB_PRIVATE_KEY_PATH=/etc/voting-topics-relay/app.pem
VT_LEDGER_PATH=/var/lib/voting-topics-relay/ledger.json
VT_RATE_LIMIT_SECRET=<at least 32 random characters>
VT_RELAY_PORT=8787
VT_CLIENT_HOURLY_LIMIT=10
VT_GLOBAL_DAILY_LIMIT=100
```

The submit screen releases research under CC0 1.0 and sends a `VT-Contribution-License: CC0-1.0` header. The relay refuses submissions without the current license id (HTTP 409) and records the terms in the draft PR. The license is defined once, as `CONTRIBUTION_LICENSE` in `src/domain/research.ts`.

Before opening a pull request, the relay screens the research with `screenResearch` in `src/domain/research-screening.ts` and refuses (HTTP 422, with plain-language reasons) only clearly harmful content: shortened links, links to bare IP addresses or containing a login, claims that people can vote by text message or social media, claims that an election was postponed or cancelled, and numbers that look like Social Security or payment card numbers. The rules are deliberately narrow: public campaign phone numbers and emails, vote-by-mail and plain `http` sources pass. They never judge whether a claim is true. Everything that passes remains unreviewed until a maintainer merges a review record.

The service rejects other origins and content types, bodies over 1 MB, malformed research and unexpected fields. Limits apply before body parsing, persist across restarts, and count invalid attempts. IPv6 clients share a /64 bucket. Both per-client hourly and service-wide daily quotas apply, plus a single active submission and bounded connections/timeouts. HTTP 429 returns `Retry-After`. Origin checks are a browser boundary, not an authentication system: a script can forge Origin, so rate limits and moderation remain essential. The global quota bounds publication volume even across many client addresses.

The ledger retains HMAC-derived client buckets (not raw IP addresses), expiration times, and bounded digest-to-publication results (PR, repository and commit). Entries written before commit pinning hold only a PR address; the next identical submission looks the commit up on GitHub and upgrades the entry. Expired buckets are pruned on the next request. Do not rotate the secret casually or remove the ledger: that resets per-client history. The relay logs neither request bodies nor client addresses. Review reverse-proxy access logging separately. GitHub and the hosting network receive normal connection metadata.

A GitHub App installation token creates a digest-addressed branch and draft PR. Identical submissions reuse their PR, even after a restart or an interrupted attempt. Responses return `{ url, research: { repository, commit, digest } }`, where `commit` is the full id of the commit that saved `research/<digest>.json`. A future two-layer share link can fetch `https://raw.githubusercontent.com/<repository>/<commit>/research/<digest>.json` from an address that never changes and check it against the digest. For an existing PR, the relay reads the PR's first commit, so later maintainer commits on the branch don't move the pin. The app does not use this field yet. The repository/base branch are fixed configuration; clients cannot choose paths, credentials, repository, or PR text. Files stay under `research/<sha256>.json`. The bot does not merge contributions. Maintainers must review claims and sources before merging. Public submissions identify the bot, not a verified contributor.

Checks:

```
npm run lint
npm run test:run
npm run check:schemas
npm run check:relay
npm run test:relay
npm run test:e2e
npm run build
npm run check:bundle
```

Browser tests use an in-page WebMCP test implementation for reproducible coverage. The opt-in native smoke test was also verified with installed Chrome 153 on desktop and mobile viewports: all 23 tools registered, native calls created/populated a profile, and disconnect unregistered them. Repeat against the deployment browser using:

```
PLAYWRIGHT_CHANNEL=chrome WEBMCP_NATIVE=1 npx playwright test e2e/webmcp-native.spec.ts
```

Chrome 153 uses serialized input for its caller-side `executeTool`; the smoke test handles that version difference. The app's producer callbacks receive parsed objects. The normal suite can use installed Chrome with `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e`, or the default Playwright Chromium after `npx playwright install chromium`. No GitHub account or live publication is needed for these tests.

## Research repository preparation (2026-09-22)

Proposed separate public destination: `uncomposed/us-election-research`. The existing `uncomposed/voting-topics` remains the application repository. The local `research-repository/` directory is a tested starter with a shared contract snapshot, immutable data layout, publication-review metadata, PR validation, CODEOWNERS and an unapplied ruleset. No new GitHub repository or ruleset has been created by preparing these files.

Read-only VPS inspection on 2026-09-22 found `/etc/voting-topics-relay.env`, `/etc/voting-topics-relay/app.pem`, `/opt/voting-topics-relay`, and `/var/lib/voting-topics-relay/ledger.json` absent. Both `research-relay.service` and `voting-topics-relay.service` reported inactive. These are observed results, not assumptions based on the documented paths. Existing SSH access works; a GitHub App and relay deployment still need creation/configuration.

The research repo's publication gate is intentionally stricter than the app's import/export contract: every declared assessment cell must be present or explicitly Unknown, every election option needs a source, and a maintainer must add review metadata. The relay initially creates a draft PR containing only the pack. It is not merge-ready until publication review is complete. `npm run research:sync` refreshes the local starter's shared schema/validator snapshots; `npm run research:check` detects drift.
