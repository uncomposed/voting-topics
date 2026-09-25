# Two-layer share link: draft

Status: draft, nothing implemented. Written by Claude on 2026-09-25 against the relay as it stands in uncommitted work on `codex/voting-topics-mvp-studio` (`server/relay.ts`, `server/start.ts`, `src/domain/research.ts`). Line references will drift once that work is committed.

## In one paragraph

A friend's link carries only the personal layer: the author's ratings, which races and priorities this friend's ballot uses, hand overrides, notes, and the author's own claims about what they checked. The public layer is the author's research pack, stored once on GitHub by the existing relay, in the separate public research repository Codex proposed (`uncomposed/us-election-research`, not created yet). The link names that pack by two things: its content fingerprint, which proves the file is the right one, and the commit it was saved in, which keeps the address from changing. The friend's browser fetches the pack, checks the fingerprint, and assembles the same `PeerGuide` the friend view already renders. GitHub becomes storage we don't have to trust.

## Measured size

On the demo guide (5 races, 10 priorities, one note), from a scratch script using the app's own `createPeerGuide` and gzip settings:

| Link | Characters after `#guide=` |
| --- | --- |
| Today's self-contained `p3` link | 3,923 |
| Personal layer only (draft `p4`) | 854 |

The `p4` figure uses random fingerprints, since fake ones compress unrealistically well. A real election with more races and sources widens the gap, because research grows with the ballot and the personal layer barely does. That part is an inference, not a measurement.

## The link

`#guide=p4.<base64url of gzipped JSON>`

```json
{
  "version": "vt.peer-link.v1",
  "research": {
    "repository": "uncomposed/us-election-research",
    "commit": "<40 hex>",
    "digest": "<64 hex, SHA-256 of the canonical research pack>"
  },
  "authorLabel": "Maya",
  "note": "Here is how I'd mark it with the priorities I think we share.",
  "ratings": { "housing": 5, "transit": 4 },
  "contests": [
    { "contestId": "mayor", "authorVotes": false, "override": null, "note": "…" }
  ],
  "attestations": {
    "verifiedContestIds": ["mayor", "council"],
    "chatbotClaims": ["mayor/avery/housing"]
  },
  "lineage": { "parentLinkDigest": null, "changesFromParent": [] },
  "createdAt": "2026-09-25T00:00:00.000Z",
  "linkDigest": "<64 hex, SHA-256 of everything above>"
}
```

1. `ratings` holds only the priorities this friend's ballot uses. Leaving a priority out is how tailoring works: it isn't in the link, so it can't move the marks.
2. `contests` lists only the races this friend's ballot shows, with `authorVotes` for "not on my ballot".
3. The friend's app builds `https://raw.githubusercontent.com/{repository}/{commit}/research/{digest}.json`, fetches it with credentials omitted (as `src/domain/import.ts` already does), parses it with `ResearchPackSchema`, and recomputes the digest. If it doesn't match, the link is refused.

## One research pack per election, not one per friend

The proposal said each friend's trimmed research would become its own draft pull request. Reading the relay reverses that:

1. **Trimming hides little.** Every pack becomes a public branch and draft pull request the moment it's submitted. Someone who browses the repository can find every pack for an election and match them to one author by their shared claims.
2. **The site-wide limit would run out.** `SubmissionLedger` allows 10 submissions per person per hour but only 100 per day for the whole site (`VT_GLOBAL_DAILY_LIMIT`). Twenty authors sharing with five friends each would use the whole day.

So the author publishes research once per election, and each friend's link picks the races and priorities from it. The privacy choice moves to publish time. A priority's title appears in the pack as an "outcome" if any published race uses it. An author who doesn't want a priority's title public keeps it out of the published research, and races that depend on it fall back to a self-contained `p3` link.

## What the pack drops, and where it goes

`createResearchPack` deliberately strips contest verification (forced to `draft`), each claim's authorship and verification, the author's ratings, and every decision. The friend view shows "official rules verified" and "proposed by a chatbot, checked by Maya". Those are the author's statements, so they move into the personal layer as `attestations`, covered by `linkDigest`.

The honest wording changes with it. The pack can prove what the evidence says. Only the author can say they checked it, so the friend view should read "Maya says she verified these rules", not "verified".

## Relay changes

Small, and testable with the fake publisher `server/relay.test.ts` already uses:

1. `githubPublisher` returns `{ pullRequest, commit, path }` instead of a URL string. The Contents API `PUT` response already includes `commit.sha`. On the retry path where the file exists, read it from `GET /repos/{repo}/commits?sha={branch}&path={path}&per_page=1`.
2. The relay's `201` response adds `research: { repository, commit, digest }` next to `url`.
3. The publisher-response check gains `/^[0-9a-f]{40}$/u` for the commit.
4. The ledger stores the object. Old entries are bare URL strings, so a duplicate hit on one goes through the GitHub lookup again to recover the commit.

## Why pin the commit

A branch can be renamed, updated or deleted after a merge. A commit address can't change, and a file fetched by commit is immutable, so browsers and GitHub's cache can keep it.

One thing I believe but haven't checked: GitHub keeps a pull request's head commit reachable through `refs/pull/N/head` after its branch is deleted, even if it's closed without merging. If that's wrong, links to unmerged research break when branches are cleaned up. The test is cheap: submit a pack to a scratch repo, close the pull request, delete the branch, and fetch the raw file by commit a day later.

## Keep the self-contained link

Readers accept both `p3` and `p4`. The writer uses `p3` when the whole guide fits under the current 4,000-character target and `p4` when it doesn't. A `p3` link needs no network, and some school and work networks block `raw.githubusercontent.com`.

## Checked, and not checked

1. **Security headers, checked in the repo.** The site sets no Content-Security-Policy today. `docs/deploy-vps.md` tracks one as separate hardening work, so GitHub fetches are allowed now. When that policy lands, `connect-src` must include `https://raw.githubusercontent.com`. I did not check the live server's headers.
2. **Relay rate limits, checked in the code.** 10 per person per hour and 100 per day site-wide, both configurable in `server/start.ts`. Fine for one pack per author per election. The site-wide cap is the one to watch.
3. **Not checked:** GitHub's limits on anonymous raw fetches, and pull-request ref retention (above).

## What would show this is wrong

1. Friends' links often fail because GitHub is blocked on their network. Then the write-once store on the VPS, served from the site's own address, becomes the default instead of the fallback.
2. Authors routinely want different priority titles public for different friends. Then per-friend packs are needed after all, and the site-wide limit has to rise.

## Build order

1. The relay returns the commit. Small and fully testable with the fake publisher.
2. A `p4` reader: parse, fetch, check the fingerprint, and assemble a `PeerGuide`, with a fixture pack in unit tests. The friend view in `claude/friend-view` renders it unchanged.
3. The share page picks `p3` or `p4`.
4. The tailoring fields (`authorVotes` and the priority subset) ride in `p4` first, then come to `p3` too.
