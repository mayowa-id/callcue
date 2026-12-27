# CallCue

CallCue is a Windows-first Electron desktop app that searches local Markdown and text project context using transparent keyword retrieval. It shows the matching source and can keep the latest cue in an always-on-top floating window.

## Run and build

Requires Node.js 20+. Run `npm install`, then `npm run dev`. Run `npm test` for the deterministic retrieval tests. Create a Windows NSIS installer with `npm run build:win`; output is written to `release/`.

The included `demo/callcue-demo-project` folder is safe sample context for the first smoke test. Ask questions such as “Which database does the application use?” and “How are duplicate transactions prevented?”.

## Architecture and security

React renderer → narrow typed contextBridge preload → Electron main process. File access, indexing, ranking, history and native windows remain in the main process. Only `.md` and `.txt` files are read, generated/hidden directories and symlinks are ignored, and file/count/total-size limits apply. No project data leaves the machine.

## Windows smoke test

1. Run `npm run build:win`.
2. Install the generated `.exe` from `release/`.
3. Stop the development server and launch CallCue from the installed shortcut.
4. Select `demo/callcue-demo-project`, ask a matching and unrelated question, and verify the source path.
5. Show, move, hide, and close the floating cue.
6. Restart the app and verify recent history remains available.

## Limitations

Version 1 uses keyword matching, not AI, transcription, cloud sync or semantic search. The installer and Windows manual test should be run on the target machine before claiming release evidence.
