# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

小龙虾电商版 (Xiaolongxia) is a portable USB-drive e-commerce AI assistant built on OpenClaw. It integrates with e-commerce platforms (Taobao MVP) and AI models (MiniMax, Kimi) to provide product sync, order management, and AI-powered insights via REST API.

**Tech Stack:** TypeScript, sql.js (pure JS SQLite, no native modules), Node.js HTTP server, pkg for USB packaging.

## Build & Run Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development
npm run dev        # ts-node src/index.ts (no compile)

# Run in production
npm start          # node dist/index.js

# Run tests
npm test            # jest (all tests)

# Run single test file
npx jest src/__tests__/smoke.test.ts

# Package for USB deployment
npm run pack        # builds + pkg → xiaolongxia.exe
```

## Architecture

### Database (sql.js — pure JavaScript, no native compilation)

sql.js uses an **async API** returning `Database` and `QueryExecResult[]`. The DB is a file on disk.

```typescript
import { getDb } from './db';

// All DB operations are async and return sql.js types
const db = await getDb();
const result = db.exec('SELECT * FROM products WHERE platform = ?', [platform]);
// result[0].values = SqlValue[][], result[0].columns = string[]
```

**All string values in SQL must be escaped** with the `esc()` helper to prevent SQL injection:
```typescript
function esc(s: string): string { return s.replace(/'/g, "''"); }
```

Tables: `products`, `orders`, `price_history`, `platform_configs`, `model_configs`.

### Plugin System

Platform plugins implement `PlatformPlugin` (abstract base in `src/plugins/platform-core/PlatformPlugin.ts`) and register via `PluginRegistry` singleton.

```typescript
// Every plugin implements:
abstract platform: string;
abstract displayName: string;
abstract fetchProducts(): Promise<StandardProduct[]>;
abstract fetchOrders(status?: string): Promise<StandardOrder[]>;
abstract syncProduct(productId: string): Promise<StandardProduct>;
abstract isConfigured(): boolean;
```

### AI Model Layer

`ModelProvider` interface (`src/ai/interfaces.ts`) is implemented by `MiniMaxProvider` and `KimiProvider`. `ModelManager` (`src/ai/ModelManager.ts`) is the singleton registry.

Errors from `ModelManager.chat()` are thrown as `AIError` (extends Error, has `provider` and `statusCode` properties).

### REST API

`App.ts` exposes a plain Node.js HTTP server on port 3000 (configurable via `PORT` env). All responses use `{ success: true, data: ... }` or `{ success: false, error: '...' }` envelope. POST bodies are parsed manually with `parseBody()` and validated at runtime.

### USB Deployment

The app is designed to run from a USB drive. On startup it creates `data/` and `config/` directories relative to `process.cwd()`. The packaged exe (`xiaolongxia.exe`) is self-contained with no install step — just copy to USB and run `scripts/start.bat`.

## Key Conventions

- **No mutation:** All data structures are immutable. Repository `upsert()` returns new/replaced values, doesn't mutate in place.
- **SQL injection prevention:** Every string value from external sources (plugins, query params, user input) is escaped with `esc()` before being embedded in SQL.
- **Async database:** All `getDb()` calls are `await`-ed. The `Database` object is obtained fresh from the connection pool each time.
- **Graceful shutdown:** `SIGINT` handler closes the HTTP server and DB connection cleanly.
- **AI errors:** Use `AIError` (from `src/ai/interfaces.ts`) when throwing errors from AI operations — it carries `provider` and `statusCode` context.
- **OrderStatus validation:** Use `isOrderStatus()` type guard from `src/plugins/platform-core/types.ts` when parsing status strings from HTTP params.
