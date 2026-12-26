# CallCue --- Detailed Implementation Plan (Codex Build Guide)

## 1. Project objective

Build **CallCue**, a small, useful Windows-first desktop application
using **Electron, TypeScript, React and Electron Vite**.

CallCue lets a user select a local project folder, load its
Markdown/text context, ask a question, and see the most relevant project
information as a concise cue. The user can optionally show that cue in a
separate floating, always-on-top window while working in another
application.

The purpose of this project is to demonstrate practical desktop
engineering for a Contract Full-Stack Engineer role requiring Electron,
TypeScript, Windows testing, packaging and releases.

### Definition of done

CallCue is complete when:

1.  It launches as a desktop application in development.
2.  A user can select a local folder through a native Electron dialog.
3.  It safely reads supported `.md` and `.txt` files from that folder.
4.  It indexes the text and returns relevant passages for a user's
    question.
5.  The user can view the answer and its source file.
6.  The user can open a separate floating, always-on-top cue window.
7.  The app remembers the last selected folder and recent questions
    locally.
8.  The app can be packaged into a Windows installer.
9.  The installed application works after the development server is
    stopped.
10. A second person can install and use it without the developer guiding
    every step.

Do not describe the prototype as AI-powered, live transcription, or a
commercial production release. Its first version uses transparent local
keyword retrieval.

------------------------------------------------------------------------

## 2. Scope and time budget

The initial build is time-boxed to approximately two hours. Keep the
first release deliberately small.

### Must-have

-   Electron main, preload and renderer separation.
-   React + TypeScript user interface.
-   Native folder picker.
-   Local Markdown/text file reading.
-   Basic relevance scoring and answer display.
-   Floating always-on-top window.
-   Recent question history.
-   Windows installer.
-   Manual test with a second user.

### Nice-to-have only if the must-haves work

-   Drag-and-drop a folder.
-   Search result highlighting.
-   Keyboard shortcut to show/hide the floating cue.
-   Clear history button.
-   A small sample project folder.
-   App icon and polished empty/loading/error states.

### Explicitly out of scope for version 1

-   Cloud accounts or authentication.
-   Backend server or hosted database.
-   LLM/API integration.
-   Audio capture, microphone permissions or transcription.
-   Screen recording or screen capture.
-   Automatic monitoring of other applications.
-   macOS packaging and signing.
-   Complex semantic/vector search.
-   Multi-user collaboration.

Do not let optional features delay the Windows installer.

------------------------------------------------------------------------

## 3. Recommended technology

  -----------------------------------------------------------------------------
  Area                    Choice                        Reason
  ----------------------- ----------------------------- -----------------------
  Desktop runtime         Electron                      Required desktop shell

  Build tooling           Electron Vite                 Fast development and
                                                        packaging workflow

  UI                      React                         Fast component
                                                        development

  Language                TypeScript                    Required skill and
                                                        safer IPC contracts

  Styling                 Plain CSS or existing starter Avoid spending time on
                          styling                       a component system

  Local file access       Node.js `fs/promises` in main Keep privileged access
                          process                       out of renderer

  Native dialogs          Electron `dialog`             Native folder selection

  Window management       Electron `BrowserWindow`      Main and floating cue
                                                        windows

  Persistence             `app.getPath('userData')` +   No database setup
                          JSON                          required

  Packaging               Electron Builder if included  Windows installer
                          by starter                    output

  Testing                 Manual smoke tests; add       Prioritise real Windows
                          focused unit tests if time    behaviour
                          allows                        
  -----------------------------------------------------------------------------

Use the package manager and scripts provided by the generated starter.
Do not replace the build system halfway through the project.

------------------------------------------------------------------------

## 4. Initial setup

Open PowerShell or the VS Code terminal on the Windows 11 machine.

``` bash
npm create @quick-start/electron@latest callcue -- --template react-ts
cd callcue
npm install
npm run dev
```

If the scaffold prompts for options, choose npm and the React +
TypeScript template.

### Setup checks

-   Confirm the starter window opens.
-   Confirm the renderer hot reloads after a small UI change.
-   Inspect `package.json` before assuming script names.
-   Identify the main, preload and renderer entry points.
-   Identify the existing Windows packaging script and builder
    configuration.
-   Commit the untouched working scaffold.

Suggested first commit:

``` bash
git init
git add .
git commit -m "chore: scaffold Electron React TypeScript app"
```

### Codex instruction

Ask Codex to inspect the generated project before changing it. It must
report the actual structure and scripts it finds. Do not let it invent
file paths or replace the starter configuration unnecessarily.

------------------------------------------------------------------------

## 5. Architecture

Keep three security boundaries clear.

``` text
React renderer
    |
    | Calls narrowly defined methods
    v
Preload script (contextBridge)
    |
    | Typed IPC invoke/send
    v
Electron main process
    |
    +-- Native folder picker
    +-- File validation and reading
    +-- Context extraction and ranking
    +-- Local JSON persistence
    +-- Main BrowserWindow
    +-- Floating cue BrowserWindow
```

### Responsibilities

**Renderer**

-   Displays the application interface.
-   Collects questions.
-   Shows selected project, search results, errors and history.
-   Does not import Node.js modules.
-   Does not directly access the filesystem.

**Preload**

-   Exposes a small, explicit API through `contextBridge`.
-   Defines or imports shared TypeScript contracts.
-   Does not expose `ipcRenderer` directly.
-   Does not expose arbitrary filesystem methods.

**Main process**

-   Owns native dialogs and windows.
-   Validates IPC requests.
-   Reads only permitted text files inside the selected project.
-   Performs local retrieval.
-   Persists settings and history.
-   Sends cue content to the floating window.

### Security configuration

For every BrowserWindow that loads application UI, use secure
preferences:

``` ts
webPreferences: {
  preload: PRELOAD_PATH,
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true
}
```

Confirm that the selected Electron Vite starter supports the sandbox
configuration with its preload bundle. If a specific starter integration
requires a documented adjustment, understand and document it rather than
disabling security casually.

Additional rules:

-   Never expose unrestricted `ipcRenderer`.
-   Never expose unrestricted filesystem access.
-   Validate every IPC payload in the main process.
-   Do not execute files found in the selected folder.
-   Read text files only.
-   Do not follow symbolic links outside the selected folder.
-   Apply file-size and total-index-size limits.
-   Handle malformed files and permission errors gracefully.
-   Do not load arbitrary remote content into application windows.

------------------------------------------------------------------------

## 6. Data contracts

Create shared types used by the preload API and renderer. Keep the
contracts small.

Example:

``` ts
export interface ProjectFile {
  relativePath: string;
  content: string;
}

export interface ProjectSummary {
  folderName: string;
  folderPath: string;
  filesIndexed: number;
  passagesIndexed: number;
}

export interface CueResult {
  answer: string;
  sourcePath: string | null;
  matchedText: string | null;
  score: number;
}

export interface QuestionHistoryItem {
  id: string;
  question: string;
  answer: string;
  sourcePath: string | null;
  createdAt: string;
}

export interface CallCueApi {
  selectProjectFolder(): Promise<{
    cancelled: boolean;
    folderPath?: string;
    folderName?: string;
  }>;

  indexProject(folderPath: string): Promise<ProjectSummary>;

  askQuestion(question: string): Promise<CueResult>;

  getHistory(): Promise<QuestionHistoryItem[]>;

  clearHistory(): Promise<void>;

  showCue(): Promise<void>;

  hideCue(): Promise<void>;

  updateCue(result: CueResult): Promise<void>;
}
```

Adjust names and return types to match the actual implementation. Use
one source of truth for these contracts where possible.

Expose the API as `window.callCue` through a declaration file so
renderer code has proper TypeScript types.

------------------------------------------------------------------------

## 7. Feature implementation

### Feature A --- Main application interface

Build a clean, compact desktop interface.

Suggested layout:

``` text
+------------------------------------------------------+
| CallCue                              [Show floating] |
+------------------------------------------------------+
| Project                                               |
| [ Select project folder ]  No project selected        |
|                                                      |
| Ask about your project                                |
| [ What database does this project use?             ] |
| [ Find answer ]                                       |
|                                                      |
| Answer                                                |
| PostgreSQL is used for the application's data store. |
| Source: architecture.md                               |
|                                                      |
| Recent questions                                      |
| - What database does this project use?                |
| - How are duplicate payments prevented?               |
+------------------------------------------------------+
```

Required UI states:

-   No project selected.
-   Project selected and indexed.
-   Indexing in progress.
-   Question input empty.
-   Search in progress.
-   Matching result found.
-   No relevant result found.
-   File permission/read error.
-   Folder selection cancelled.
-   History empty.
-   Floating cue visible/hidden.

Do not use browser alerts for normal application feedback. Show clear
inline status messages.

### Feature B --- Native folder selection

Implement `selectProjectFolder` in the main process using Electron's
native `dialog.showOpenDialog`.

Requirements:

-   Use `properties: ['openDirectory']`.
-   Return a clear cancelled result if the user closes the dialog.
-   Do not assume a folder was selected.
-   Do not send file contents through the folder-picker response.
-   Keep the selected folder path in main-process state.
-   Return only the information the renderer needs.

After selection, show the folder name in the interface.

### Feature C --- Safe local file indexing

Support `.md` and `.txt` files for version 1.

Recommended limits:

-   Maximum individual file size: 1 MB.
-   Maximum total indexed text: 5 MB.
-   Maximum file count: 200.
-   Ignore hidden/system directories and common generated directories
    such as `node_modules`, `.git`, `dist`, `build` and `.next`.
-   Do not recursively traverse symbolic links.
-   Do not read binary files.
-   Handle unreadable files without crashing the application.

Use `fs/promises` in the main process. Resolve each candidate path and
verify it remains inside the selected root directory. Use `lstat` to
reject symbolic links. Be careful with path separator differences on
Windows.

Split each file into paragraphs or manageable text chunks. Store each
chunk with its relative source path.

Example internal type:

``` ts
interface ContextPassage {
  text: string;
  sourcePath: string;
  terms: string[];
}
```

Do not store absolute paths in the UI unless required. Display relative
source paths.

### Feature D --- Question retrieval

Build a predictable local keyword-based search.

Initial algorithm:

1.  Normalise the question to lowercase.
2.  Tokenise words.
3.  Remove punctuation and very common stop words.
4.  Compare question terms with each context passage.
5.  Give higher weight to exact phrase matches.
6.  Rank passages by score.
7.  Return the best result only if its score exceeds a minimum
    threshold.
8.  Otherwise return a clear no-match result.

Potential improvements if time permits:

-   Give rare terms more weight.
-   Highlight matching words.
-   Return the top three passages.
-   Add a small synonym map for common technical terms.

Avoid claiming the result is generated by AI. Label it as a relevant
project fact or matching context.

The answer should preserve the original source wording rather than
inventing details. For version 1, displaying the best matching paragraph
as the answer is safer than generating a paraphrase that may be
inaccurate.

### Feature E --- Floating cue window

Create a second `BrowserWindow` dedicated to displaying the current cue.

Suggested initial settings:

``` ts
{
  width: 420,
  height: 260,
  frame: false,
  alwaysOnTop: true,
  resizable: true,
  show: false,
  webPreferences: {
    preload: PRELOAD_PATH,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true
  }
}
```

Adapt the window's loading method to the Electron Vite starter's
development and production URL/file conventions. Do not guess the
renderer route or build output path.

Requirements:

-   The floating window starts hidden.
-   The main app can show and hide it.
-   The main process sends the latest cue to it.
-   It remains above ordinary application windows when supported by
    Windows.
-   It can be moved by dragging its title/header region.
-   It can be closed without crashing the main window.
-   The main app can reopen it.
-   Handle the floating window being destroyed before sending updates.

Do not assume `alwaysOnTop` works identically across every Windows
configuration. Test it on the actual Windows machine.

### Feature F --- Recent question history

Store history in a JSON file under Electron's user data directory.

Use `app.getPath('userData')` to locate the directory.

Requirements:

-   Store the most recent 20 questions.
-   Include timestamp, question, result and source path.
-   Handle a missing history file as an empty history.
-   Handle malformed JSON without crashing.
-   Write updates safely.
-   Provide a clear-history action.
-   Do not store the full contents of every project file in history.

Keep the storage implementation in the main process.

------------------------------------------------------------------------

## 8. Sample project for testing

Create a separate sample folder that contains no employer-confidential
information.

``` text
callcue-demo-project/
  README.md
  architecture.md
  payments.md
  operations.txt
```

Suggested contents:

**architecture.md**

``` markdown
# Architecture

The backend uses NestJS and TypeScript.
PostgreSQL is the primary relational database.
The API exposes REST endpoints.
The application is organised into domain-focused modules.
```

**payments.md**

``` markdown
# Payment processing

Payment providers are integrated through dedicated service modules.
Webhook events update transaction statuses.
Idempotency keys prevent duplicate transaction processing.
Failed provider requests use bounded retries with backoff.
```

**operations.txt**

``` text
The application is deployed on Railway.
Production health is monitored after deployments.
Database schema changes are introduced through controlled migrations.
The notification service supports provider failover.
```

Test questions:

1.  Which database does the application use?
2.  How are duplicate transactions prevented?
3.  What happens when a provider request fails?
4.  Where is the application deployed?
5.  How are transaction statuses updated?
6.  What happens if no matching project information exists?

Expected results should point to the correct source file and relevant
passage.

------------------------------------------------------------------------

## 9. Windows packaging and installation

Before packaging, inspect `package.json` and the builder configuration
created by the starter.

Do not assume the script is called `build:win`; use the actual available
script or the documented command for the configured builder.

Typical workflow:

``` bash
npm run build:win
```

The exact command may differ depending on the scaffold.

### Packaging checklist

-   Set a sensible application name and product name.
-   Set a stable application ID.
-   Include a Windows icon if available.
-   Configure an NSIS installer if the project uses Electron Builder.
-   Ensure the preload and renderer assets are included.
-   Ensure the floating window loads correctly in production.
-   Ensure the app can locate its own assets after packaging.
-   Ensure user data is stored outside the installation directory.
-   Ensure the installer does not depend on the development server.

### Real installation test

1.  Build the Windows installer.
2.  Locate the generated `.exe` in the configured output directory.
3.  Install it on the Windows 11 machine.
4.  Close the terminal and stop the development server.
5.  Launch CallCue from the Start Menu or desktop shortcut.
6.  Select the demo project folder.
7.  Ask the sample questions.
8.  Open and close the floating cue.
9.  Restart CallCue and check that history remains available.
10. Uninstall it if necessary and verify the installer/uninstaller
    behaves sensibly.

A development window is not proof that the packaged application works.

Windows may show a SmartScreen warning for an unsigned installer. Do not
claim the app is code-signed unless a valid signing certificate was
actually used.

------------------------------------------------------------------------

## 10. Testing plan

### Functional smoke tests

  -----------------------------------------------------------------------
  Test                                Expected outcome
  ----------------------------------- -----------------------------------
  Launch app                          Main window opens

  Cancel folder picker                No crash; existing state remains

  Select valid folder                 Folder name is displayed

  Select folder with Markdown         Markdown content is indexed

  Select folder with text files       Text content is indexed

  Ask matching question               Relevant passage is returned

  Ask unrelated question              No-match state is shown

  Open floating cue                   Separate window appears

  Hide floating cue                   Floating window disappears

  Close floating cue                  Main application remains usable

  Restart app                         Recent history is available

  Select unreadable/large files       Graceful handling; app remains
                                      responsive

  Run packaged app offline            Core features still work
  -----------------------------------------------------------------------

### Security checks

-   Renderer cannot import or call Node filesystem APIs.
-   No unrestricted IPC bridge is exposed.
-   Main process validates all incoming arguments.
-   Only `.md` and `.txt` files are indexed.
-   File size and file count limits are enforced.
-   Symbolic links are not followed.
-   Paths cannot escape the selected root.
-   No project contents are uploaded to a server.
-   No secrets or private employer files are committed to Git.

### Manual user test

Ask a sibling or another person to use the installed application without
instructions.

Observe whether they can:

1.  Understand what the application does.
2.  Select the sample project folder.
3.  Ask a question.
4.  Understand the returned answer and source.
5.  Open and move the floating cue.
6.  Close the app and reopen it.

Record confusing points and fix the most important usability issue.

------------------------------------------------------------------------

## 11. Suggested project structure

Follow the generated starter's actual structure. A reasonable target
structure is:

``` text
callcue/
  src/
    main/
      index.ts
      ipc/
        project.handlers.ts
        cue.handlers.ts
        history.handlers.ts
        window.handlers.ts
      services/
        project-indexer.ts
        context-search.ts
        history-store.ts
      windows/
        main-window.ts
        cue-window.ts

    preload/
      index.ts
      index.d.ts

    renderer/
      src/
        App.tsx
        components/
          ProjectPicker.tsx
          QuestionInput.tsx
          CueResult.tsx
          FloatingCue.tsx
          HistoryList.tsx
        styles/
          app.css
        types/
          global.d.ts

    shared/
      types.ts
      channels.ts

  demo/
    callcue-demo-project/
      architecture.md
      payments.md
      operations.txt

  README.md
  package.json
```

This is a target organisation, not a requirement to create every file
immediately. Avoid overengineering a small prototype.

------------------------------------------------------------------------

## 12. Git and delivery

Use small commits so the implementation history is understandable.

Suggested commits:

``` text
chore: scaffold Electron React TypeScript app
feat: add secure typed preload API
feat: add native project folder selection
feat: index local markdown and text files
feat: add local context retrieval
feat: add floating cue window
feat: persist recent question history
test: cover core project retrieval behaviour
build: configure Windows installer
docs: add setup and user testing instructions
```

Do not commit:

-   `node_modules`
-   build output unless intentionally required
-   private project data
-   `.env` files or credentials
-   personal documents
-   installer signing credentials

Add a `.gitignore` if the starter does not already provide one.

------------------------------------------------------------------------

## 13. README requirements

The repository README should include:

1.  **Overview:** What CallCue does.
2.  **Features:** Folder selection, local context search, floating cue
    and history.
3.  **Technology:** Electron, React, TypeScript and Electron Vite.
4.  **Architecture:** Renderer → preload → main process.
5.  **Security:** Context isolation, restricted IPC and local-only file
    access.
6.  **Development:** Installation and run commands.
7.  **Build:** The actual Windows packaging command.
8.  **Installation:** How to install the generated Windows build.
9.  **Testing:** What was tested on Windows 11.
10. **Limitations:** Keyword-based retrieval; no AI, transcription or
    cloud sync.
11. **Screenshots/video:** Actual captures of the working app.

Be accurate about what was tested and shipped. Distinguish between a
local prototype, a packaged build and a release distributed to external
users.

------------------------------------------------------------------------

## 14. How to use Codex effectively

Work in small, verifiable stages. Do not ask Codex to build the entire
app in one prompt. After each stage, run the app or relevant tests
before continuing.

### Codex working rules

Paste these instructions into Codex at the start:

> You are helping me build CallCue, a small Windows-first Electron
> desktop application using TypeScript, React and Electron Vite.
>
> Work directly in the existing repository. First inspect the project
> structure, package scripts, Electron Vite configuration, Electron
> version and current main/preload/renderer entry points.
>
> Do not replace the scaffold or change build tooling without a clear
> reason. Do not invent file paths or package scripts. Use the existing
> conventions.
>
> Maintain a secure Electron architecture: context isolation enabled,
> Node integration disabled, a narrow typed preload API, and IPC
> handlers in the main process. Do not expose ipcRenderer or
> unrestricted filesystem access to the renderer.
>
> Keep all local filesystem operations in the main process. Validate IPC
> inputs, constrain file reads to the selected project folder, reject
> symbolic links, support only Markdown and text files, and enforce file
> count and size limits.
>
> Build only the features in the current stage. Keep the implementation
> straightforward and avoid unnecessary abstractions, dependencies and
> architecture.
>
> After making changes, list the files changed, explain the
> implementation briefly, identify any remaining issues, and provide the
> exact command I should run to verify the work. Never claim a test or
> build passed unless you actually ran it and observed the result.
>
> If a requirement conflicts with the existing starter or Electron
> version, explain the conflict and propose the smallest safe adjustment
> before making a major change.

### Prompt 1 --- Inspect and scaffold

> Inspect this repository before changing anything. Tell me the Electron
> version, package manager, main/preload/renderer entry points, current
> scripts, packaging configuration and how the floating window should be
> loaded in development and production. Identify any issues that could
> affect a Windows build. Do not implement features yet.

**Acceptance:** You understand the starter and can run the initial app.

### Prompt 2 --- Secure IPC foundation

> Implement the shared TypeScript contracts and secure preload API for
> CallCue. Add narrowly scoped IPC channels for selecting a project
> folder, indexing the selected project, asking a question, reading and
> clearing history, and showing/hiding/updating the floating cue.
> Register handlers in the main process. Do not expose raw ipcRenderer
> or filesystem access. Keep the existing app running.

**Acceptance:** The renderer can call typed methods through
`window.callCue`, and the main process receives validated requests.

### Prompt 3 --- Project folder and indexing

> Implement native directory selection and safe local indexing. Support
> only `.md` and `.txt` files. Enforce file count, per-file and
> total-size limits. Ignore common generated directories. Reject
> symbolic links and verify resolved paths remain inside the selected
> root. Split file contents into passages and retain relative source
> paths. Handle permission errors and empty folders without crashing.

**Acceptance:** Selecting the sample folder returns an accurate indexing
summary.

### Prompt 4 --- Context retrieval

> Implement a small deterministic keyword-based context search service.
> Split and normalise the question, score passages, rank matches and
> return the best relevant original passage with its source path. Add a
> minimum match threshold and a clear no-match result. Do not call an
> external AI API or invent answers. Add focused unit tests for exact
> matches, partial matches, no matches and empty input.

**Acceptance:** The six sample questions produce sensible results and
source paths.

### Prompt 5 --- Main UI

> Build the CallCue main React interface. Include project selection,
> selected-folder status, indexing status, question input, search
> button, answer and source display, no-match/error states and recent
> questions. Keep the interface compact and polished. Wire all controls
> to the typed preload API. Do not use mock results once the real IPC
> methods exist.

**Acceptance:** The complete core flow works from the UI.

### Prompt 6 --- Floating cue window

> Implement a separate floating cue BrowserWindow. It should start
> hidden, be always-on-top, movable, resizable and independently
> closable. The main app must be able to show it, hide it and update its
> displayed cue. Handle the window being closed or destroyed safely.
> Ensure it loads correctly in both development and packaged production
> builds using the existing Electron Vite conventions.

**Acceptance:** A search result can be shown in a separate floating
window while another application is in front.

### Prompt 7 --- Local history

> Implement JSON-based recent question history in Electron's userData
> directory. Keep the latest 20 entries with timestamp, question, result
> and relative source path. Handle missing/corrupt files, provide
> clear-history functionality and avoid storing complete project
> documents. Connect it to the main UI.

**Acceptance:** History survives an application restart.

### Prompt 8 --- Windows packaging

> Inspect the actual packaging setup and configure a Windows installer
> using the existing builder. Verify the main process, preload bundle,
> renderer assets, floating window and application metadata are included
> correctly. Identify the exact Windows build command from package.json
> or the builder configuration. Run the build if the environment
> supports it. Report the exact installer output path and any warnings.
> Do not claim the installed application was tested unless it was
> actually installed and launched.

**Acceptance:** A Windows installer is generated successfully.

### Prompt 9 --- Final review

> Review the complete CallCue implementation as a senior Electron
> engineer. Look for security problems, unsafe IPC, filesystem path
> traversal, symlink handling, unhandled promise rejections, window
> lifecycle bugs, Windows path issues, production asset path problems
> and missing error states. Fix only genuine issues. Run available tests
> and a production build. Give me a concise manual Windows test
> checklist and list any limitations still present.

**Acceptance:** No known critical issue blocks the manual installation
and usage test.

------------------------------------------------------------------------

## 15. Two-hour execution order

Use this order if the application deadline is strict:

  Elapsed time   Work
  -------------- ---------------------------------------
  0--10 min      Scaffold, inspect starter, launch app
  10--25 min     Typed preload API and IPC
  25--45 min     Folder picker and safe indexing
  45--60 min     Keyword retrieval and sample data
  60--75 min     Main UI
  75--90 min     Floating window
  90--100 min    History and basic error handling
  100--115 min   Windows build and installation
  115--120 min   Sibling smoke test and evidence

This schedule is aggressive. If you fall behind, prioritise a working
main flow and packaged installer. Defer history, visual polish and
optional keyboard shortcuts before sacrificing the real installation
test.

------------------------------------------------------------------------

## 16. Final evidence for the FlexQ application

Prepare these before applying:

-   GitHub repository with readable README.
-   Windows installer generated from the project.
-   Screenshot of the main window.
-   Screenshot of the floating cue.
-   Short screen recording of the installed app being used.
-   Clear statement of the machine used for testing: Dell Latitude 7400,
    Windows 11 Pro, 32 GB RAM.
-   Honest description of what you built and tested.

The job application asks for three lines:

1.  What you have shipped.
2.  Which Windows machine you can test on.
3.  When you could start.

Do not say you have shipped a commercial product or served external
customers if the only release was this prototype. You can accurately say
that you built, packaged, installed and user-tested a Windows Electron
application.

## 17. Final principle

The objective is not to produce the largest application in two hours. It
is to prove that you understand the full desktop application lifecycle:

**Build → communicate across Electron processes → access local resources
safely → manage native windows → package → install → test on Windows.**

A small application that completes this lifecycle is a stronger
demonstration for this role than a visually impressive app that only
runs in development.
