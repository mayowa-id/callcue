# CallCue

CallCue is a Windows Electron app that searches local Markdown/text project context and displays concise, source-linked cues in an optional always-on-top window.

## Features

- Native project-folder selection and safe `.md`/`.txt` indexing
- Transparent local keyword retrieval with source paths
- Floating cue window and recent-question history
- Local SQLite persistence through `sql.js` WebAssembly

## Stack and architecture

Electron, React, TypeScript, Electron Vite and `sql.js`. The renderer calls a narrow typed `contextBridge`; the main process handles IPC, file access, retrieval, SQLite, history and windows. No project data is uploaded.

Security includes context isolation, disabled Node integration, restricted IPC, path checks, symlink rejection, generated-directory exclusions, and file/count/size limits.

## Development and build

Use Node.js 22 LTS:

```bash
npm install
npm run dev
npm test
npm run build:win
```

The Windows NSIS installer is created in `release/`. Install `CallCue Setup 1.0.0.exe`, then stop the dev server and launch the installed app.

## Smoke test

Project profiles and history search are being introduced incrementally on the `project-profiles` branch.

Select `demo/callcue-demo-project` and ask:

- “Which database does the application use?” → `architecture.md`
- “How are duplicate transactions prevented?” → `payments.md`
- “Where is the application deployed?” → `operations.txt`

Also test an unrelated question, the floating cue, canceling the folder picker, clearing history, and restarting the installed app to confirm history persists.

## Limitations and evidence

CallCue uses deterministic keyword retrieval; it is not AI-powered and has no cloud sync, transcription or semantic search. The installer is unsigned, so Windows SmartScreen may warn. For assessment evidence, include the installer, main-window and floating-cue screenshots, a short usage recording, and the Windows machine/test results.
