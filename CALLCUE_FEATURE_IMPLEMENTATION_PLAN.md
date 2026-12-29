# CallCue Feature Implementation Plan

## 1. Product direction

CallCue should become a privacy-first Windows project companion: a fast, keyboard-accessible cue layer that understands a selected project without requiring cloud accounts, screen recording, or an AI service.

The current product already has a strong foundation:

- Electron, React, TypeScript and Electron Vite
- Secure renderer → preload → main-process IPC
- Native folder selection
- Safe local `.md`/`.txt` indexing with size, count, path and symlink limits
- Deterministic keyword retrieval with source paths
- SQLite history through `sql.js` WebAssembly, with no native compiler requirement
- Always-on-top floating cue
- Windows NSIS installer
- Light/dark theme and a sample project

The next work should improve daily usefulness while keeping the product local, explainable and small enough to test reliably.

## 2. Research findings and opportunity

Adjacent products point to several validated patterns:

| Product/pattern | Observed capability | CallCue opportunity |
| --- | --- | --- |
| Raycast | Keyboard launcher, clipboard history, snippets, window management, extensions and AI actions | Add a global shortcut, quick question palette and reusable project snippets |
| Raycast Screen Awareness | Focused-window, selection and screenshot context can be attached to a question | Add opt-in “focused text” context later, without background recording |
| Screenpipe | Searchable local work history, local-first storage, integrations and automation | Add searchable project history and optional exports, while explicitly avoiding surveillance by default |
| Obsidian | Local Markdown ownership, search, themes, links and plugins | Add project profiles, file navigation and related-source links |
| Desktop knowledge tools generally | Workspaces, tags, summaries and saved context | Add named project profiles, cue pinning and compact summaries |

References: [Raycast FAQ](https://www.raycast.com/faq), [Raycast Screen Awareness](https://manual.raycast.com/ai/screen-awareness), [Screenpipe docs](https://docs.screenpipe.com/home), and [Obsidian overview](https://obsidian.md/help/obsidian).

## 3. Proposed feature set

### Feature 1 — Reliable retrieval and evidence trail

Improve the existing search before adding more surface area.

Scope:

- Return the top three passages instead of only one.
- Show matched terms, source file, score and index timestamp.
- Add a confidence label: Strong, Possible or No match.
- Add an “Evidence” expansion showing the exact matching passage.
- Add deterministic synonym/inflection handling for common technical terms.
- Add regression fixtures for all demo questions and no-match questions.

Acceptance:

- The six demo questions return the intended file and passage.
- The UI never invents a fact when there is no match.
- Every positive answer has a visible source and evidence passage.

### Feature 2 — Project profiles and fast switching

Let users save multiple local projects instead of reselecting folders every launch.

Scope:

- Save project name, folder path, last indexed time and file count.
- Add a project switcher.
- Keep each project’s history separate.
- Detect a missing folder and offer “Choose folder again”.
- Re-index manually and show stale-index status.

Acceptance:

- A user can switch between two projects without losing either history.
- Missing or moved folders fail with a useful recovery action.

### Feature 3 — Global hotkey and quick question palette

Borrow the strongest launcher pattern without building a full launcher.

Scope:

- Register a configurable Windows shortcut, initially `Ctrl+Alt+Space`.
- Open a compact question palette above other windows.
- Focus the input immediately.
- Show recent questions and project switcher in the palette.
- Return the answer in the palette and optionally promote it to the floating cue.
- Handle shortcut registration conflicts clearly.

Acceptance:

- The user can ask a question without switching away from another app.
- The shortcut can be disabled or changed.
- CallCue does not capture or monitor the user’s screen in the background.

### Feature 4 — Searchable history and saved cues

Turn history into a useful reference rather than a passive list.

Scope:

- Search history by question, answer and source file.
- Filter by project and date.
- Pin a cue for quick reuse.
- Copy answer, source path or evidence passage.
- Delete one item or clear all history.
- Keep all history local.

Acceptance:

- A user can find a prior answer in under a few seconds.
- Pinned cues survive restart.
- Copy actions provide visible confirmation.

### Feature 5 — Project map and related sources

Use Markdown structure to help users navigate context.

Scope:

- Detect Markdown headings and links during indexing.
- Show related files for an answer.
- Add “Open source” and “Reveal in Explorer” actions with strict root validation.
- Show a lightweight project map of files and headings.
- Never execute files or follow links outside the selected root.

Acceptance:

- A source can be opened safely in the user’s editor or Explorer.
- Related-source results remain inside the selected project.

### Feature 6 — Optional focused-text context

This is a later, opt-in feature inspired by screen-awareness tools.

Scope:

- Capture only user-selected text through an explicit hotkey or paste action.
- Display exactly what will be added to the question before searching.
- Never record the screen, microphone or background activity.
- Keep the feature disabled by default.

Acceptance:

- No data is captured without an explicit user action.
- The user can remove the captured text before asking.

## 4. CallCue differentiator: Evidence Trail

CallCue should not compete by pretending to be a general AI assistant. Its differentiator should be an evidence-first cue:

> Every cue explains which local source passage matched, which terms contributed to the match, how fresh the index is, and why the result is considered strong or uncertain.

This is meaningfully different from opaque AI answers and from general launchers. It is useful in technical work because the user can verify the cue immediately.

Proposed cue card:

```text
STRONG MATCH · 3 matched terms

PostgreSQL is the primary relational database.

Source       architecture.md
Indexed      2 minutes ago
Evidence     database · relational · PostgreSQL
[Open source] [Copy] [Pin]
```

## 5. Recommended implementation order

### Phase 0 — Stabilize the current release

- Fix and test current history and floating-cue behavior.
- Add a main-process error channel for renderer-visible failures.
- Add packaged smoke-test evidence.
- Keep `sql.js` and avoid native dependencies.

### Phase 1 — Retrieval quality and Evidence Trail

- Expand shared result contracts.
- Refactor search into ranked result objects.
- Add exact regression tests.
- Update main UI and floating cue.

### Phase 2 — Project profiles

- Add projects table to the existing SQLite file.
- Add project-scoped history.
- Add switch/re-index/missing-folder flows.

### Phase 3 — Hotkey and quick palette

- Add global shortcut IPC and a compact palette window.
- Add conflict handling and settings persistence.
- Test while another Windows application is focused.

### Phase 4 — Searchable history and saved cues

- Add history search, filters, pinning and copy actions.
- Add keyboard navigation and empty/error states.

### Phase 5 — Project map and focused text

- Add Markdown links/headings and safe source actions.
- Only then evaluate explicit focused-text capture.

## 6. Data model direction

Keep the local SQLite schema small:

- `projects(id, name, folder_path, indexed_at, file_count, passage_count)`
- `project_files(id, project_id, relative_path, modified_at, size)`
- `passages(id, project_file_id, heading, content, terms)`
- `question_history(id, project_id, question, answer, source_path, score, created_at)`
- `saved_cues(id, project_id, title, answer, source_path, evidence, pinned, created_at)`
- `settings(key, value)`

Do not store full screen recordings, audio, secrets or arbitrary project binaries.

## 7. Quality and security gates

Every feature must include:

- Unit tests for deterministic logic
- A packaged Windows smoke test
- Clear loading, empty, error and cancellation states
- Narrow typed IPC additions only
- Main-process validation for every path and payload
- No unrestricted filesystem or `ipcRenderer` exposure
- No background recording without explicit future consent
- Honest README and release notes

## 8. Definition of the next meaningful release

The next release should ship Evidence Trail, project profiles, searchable history, and a global quick-question palette. It should be installable offline, preserve local-only behavior, and let a new user verify every answer against a source file in one click.

## 9. Suggested branch sequence

Use one focused branch per feature:

1. `evidence-trail`
2. `project-profiles`
3. `quick-question-palette`
4. `searchable-history`
5. `project-map`
6. `focused-text-context`
7. `release-v2`

Merge each branch into `dev`, run tests and build checks, then package only from the release branch.
