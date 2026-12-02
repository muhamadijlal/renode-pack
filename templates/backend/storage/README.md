# `storage/`

**Purpose:** files the app **writes while running**. Nothing here is source code, and its contents are not committed to git (only this README and `.gitkeep` files).

## Folders

| Folder | Contents |
|---|---|
| `logs/` | Daily rotating log files written by `src/config/logger.js` |

## Log files

```
storage/logs/app-2026-12-02.log     every log line (requests, info, warnings, errors)
storage/logs/error-2026-12-02.log   errors only: check this first when something breaks
```

- A new file is started every day.
- Files older than `LOG_RETENTION_DAYS` (default 14) are deleted automatically.
- What is logged depends on `LOG_LEVEL`: `error` < `warn` < `info` < `debug`.
- Each line is JSON, for example:
  ```json
  {"app":"renode-pack-api","level":"error","message":"relation \"products\" does not exist","method":"GET","url":"/api/products","stack":"...","timestamp":"2026-12-02 20:31:59"}
  ```

## Tutorial: find an error

1. Open `storage/logs/error-<today>.log`.
2. Find the line by time or URL.
3. Read `stack`: the first line that points to `src/...` is where the problem is.

On Linux/macOS (or Git Bash on Windows) you can follow logs live:

```bash
tail -f storage/logs/app-$(date +%F).log
```

## Tutorial: store uploaded files

If you add file uploads later, put them in a new folder here (e.g. `storage/uploads/`), add a `.gitkeep` inside it, and add the folder to `.gitignore` so uploads are never committed.

## Rules

- Never commit log or upload files: they can contain personal data.
- Never write passwords or tokens to logs.
