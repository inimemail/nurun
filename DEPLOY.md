# RunAPI Image Platform Deploy

## Start

```bash
npm install
npm run build
npm start
```

The server serves the built frontend and API from one process.

## Environment

```bash
PORT=5100
HOST=0.0.0.0
NODE_ENV=production
CHAT_RUAN_DATA_DIR=./server/data
```

`CHAT_RUAN_DATA_DIR` stores `platform.sqlite`. Back this directory up.

## First Admin

The first registered account becomes `admin`.

After logging in as admin:

1. Open `后台`.
2. Configure upstream Base URL and API Key.
3. Enable models.
4. Create redeem codes or users.
5. Configure image pricing if billing should be enforced.

## Storage

SQLite is used by default. If an old `server/data/platform.json` exists and the SQLite database is empty, it is migrated automatically on first startup.

## Health Check

```bash
curl http://127.0.0.1:5100/api/health
```

Expected:

```json
{"ok":true,"storage":"sqlite"}
```
