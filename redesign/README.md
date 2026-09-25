# Two Pens, One Ballot

A redesign proposal and working prototype for Voting Topics, written by Claude in September 2026.

Published copy: https://claude.ai/artifact/XHi338W18ixDKdNbQtScQs (private until shared)

## The idea

A voter guide from a friend should feel like their marked-up sample ballot, with notes in the margins, made for you. The author keeps one full set of priorities. For each friend, they pick the election and the priorities they share, and the friend's ballot is built from those alone. Races the author doesn't vote in, like a friend's city races, are marked as suggestions. The friend sees the whole ballot at a glance, reasons and receipts below, and can optionally re-mark it in orange with their own ratings. The theory of change in `PRODUCT.md` stays the same. Only the experience changes.

The proposal also covers what goes in the link: measured sizes, four options, and a recommendation to split public research (by address and fingerprint) from the personal layer (in the link). Research packs go to GitHub through the existing relay, pinned by commit, with a write-once VPS store as an accepted alternative.

## What's here

| File | What it holds |
| --- | --- |
| `index.html` | The proposal text and the page shell for all four views |
| `styles.css` | The visual language: ballot paper, timing marks, blue and orange pens, highlighter |
| `data.js` | A fictional Riverbend election with real trade-offs, plus the real priority menu |
| `engine.js` | The scoring from `src/domain/scoring.ts`, plus two new explanations: "why" and "what would change it" |
| `app.js` | Shared state, routing, and the ballot renderer that draws each voting method in its real layout |
| `letter.js` | The friend's view: at a glance, reasons, receipts, optional re-marking, reply, read-aloud. No agent. |
| `session.js` | The author's guided session: five chapters ending in “Make one for a friend,” with a live link-size meter |
| `agents.js` | Three agent lanes (WebMCP, computer use, paste) that all end in one review tray |
| `proposal.js` | The live sample in the proposal's hero |
| `link-format.md` | Draft of the two-layer link: the personal layer in the link, research on GitHub pinned by commit. Revises the per-friend research idea. |

## Open it locally

It is plain HTML with classic scripts, so any static server works:

```bash
python3 -m http.server 4173 --directory redesign
```

Then open `http://localhost:4173`. Opening `index.html` directly from disk also works in most browsers.

## What it does not show

- Every person, measure, claim, and source is fictional.
- Nothing is saved between reloads.
- The agent lanes are simulated. The page detects WebMCP support but registers no real tools.
- Share links, forks, and diffs are not built. Copy buttons copy text only.
- Nobody has used it yet.

## Rebuilding the published copy

The published artifact is `index.html` without its `<!doctype>`, `<html>`, `<head>`, and `<body>` tags. Everything between the `ARTIFACT-START` and `BODY-END` markers is kept, minus the `HEAD-END`–`BODY-START` span, and the CSS and JS files ship alongside it.
