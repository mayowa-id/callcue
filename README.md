# CallCue

CallCue is a Windows-first Electron desktop app that searches local Markdown and text project context using transparent keyword retrieval. It shows the matching source and can keep the latest cue in an always-on-top floating window.

## Run and build

Requires Node.js 20+. Run `npm install`, then `npm run dev`. Create a Windows NSIS installer with `npm run build:win`; output is written to `release/`.

## Architecture and security

React renderer → narrow typed contextBridge preload → Electron main process. File access, indexing, ranking, history and native windows remain in the main process. Only `.md` and `.txt` files are read, generated/hidden directories and symlinks are ignored, and file/count/total-size limits apply. No project data leaves the machine.

## Limitations

Version 1 uses keyword matching, not AI, transcription, cloud sync or semantic search. The installer and Windows manual test should be run on the target machine before claiming release evidence.
