# How a catalogue dimension is assessed

The catalogue (`src/elicit/catalog.ts`) is a list of **dimensions**: things in the world that can move, each with two ends. A person picks the end they want the world to move toward. That choice is a **direction**. They then rank their directions.

This page is the method for judging whether a dimension is fit for that job and for proposing a better wording when it is not. It is written so that an agent can follow it without other context. The results go in `catalogue/databook.json`, one record per dimension. `catalogue/DATABOOK.md` is the same data as a page to read.

The assessor never edits the catalogue. It writes records. The owner decides which proposals are applied.

## What a good dimension is

1. **It names a condition, not a government action.** A person should be able to say which way they want it to move without knowing any law, bill or programme. "Violent crime" and "Getting a firearm" are conditions. "Limits on buying firearms" is an action.
2. **Each end that has real supporters is stated the way those supporters would state it.**
3. **It sits at the point where people actually differ, or actually agree.** It is not raised to an abstraction nobody could oppose ("safety", "freedom"), and not lowered to one bill.

The catalogue is allowed to be divisive. A contested dimension with two fairly worded ends is a good dimension. What is not allowed is wording that takes a side, or detail that turns a question about the world into a question about a policy.

## Step 1. Write both directions out

Write "I want" followed by each end: "I want fewer limits on buying and carrying firearms", "I want more limits on buying and carrying firearms". Every later step uses these two sentences.

## Step 2. Say what kind of thing it names

| Kind | It names | Examples |
|---|---|---|
| `outcome` | How things turn out. It could be counted without reading a law. | deaths, prices, waits, test scores, people in prison |
| `experience` | What a person can do, has to do, pays, or runs into because of how things are set up. | how hard it is to get something, how much choice a family has, the tax a household pays, how present police are |
| `action` | Something government does. | a law, limit, ban, rule, enforcement effort, programme, tariff, treaty, deployment |
| `input` | Money or staff put in. | spending, funding, pay for public workers |
| `structure` | Who decides, and how. | which level or branch holds a power, how elections are run |

`outcome` and `experience` are conditions. The other three are not.

Cases the table does not settle by itself:

- **A count of people something is done to** (people in prison, people deported, people fined) is an `outcome`, even though government does the doing. A count of government acts with no person in it ("enforcement", "checks") is an `action`.
- **A service or benefit** is an `experience` when it is named as what a person gets or can reach ("Bus and train service", "Child care that families can afford"), an `input` when it is named as money ("funding", "spending", "pay"), and an `action` when it is named as a programme.
- **Tax** is an `experience` when it is named as what someone pays, and an `action` when it is a named tax or rate.

## Step 3. Say who would choose each end

For each end, name the people who would choose it **if shown this wording**, whatever their reason, and what they want from it, in words they would use themselves. Write "Almost no one." when you cannot name a sizeable group of ordinary voters.

Judge the wording, not the dispute behind it. If a real dispute exists but one end as worded has no takers, the item is `shared` as worded and `fair` has probably failed. If a real group rejects the premise instead of choosing the other end (owners who want home values to rise, shown "Rent and home prices compared with incomes"), that group has no dimension: note it in `question` as a gap.

- `contested`: both ends have such a group.
- `shared`: only one end does. People still disagree about how to get there and about how much it matters. That is expected and does not make it contested.

This is a judgment. Do not present it as a finding. If you look something up, put the link in `evidence`.

## Step 4. Ask each side why it matters

Ask each end's supporters "why does that matter to you?" once.

- **Both sides give the same answer** (both want lower emissions, and differ on whether a treaty gets there). The item is a means to a shared outcome. See pattern `outcome-beneath`.
- **Each side names a different thing it is protecting** (one side: eligible voters not being turned away; the other: ineligible votes not being counted). See pattern `two-outcomes`.
- **The answer is the item itself** ("because people should be able to get one", "because they should not"). This is where the disagreement lives. Keep it at this level.

## Step 5. Run the seven checks

Each is pass or fail. A failed check needs one line in `problems` that starts with the check's name and a colon.

| Check | Passes when |
|---|---|
| `condition` | The kind is `outcome` or `experience`. |
| `single` | It names one thing. A name that lists several things passes unless a real share of people would answer differently for the parts ("out of work or cannot work"). It also fails when the same movement could come from two worlds a person would feel oppositely about: "fewer abortions" from fewer pregnancies, or from harder access. |
| `fair` | A supporter of each end would accept the wording as a fair statement of what they want. No word presupposes an answer ("need", "loophole", "common-sense"), and no label belongs to one side. For a shared item, the wording does not smuggle in a cause or a route. |
| `plain` | It reads as an ordinary sentence after either end word. No "not" or "no", no jargon, and no acronym except everyday names (US, NATO). Words such as "without" and "unintended" are fine. A fifteen-year-old would understand it. |
| `grain` | It is neither one bill or programme nor a whole world-view. Someone could tell in four years whether it had moved. |
| `distinct` | It is not another dimension seen from the other side, it is not purely a means to another dimension whose end both sides share, and it does not overlap another so that a person would rank one concern twice. Two dimensions that each state one side of a dispute in that side's words (a mirror pair) pass `distinct`; check each for `fair`. |
| `level` | The tagged levels are the ones where a listed office commonly decides directly on the named thing and elections for it are argued over it. Money passed down from another level does not count. `international` is for what happens between the United States and the rest of the world; `federal` is for what happens inside it. The offices are listed in `LEVELS` in the catalogue. |

## Step 6. Choose a verdict and a pattern

Work down this list and stop at the first that applies.

1. **`drop`**. Almost no one would choose either end, or no office at any level can move it.
2. **`merge`** (set `mergeInto`). `distinct` fails and the other dimension says it better. When the overlap is partial, `reword` to take out the part the other dimension already names.
3. **`split`**, pattern `none`. `single` fails. Propose one dimension for each thing, each in the form its own kind calls for.
4. **Kind is `action`.** Try these in order:
   - **`reframe`, pattern `access`.** The action limits or opens up something people do or get, **and each side would say the access sentence as its own**. "I want it harder to get a firearm" is something people say. "I want it harder to protest" is not, so limits on protest do not take this form.
   - **Then choose between the next two. This choice is the owner's**, because it decides how far above policy the catalogue sits. Propose the one you think fits, set confidence no higher than `medium`, and name the other in `question`.
     - **`split` or `reframe`, pattern `two-outcomes`.** Each side is protecting a different outcome (step 4), both outcomes can be counted, and each side would agree the other's outcome is a good thing. Propose the outcomes that are not already dimensions; `lands` points at the ones that are. If both already exist, the verdict is `merge`. Each outcome is usually `shared`; a person's ranking between them carries the disagreement.
     - **`keep`, pattern `kept-action`.** The action is itself what people want or oppose by name (tariffs, deportations), or the things each side protects cannot be counted (most foreign-policy stances).
   - **`reframe` or `merge`, pattern `outcome-beneath`.** Both sides want the same outcome and differ only on whether the action achieves it. Name the outcome, or merge into it if the catalogue has it. Say in `loses` that the dispute about the route has left the catalogue.
5. **Kind is `input`.** Use `keep` with pattern `kept-input` when people argue about the amount itself, or when supporters want the money for its own sake ("teachers deserve it"). Use `outcome-beneath` when a countable outcome exists beneath it and neither of those holds.
6. **Kind is `structure`.** `keep` with pattern `kept-structure`.
7. **A kept action, input or structure with a wording fault** is a `reword` that keeps its `kept-` pattern.
8. **`reword`, pattern `wording`.** It is a condition and only `fair`, `plain`, `grain` or `distinct` fails. Change as little as possible.
9. **`retag`.** The wording passes and only `level` fails, or a topic is wrong. The proposal repeats the wording with the corrected levels or topics. The pattern is `none`, or the `kept-` pattern if it is not a condition.
10. **`keep`, pattern `none`.** It is a condition and every check passes.

## Step 7. Write the proposal

For `retag`, `reword`, `reframe` and `split`, give the full replacement wording.

- **Name.** A noun phrase of two to nine words. No verbs of policy (ban, require, fund, enforce).
- **Ends.** Use a standard pair where one fits: less / more, fewer / more, lower / higher, shorter / longer, narrower / wider, harder / easier, weaker / stronger, smaller / larger, slower / faster. The smaller end always comes first, whichever end you expect to be popular.
- **`after`.** Only when the end word followed by the name does not read as English. "Getting a firearm" has `after: "to get a firearm"`, so the direction reads "Harder to get a firearm".
- **Parallel wording.** New dimensions of the same pattern use the same form. Every access dimension reads "Getting…" or the plain verb ("Immigrating legally"). An existing dimension that passes every check is not reworded for parallel form alone; raise it in `question`.
- **Id.** Keep the id when both ends still mean what they meant. Use a new id when an end's meaning changes or flips, because saved choices are stored by id and end.
- **Topics and levels.** Topics must be ids from `TOPICS`. A dimension can carry several.
- **`agreement`.** Say whether the proposed dimension is `shared` or `contested`.

## Step 8. Say where people land and what is lost

- **`lands`.** For each end of the current wording, say where a person who chose it finds themselves after the change: the dimension id and the end. Write "Unchanged." for `keep`, and "No one to place." for an end almost no one chooses. **No end that has real supporters may be left with nowhere to go.** If the only honest answer is "nowhere", the verdict is wrong.
- **`loses`.** Every change gives something up: a word people search for, a dispute about means, a distinction. Say what. It may be empty only for `keep` and `retag`.
- **`confidence`.** `high` when you would be surprised if a careful reader disagreed. `low` when you chose between two defensible answers, or when you are unsure a view is common; then put the doubt in `question` for the owner.

## Guards

- **Do not flatten.** Turning a contested dimension into a shared one by raising the abstraction is the main way this method can fail. A proposal may be `shared` where the current wording was `contested` only under the patterns `two-outcomes` or `outcome-beneath`, or as one half of a split, and `loses` must name the dispute that left.
- **Do not invent support.** If you are unsure whether a view is common, say so in `question` and set confidence to `low`.
- **Do not improve what passes.** A dimension that passes every check is kept as it is, even if you would have worded it differently.
- **Assess the wording in front of you.** The examples below show the method; they do not settle other dimensions.

## Worked examples

These were decided with the owner.

| Was | Kind, agreement | Verdict | Now |
|---|---|---|---|
| Limits on buying and carrying firearms: fewer / more | action, contested | reframe, `access` | Getting a firearm: harder / easier |
| Access to abortion: narrower / wider | experience, contested | reword, `wording` | Getting an abortion: harder / easier |
| Abortions: fewer / more | outcome, shared | reword, `wording` | Unintended pregnancies: fewer / more |
| Legal immigration: less / more | outcome, contested | keep | unchanged, and "Immigrating legally: harder / easier" added beside it |

Why "Abortions: fewer / more" was reworded: a bare count cannot tell fewer abortions because fewer women are in that position from fewer because they are harder to obtain. Those are different worlds, and the second is what "Getting an abortion" asks. "Fewer women need abortions" was considered and failed `fair`, because "need" presupposes an answer.

Why "Legal immigration" was kept beside the new access dimension: how many people come and how hard it is for one person to come are different things, and a person can want opposite ends of them.

A complete record:

```json
{
  "id": "gun-limits",
  "current": { "name": "Limits on buying and carrying firearms", "poles": ["Fewer", "More"], "topics": ["guns", "rights"], "levels": ["state", "federal"] },
  "kind": "action",
  "agreement": "contested",
  "ends": [
    "Gun owners and people who see owning one as a right, who want it to stay within ordinary reach.",
    "People who think guns are too easy to get and want buying and carrying one to take more."
  ],
  "checks": { "condition": false, "single": true, "fair": true, "plain": true, "grain": true, "distinct": true, "level": true },
  "problems": ["condition: \"Limits\" are laws. The thing people live with is how hard a firearm is to get."],
  "verdict": "reframe",
  "pattern": "access",
  "proposal": [
    { "id": "firearm-access", "name": "Getting a firearm", "poles": ["Harder", "Easier"], "after": "to get a firearm", "agreement": "contested", "topics": ["guns", "rights"], "levels": ["state", "federal"] }
  ],
  "lands": ["firearm-access, easier.", "firearm-access, harder."],
  "reason": "Each side answers 'why' with the access itself, so the disagreement lives here. Naming the access removes the law from the wording without moving the dispute.",
  "loses": "Carrying in public is folded into getting. Someone whose concern is carrying rather than buying has no separate place.",
  "confidence": "high",
  "question": "",
  "status": "proposed"
}
```

The id changed because "fewer limits" was the first end and "harder" is now the first end: the same saved choice would have flipped.

## The record

The exact shape is `RecordSchema` in `src/elicit/databook.ts`. In short:

| Field | Meaning |
|---|---|
| `id` | The catalogue id. |
| `current` | The wording assessed: `name`, `poles`, `after` if any, `topics`, `levels`. Copy it exactly. `null` for a candidate that is not in the catalogue. |
| `kind`, `agreement`, `ends` | Steps 2 and 3. |
| `checks`, `problems` | Step 5. |
| `verdict`, `pattern`, `mergeInto` | Step 6. |
| `proposal` | Step 7. Up to three dimensions. Empty for keep, merge and drop. For retag, the same wording with the corrected levels or topics. |
| `lands`, `loses`, `reason`, `confidence`, `question` | Step 8. `question` is empty when there is nothing only the owner can settle. |
| `evidence` | Links, only for things you looked up. |
| `status` | An assessor always writes `proposed`. The owner's decision changes it to `accepted`, `rejected` or `applied`, with their words in `note`. `provisional` means the catalogue was changed without the owner's decision; `note` says who changed it and why, and the owner can reverse it. |
| `was` | When a wording replaced another: the earlier id and wording, so the change can be undone. |

**Shared dimensions and the app.** When `agreement` is `shared`, the end nobody chooses is written starting `Almost no one.` The catalogue marks the other end with `common`, and the app then offers that dimension as a single mark, with "I want the opposite" one step away. The check fails when a record and the catalogue disagree about this, so an agreement call is never silently turned into what people see.

A **candidate** is a dimension someone wants added. Its `current` is `null`, its one `proposal` is the wording being assessed, and the verdict is `keep` (add it as proposed) or `drop`.

## Running an assessment

Give an agent this page, `src/elicit/catalog.ts`, and the ids to assess. It writes a JSON array of records to a file and checks it:

```bash
npx tsx scripts/databook.ts --validate path/to/records.json
```

After records are merged into `catalogue/databook.json`:

```bash
npm run databook
```

That checks every catalogue dimension has a record, that each record still matches the catalogue's wording and its `common` mark, and that the fields agree with each other, then rewrites `catalogue/DATABOOK.md`. When the catalogue's wording changes, the check fails for that dimension until it is assessed again.

## After every record is written: look at the set

Single records cannot show these. Whoever merges the records checks them and writes what they find at the top of their report.

- **Balance.** How many dimensions each topic and level has, before and after the proposals.
- **Share contested.** If the proposals leave few contested dimensions, the catalogue has been flattened.
- **Collisions.** Two records proposing the same new dimension, or proposals that fail `distinct` against each other.
- **Gaps.** A concern with real supporters that has no dimension. Add it as a candidate.
- **Grain.** Dimensions that will meet in one comparison set should be at a similar level of detail.

## What this method cannot tell you

- Whether real people read a wording as fair. Only showing it to people across the spectrum does that. The `fair` check is one reader's guess.
- Whether an `agreement` call is right. It is a judgment unless `evidence` says otherwise.
- Whether the catalogue as a whole asks about the right things. Which dimensions exist shapes every result a person can get, and the method only examines the ones put in front of it.

## Where the rules come from

- Which statements a voting-advice tool includes changes the advice it gives, so selection is documented and reviewed as a set. [Walgrave, Nuytemans and Pepermans, 2009](https://medialibrary.uantwerpen.be/oldcontent/container2608/files/Walgrave%20et%20al%202009%20-%20voting%20aid%20applications.pdf)
- Negated and affirmative wordings of the same question get different answers, so wording is affirmative and the smaller end always comes first. [Holleman and others, 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5056712)
- Issues where voters share a goal behave differently from issues where they want opposite things, which is the `shared` and `contested` distinction. [Stokes, 1963](https://www.doi.org/10.2307/1952828)
- Ranking a means beside the end it serves counts the same concern twice; the "why does that matter" question separates them. This is Keeney's value-focused thinking. [Summary](https://www.lesswrong.com/posts/CQHZZWZt99An8fmpT/value-focused-thinking-a-chapter-by-chapter-summary)
- Items compared against each other should be similarly specific. [Sawtooth Software, MaxDiff item guidance](https://sawtoothsoftware.com/help/lighthouse-studio/manual/maxdiff-list-of-items.html)

These were read as abstracts and summaries, not in full. The steps, checks and patterns above are this project's own and have not been tested on real respondents.

## History

The first run over the whole catalogue used an earlier version of this page. Five assessors, each working alone on one section, reported where it was unclear, and this version answers those reports: the notes under the kind table, the wording test in step 3, the thresholds in `single`, `distinct` and `level`, the `retag` verdict, and the order and conditions in step 6. The records in the databook were written under the earlier version and have not been re-run. `catalogue/SET-REVIEW.md` lists what that leaves open.

The second run, on 28 November 2026, was made under this version. The catalogue was changed on the assistant's judgment while the owner was away: the first run's level changes were applied, 28 wordings were changed or kept against the first reader's proposal, and 26 dimensions were added from the reported gaps. Each new or changed wording was then read by a second assessor who had not seen the first run. Those records carry the status `provisional`. The first run's records are kept unchanged in `catalogue/runs/`.
