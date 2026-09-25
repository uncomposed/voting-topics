# U.S. Election Research

Community-maintained, evidence-backed research about U.S. elections, candidates, and ballot measures. This is not an official election authority. It is a portable research library, independent of any voter's preferences and of the Voting Topics application's release cycle.

**This directory is a prepared repository starter, not an already-created or protected GitHub repository.** Proposed destination: `uncomposed/us-election-research`.

## What belongs here

- Versioned election details: date, jurisdiction, contests, voting methods and complete option lists, with official sources.
- Specific outcome definitions without a voter's importance weights.
- Cited option/outcome fit assessments with reasons, confidence, and explicit Unknowns.
- Publication review metadata with U.S. jurisdiction, research coverage, as-of date and correction links.

A factual source and a researcher's interpretation are distinct. A fit rating is a judgment, not an objective fact. Different interpretations can coexist as separate packs. No voter profiles, personal priority ratings, private notes, final ballot choices, credentials, or unnecessary private personal information belong here. Automated validation cannot reliably detect sensitive information embedded in prose; reviewers must inspect the text.

## Files and compatibility

```
research/<content-sha256>.json   immutable Voting Topics research pack
reviews/<content-sha256>.json   publication metadata, reviewed in the same PR
schemas/                       published format contracts
vendor/                        exact application contract and semantic validator snapshot
scripts/                       trusted repository validation
fixtures/                      fictional tests only; never public research
```

`research` files conform to `vt.research-pack.v1`, imported directly by Voting Topics. The shared executable validator catches reference and cross-field errors that JSON Schema alone cannot express. The app's `scripts/sync-research-repository.ts` produces the contract snapshot; update it deliberately via a separate tooling PR. The repository adds stricter publication requirements, including cited election options and complete declared option/outcome matrices. Incomplete research is allowed as explicit Unknowns or clearly labeled partial scope.

Content filenames use SHA-256 over canonical JSON (sorted keys, not pretty-printed file bytes), exactly matching the relay. The repo accepts additions only. Corrections add a new pack and review record whose `supersedes` points to existing published packs. Old data stays auditable. Do not use a digest or merged PR as a claim that an assessment is true.

## Contribution and review

Voting Topics can create a draft PR through its optional relay. No contributor GitHub account is needed. The relay adds a research pack; it does **not** fabricate the accompanying publication review record. A maintainer inspects and corrects the research, adds the record below, and marks the PR ready. CI will fail until both files are present and valid.

```json
{
  "version": "us-election-research.review.v1",
  "researchDigest": "<64-character research content digest>",
  "country": "US",
  "state": "ME",
  "coverage": "partial-research",
  "asOfDate": "2026-09-22",
  "summary": "Describe the included contests, evidence limitations, and unresolved disagreements.",
  "supersedes": []
}
```

State may be null for a nationwide scope; DC and inhabited U.S. territories are supported. Coverage can be `election-details-only`, `partial-research`, or `complete-declared-scope`. Complete declared scope does not imply complete coverage of an entire election, or strong evidence: explain exclusions and Unknowns in the summary.

A human code owner must verify:

1. Race identity, jurisdiction, voting method and the full option list against official election sources.
2. Whether each citation supports the exact claim, dates are appropriate, and candidate identity is unambiguous.
3. Symmetric treatment of options, counterevidence, relevant office powers, omissions and uncertainty.
4. That personal preferences and private information are absent, including in free text.
5. That the pack is appropriate to publish and any corrections preserve history.

One approving CODEOWNER review, passing checks, resolved conversations and an up-to-date branch are required. New pushes dismiss approvals. The bot gets no protection bypass and cannot merge. Only squash merges are allowed. Direct/force pushes and branch deletion are blocked. No AI auto-merge or source-truth score is used.

**Single-maintainer limitation:** Cole can approve bot-authored research PRs, including ones he supplements with review metadata. A Cole-authored tooling PR needs a second trusted reviewer with appropriate ownership; GitHub does not allow self-approval. Add a second maintainer before using the strict ruleset for that workflow. Do not claim an approval requirement is enforced if you routinely bypass it.

## Validation and workflow isolation

```
npm ci --ignore-scripts
npm test
npm run validate
npm run check:pr -- <base-commit-sha> <head-commit-sha>
```

Tests cover valid packs, Unknowns, missing cells, bad references, duplicate identities, unsupported methods, private fields, extra nested fields, fabricated verification, source credentials, oversized payloads, digest mismatches, misleading scope, unknown correction targets, mixed tooling/research PRs, immutable edits and symlinks. An empty repository passes without pretending to contain research. Fictional data stays in fixtures.

`Research integrity` runs trusted base-branch scripts. It reads candidate JSON through Git objects and never checks out, imports, or executes candidate scripts. The `pull_request_target` job has explicit read-only permissions, no repository secrets, no persisted checkout credentials, pinned actions, and a time limit. The separate `Tooling tests` workflow runs candidate code only in an unprivileged `pull_request` job. Research and infrastructure must be separate PRs; therefore a research submitter cannot weaken validation in the same PR.

Successful checks establish structural integrity, not source truth. Link availability alone is not evidence quality. Tests deliberately do not fetch untrusted URLs or execute content from research.

## Activation checklist

The checked-in `.github/main-ruleset.json` is a proposed API payload, **not proof of enforcement**.

1. Confirm the repository name, create it public, and push this starter as the initial main branch.
2. Run the workflows and tests. Verify the expected check names and GitHub Actions integration id in this repository.
3. Configure squash-only merging; disable auto-merge. Apply the ruleset with no bypass actors. Read back the active ruleset and test that a failing research PR cannot merge.
4. Install a dedicated GitHub App on this repository only, with Contents: write and Pull requests: write. Do not grant Actions/workflow administration or protection bypass.
5. Configure the VPS relay using the application runbook. Its planned environment/PEM paths are not evidence of installed credentials.
6. Exercise a deliberate invalid submission and one controlled test PR. Confirm quota responses, source-content review, required checks/approval, and that there is no automatic merge.

Research in this repository is dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The Voting Topics submit screen states this, the submitter confirms they have the right to share the research, and the relay records the terms in each pull request. Submissions that don't carry the current terms are refused. Add the CC0 legal code as `LICENSE` when creating the repository. The dedication covers the research written here, not the external sources it links to; do not copy full third-party articles into this library.
