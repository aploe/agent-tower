# Coding standards

Read during code review. Judgement rules only — mechanical rules live in lint/CI.

## Answering sessions (hook route, `src/requests.mjs`, `scripts/answer-hook.mjs`)

- **A decision needs a named click** — the daemon sends `allow`/`deny` only as the direct result of an answer call that names that exact request id; check every new path for a rule, default, memory or timeout that could decide instead. Why: deciding by itself is the project's first anti-goal; the final stage 2 review was judged on exactly this.
- **Every doubt ends in "no decision"** — anything the hook route does not hold, and every internal error, answers status 200 with an empty body at once; a new branch in the handler must end there too, never in an error status or an unanswered call. Why: the session must carry on exactly as it does without the hook (F43).
- **Listen for the close before the first await** — anything that reacts to Claude Code closing the call is attached at the start of the handler, before session lookups. Why: a call closed during the lookup was held anyway as a "ghost request" (finding, fixed in `6355e61`).
- **Unknown is not gone, but nothing waits for good** — a session missing from a snapshot (or an unreadable registry) ends a held request only after the grace; no condition may keep a request held without a dialog beyond that. Why: "ride out unreadable for longer" was built and reverted because a run without a dialog could hang (`866c95e`).
- **Registry status first, derived state second** — "is a dialog open" goes by `registryStatus` when the row has one; the derived `state` is only the fallback. Why: an open `AskUserQuestion` makes a row `prompt` from the transcript alone, so E4 never fired for a run without a dialog (final review finding 1).
- **Every request is held on its own** — no request replaces or ends another of the same chain. Why: one chain asked two things 0.4 s apart (F52); E2 was dropped for that.
- **Store changes go through one place** — every ending of a held request invalidates the snapshot cache via the store's callback, so a new ending path cannot forget it. Why: the page must see each change on the next tick.
- **Nothing of a request leaves memory** — log lines carry tool, ending, seconds held and an 8-character id prefix; never the command, path, question or answer text, and nothing of a payload is written to disk. Why: commands and questions are private and the daemon log is a plain file.
- **Answers are built from the held request** — question answers are assembled from the request's own option labels by index; the page never sends answer text. Why: a forged body cannot inject an answer the dialog did not offer.
- **Installer writes as a guest in someone else's file** — `settings.json` is backed up before every write, re-read right before the rename (abort if its bytes changed), written atomically and durably, and ownership is decided per hook so a shared group keeps the other tool's hook. Why: Claude Code writes this file itself; a hand-merged group must not lose a foreign hook (Rulings 21–24).

## Writes and side effects

- **The daemon writes only into its state folder** — new persistence goes under `${XDG_STATE_HOME:-~/.local/state}/agent-tower/`; nothing under `~/.claude/` or `/mnt/c`. Tests and trial runs use their own `XDG_STATE_HOME` and `--file`. Why: the running sessions are touched in one way only, the answer hook.
- **Hide, never end** — no code path ends a session or a process the daemon did not start; "cross off" hides a row. Why: anti-goal.
- **Folder paths come from the snapshot** — the opener and every other action take `cwd` and ids from the daemon's own snapshot, never from the request body. Why: a POST must not be able to point an external program at an arbitrary path.
- **Refuse with a reason instead of guessing a target** — the VS Code jump never opens a new window and refuses unless exactly one window matches; a desktop row without `hostSessionId` refuses instead of `session=last`. Why: a second window or a wrong session would start or show a different session.

## Honest state

- **Unknown is shown as unknown** — a value the sources cannot prove is `null`/"—"/no mark, and an unproven prompt is `ask.certain: false` ("probably asking"); a grey dot for unknown read state would claim "read". Why: honesty before completeness is a carried-over Colony anti-goal.
- **The state rule order is fact-backed** — rule 4 (registry) is checked right after rule 1 because probes showed the registry marks prompts with both edges (F20, F21); reordering or a new rule needs a measured fact, and `--explain` keeps the rule numbers. Why: the first order was wrong until probe P1.
- **One broken source never costs the others** — a transcript error leaves that row without calls; PowerShell or `/mnt/c` trouble drops only the Windows rows with `sources.windows: false`; the page then stops claiming "no sessions". Why: the snapshot must stay useful when Windows is unreachable.
- **PIDs beyond Int32 never reach `Get-Process`** — Why: one such id fails the whole call with exit 0 and every Windows session reads as ended.

## Data and tests

- **Pure core, injected world** — state decision, steps, title, hidden rows and the request store stay free of file system, HTTP and timers; registries, start times, runners and clocks are injected. Why: tests never touch real data or start PowerShell/`wslview`.
- **Data changes are checked against real data** — a change to anything that reads `~/.claude` comes with a `scripts/check-live.mjs` or `collect.mjs --explain` run, not fixtures alone. Why: every data bug in Agent Colony came from real data.
- **Read tails, not files** — transcripts go through `readTail`; no whole read of a file over 1 MB. Why: transcripts grow without bound and are read every second.
- **No timing-exact assertions** — tests do not assert exact seconds or depend on a timer firing before an event under load. Why: two log-line tests and the ghost-request test failed on a loaded machine.
- **A fix test is seen failing without the fix** — Why: the first ghost-request test passed with the fix disabled; `writeDurable`'s test was never watched failing.

## Page (`public/`)

- **The whole command is readable above Allow** — request text wraps (`overflow-wrap: anywhere`), scrolls inside its box with a visible edge, never ends in an ellipsis or a tooltip-only view; extras sit below the scroll box; ligatures are off. Why: a cut command or `--` drawn as a dash above "Allow" defeats the dialog (Rulings 16–18, finding 2: a 30 000 px wide page).
- **Answer controls arm after every move** — anything that can shift a block (render with changed blocks/positions/height/view, a size change without render, `visibilitychange`) restarts the 500 ms guard; `focus` does not. Why: a click on its way must not allow a command; fonts arriving late once swallowed real clicks (Ruling 19).
- **Disabled while it cannot count** — answer controls are disabled while the daemon is unreachable and after a sent answer until the snapshot drops the request. Why: they stayed clickable offline (found in the walk); a second click produced "no longer open".
- **Render rebuilds the DOM** — state that must survive a render (selections, sending flags) lives in `ui` keyed by id and is pruned when the id leaves the snapshot; CSS transitions on rebuilt nodes need explicit handling. Why: the settings knob never slid because each render replaced it.
- **Header buttons never shrink** — gear, chevron and X keep their size; the name truncates first, then the asking text. Why: the X was once cut off by 12–19 px; the owner made this a firm rule.
- **Page changes come with a looked-at screenshot** — including the `hostile` fixture for request text and `--lang de` for new strings. Why: the suite has no browser tests; a screenshot nobody looked at is not a check.

## Strings

- **Which table a text belongs to** — page text in both tables of `public/strings.mjs`; a refusal a row can show goes through `src/messages.mjs` in both languages; errors only a broken or foreign request can meet (protocol, guards, script output) stay English and unlisted. Why: Rulings 7, 8, 14 settled this case by case.

## Public repo

- **Made-up data only** — fixtures, tests, comments and commit messages carry no real session titles or ids, project folder names, user paths or anything copied from spike logs or the real `settings.json`. Why: the repo is public.
- **Simplest thing that works** — flag extra layers, options or process for a one-person tool; a mistake is fixed in the next step. Why: owner's standing rule for this repo.
