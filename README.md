# Voting Topics

Voting Topics helps a person work out what they want before they look at a ballot. They pick the things they care about, say which direction each should move, and sort out which of it matters most.

**Status: the elicitation flow is being rebuilt and is the whole app for now.** The earlier voter-guide studio (elections, research matrix, review, sharing, chatbot handoff) is parked: its code is still in the repository but no screen reaches it.

## How it works

- **Levels.** Local, state, federal and international each get their own ranked list and the offices that decide it; finishing any one is enough. A dimension can be tagged with several levels. Its direction is chosen once and counts at each of them, and each level ranks it separately.
- **Topics are tags.** "Housing" or "Cost of living" are labels for finding things, nothing more. A dimension can carry several.
- **Dimensions and directions.** A dimension names something in the world that can move, such as *rent and home prices compared with incomes*. It never names a bill or a programme. A direction is the end the person wants it to move toward. One tap on an end chooses both.
- **Comparing.** Directions are shown a few at a time; the person marks the one that matters most and the one that matters least (best-worst scaling). Later rounds concentrate on the top of the list, and a few one-tap questions settle neighbours that were never compared.
- **The stack.** The result is a ranked list that can be rearranged by hand, copied as text or printed. Directions added later wait to be placed instead of disturbing the order.
- **Synergies.** Directions that reinforce each other can be tagged into named synergies, across levels, while choosing them or from the stack.

Everything is stored in the browser. Nothing is sent anywhere.

| Path | Responsibility |
| --- | --- |
| `src/elicit/catalog.ts` | Levels, topic tags and the dimension catalogue (United States) |
| `src/elicit/model.ts` | Profile format `vt.directions.v2` (v1 browser data is migrated on load) |
| `catalogue/` | How a dimension is assessed (`METHOD.md`), one assessment per dimension (`databook.json`, readable as `DATABOOK.md`), and the set-level review (`SET-REVIEW.md`). `npm run databook` checks and re-renders it |
| `src/elicit/maxdiff.ts` | Round planning and ranking for the comparison step |
| `src/elicit/store.ts` | Local state and persistence |
| `src/elicit/ui/` | Screens |
| `e2e/elicit.spec.ts` | Desktop and mobile flow, accessibility |

Not built yet: sample ballots for yourself and for friends, and a feed of upcoming decisions and events.

---

Everything below this line describes the parked voter-guide studio (`src/studio`, `src/features`, `src/domain`, `e2e/parked-studio`). Its unit tests still run; its end-to-end specs are excluded in `playwright.config.ts` because there is no screen to run them against.

## Run locally

Node 20 is supported.

```bash
npm ci
npm run dev
```

Open the URL Vite prints, normally `http://localhost:3000`. Run the release checks with:

```bash
npm run lint
npm run test:run
npm run check:schemas
npm run test:e2e
npm run build
npm run check:bundle
```

Playwright covers the direct and optional-chatbot paths, peer copying, desktop/mobile layouts, serious/critical Axe findings, damaged inputs, and legacy recovery.

## Deploy to the VPS

Configure the non-secret VPS target once with `npm run deploy:vps:configure`. After that, deploy the exact `origin/main` commit with one command:

```bash
npm run deploy:vps
```

SSH asks for the password or private-key passphrase; the deployment scripts never read or store it. The command runs the release gate, backs up the current static site, deploys the candidate, checks the public URL and security headers, and rolls back automatically on failure. See `docs/deploy-vps.md` for first-time layout selection, safety checks, and recovery details.

## Privacy, ownership, and portability

- Profiles, elections, paired workspaces, and snapshots are separate local artifacts under new versioned keys. A rolling backup is retained before replacements.
- Elections belong to users. They can be exported to GitHub or another public HTTPS host and imported by URL; Voting Topics does not maintain a canonical election database.
- Remote files and chatbot responses are untrusted, size-limited, validated, and previewed before storage.
- Existing `vt.m2`, corrected-prototype, and `vt.guide.v1` bytes are never rewritten. Accepted conversions copy data into the new library; cancellation and failure change nothing.
- Peer guides are canonicalized, SHA-256 digested, gzip-compressed, base64url encoded, and stored after `#guide=p3.`. Valid `p1` and `p2` snapshots still open and are upgraded in memory.
- A link recipient can read everything in the snapshot. URL fragments normally are not sent to the web server, but they are not a secrecy boundary.

## Idea and rendering

This application is one rendering of the public [Voting Topics: Forkable Civic Decision Guides](https://github.com/uncomposed/voting-topics-idea) idea. The [IRAP idea record](https://ideas.proximitytoprogress.com/ideas/voting-topics) freezes the exact idea state; the [web rendering record](https://ideas.proximitytoprogress.com/renderings/2663ba42-4d83-44b1-b85a-8f837a9fd628) binds the deployed HTML, CSS, and JavaScript observed for that state without making this implementation the canonical definition of the idea.

## Repository map

| Path | Responsibility |
| --- | --- |
| `PRODUCT.md` | Actors, product loop, direct-interface rule, boundaries, and stopping rules |
| `docs/decisions/002-first-class-studio-optional-chatbots.md` | Why the interface is primary and chatbot handoffs are optional |
| `docs/priority-menu-audit.md` | Editorial acceptance, omission, and change policy for the historical menu |
| `docs/mvp-pilot.md` | Creator/peer pilot protocol, evidence table, and deployment decision record |
| `src/domain/schema.ts` | Executable, versioned artifact and proposal contracts |
| `public/schemas/` | Generated portable JSON Schemas; CI rejects drift |
| `src/domain/scoring.ts` | Sparse-map audit, confidence/coverage formula, and method translation |
| `src/domain/handoff.ts` | Scoped tasks, strict response parsing, repair briefs, and reference checks |
| `src/domain/import.ts` | Paste/file/public URL imports and GitHub/Gist URL normalization |
| `src/domain/migration.ts` | Preview-only legacy and corrected-prototype conversion |
| `src/domain/share.ts` | Canonical digests and compressed immutable snapshots |
| `src/domain/store.ts` | Normalized artifact library, shared commands, invalidation, and atomic acceptance |
| `src/features/` | First-class activated-friend and peer workflow surfaces |
| `e2e/` | Desktop/mobile stakeholder-loop and accessibility evidence |

Historical implementations remain at `archive/pre-trusted-guide-pivot`, `archive/hand-authored-guide-experiment`, and `archive/reusable-peer-ballot-prototype`. They are evidence about product intent, not feature sets to restore.
