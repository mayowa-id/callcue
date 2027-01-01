# Project profiles workstream

This branch introduces the storage and IPC foundation for named local projects.

- Profiles are stored in the existing local SQLite database.
- Each profile records its folder, last indexed time, file count and passage count.
- Re-indexing the same folder updates its existing profile rather than creating duplicates.
- Unavailable folders are validated before use.
- History search is implemented in the local repository for the next UI commit.

All project data remains local to the Electron user-data directory.
