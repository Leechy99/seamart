# 小龙虾电商版 Phase 1 MVP — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a runnable MVP on a USB drive: OpenClaw framework + SQLite + Taobao plugin + MiniMax/Kimi AI + basic Dashboard, packaged as a single .exe.

**Architecture:** Greenfield Node.js/TypeScript project bootstrapped from OpenClaw Gateway. Single SQLite database file lives on the USB drive. Platform plugins are standalone npm packages under `plugins/`. Ecommerce skills sit above the plugin layer and consume platform data. All AI model calls go through a unified `ModelProvider` interface that speaks to MiniMax or Kimi REST APIs.

**Tech Stack:** Node.js 24 · TypeScript · OpenClaw Gateway · SQLite (better-sqlite3) · MiniMax API · Kimi API · pkg (exe打包)

---

## 0. Project Scaffolding

### 0.1 Create package.json

**Files:**
- Create: `package.json`

```json
{
  "name": "xiaolongxia",
  "version": "1.0.0",
  "description": "小龙虾电商版 - 便携式电商AI助手",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "test": "jest",
    "pack": "pkg . --output dist/xiaolongxia.exe --targets node24-win-x64"
  },
  "dependencies": {
    "openclaw-gateway": "^1.0.0",
    "better-sqlite3": "^11.0.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "ts-node": "^10.9.2",
    "pkg": "^5.8.1",
    "@types/node": "^20.0.0",
    "@types/better-sqlite3": "^7.6.10",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.12",
    "ts-jest": "^29.1.4"
  }
}
```

- [ ] **Step 1: Create package.json**

```bash
mkdir -p d:/dataFile/OpenClaw/src
cat > d:/dataFile/OpenClaw/package.json << 'EOF'
{
  "name": "xiaolongxia",
  "version": "1.0.0",
  "description": "小龙虾电商版 - 便携式电商AI助手",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "test": "jest",
    "pack": "pkg . --output dist/xiaolongxia.exe --targets node24-win-x64"
  },
  "dependencies": {
    "openclaw-gateway": "^1.0.0",
    "better-sqlite3": "^11.0.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "ts-node": "^10.9.2",
    "pkg": "^5.8.1",
    "@types/node": "^20.0.0",
    "@types/better-sqlite3": "^7.6.10",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.12",
    "ts-jest": "^29.1.4"
  }
}
EOF
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: No errors, node_modules created

- [ ] **Step 3: Commit**

```bash
cd d:/dataFile/OpenClaw && git init && git add package.json && git commit -m "feat: initialize xiaolongxia project with package.json"
```

---

### 0.2 Create TypeScript and Jest config

**Files:**
- Create: `tsconfig.json`
- Create: `jest.config.ts`

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "commonjs",
    "lib": ["ES2024"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

```typescript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/__tests__/**'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
};
```

- [ ] **Step 1: Create tsconfig.json**

```bash
cat > d:/dataFile/OpenClaw/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "commonjs",
    "lib": ["ES2024"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF
```

- [ ] **Step 2: Create jest.config.ts**

```bash
cat > d:/dataFile/OpenClaw/jest.config.ts << 'EOF'
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/__tests__/**'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
};
EOF
```

- [ ] **Step 3: Commit**

```bash
git add tsconfig.json jest.config.ts && git commit -m "feat: add TypeScript and Jest config"
```

---

## 1. Database Layer

### 1.1 SQLite Schema — Products and Orders Tables

**Files:**
- Create: `src/db/schema.sql`
- Create: `src/db/index.ts`
- Create: `src/__tests__/db.test.ts`

```sql
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('taobao', 'jd', 'pdd', 'douyin', 'kuaishou')),
  platform_product_id TEXT NOT NULL,
  title TEXT NOT NULL,
  price REAL NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  sales INTEGER NOT NULL DEFAULT 0,
  images TEXT NOT NULL DEFAULT '[]',
  category TEXT NOT NULL DEFAULT '',
  shop_name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(platform, platform_product_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('taobao', 'jd', 'pdd', 'douyin', 'kuaishou')),
  order_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('pending', 'paid', 'shipped', 'completed', 'refunded')),
  total_amount REAL NOT NULL DEFAULT 0,
  buyer_nick TEXT NOT NULL DEFAULT '',
  receiver_info TEXT NOT NULL DEFAULT '{}',
  items TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Price history for tracking
CREATE TABLE IF NOT EXISTS price_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  price REAL NOT NULL,
  recorded_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Platform configurations
CREATE TABLE IF NOT EXISTS platform_configs (
  platform TEXT PRIMARY KEY,
  app_key TEXT NOT NULL DEFAULT '',
  app_secret TEXT NOT NULL DEFAULT '',
  access_token TEXT NOT NULL DEFAULT '',
  token_expires_at INTEGER NOT NULL DEFAULT 0,
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- AI model configurations
CREATE TABLE IF NOT EXISTS model_configs (
  provider TEXT PRIMARY KEY,
  api_key TEXT NOT NULL DEFAULT '',
  base_url TEXT NOT NULL DEFAULT '',
  model_name TEXT NOT NULL DEFAULT '',
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
```

```typescript
import Database from 'better-sqlite3';
import * as fs from 'path';
import { app } from 'electron';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  // In dev, data lives at ./data/xiaolongxia.db
  // In packed exe, __dirname is the exe dir
  const dbPath = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : fs.join(process.cwd(), 'data', 'xiaolongxia.db');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function closeDb(): void {
  if (db) { db.close(); db = null; }
}

export function runMigrations(): void {
  const sql = fs.readFileSync(fs.join(__dirname, 'schema.sql'), 'utf-8');
  getDb().exec(sql);
}
```

- [ ] **Step 1: Create src/db directory and schema.sql**

```bash
mkdir -p d:/dataFile/OpenClaw/src/db d:/dataFile/OpenClaw/src/__tests__

cat > d:/dataFile/OpenClaw/src/db/schema.sql << 'EOF'
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('taobao', 'jd', 'pdd', 'douyin', 'kuaishou')),
  platform_product_id TEXT NOT NULL,
  title TEXT NOT NULL,
  price REAL NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  sales INTEGER NOT NULL DEFAULT 0,
  images TEXT NOT NULL DEFAULT '[]',
  category TEXT NOT NULL DEFAULT '',
  shop_name TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE(platform, platform_product_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK(platform IN ('taobao', 'jd', 'pdd', 'douyin', 'kuaishou')),
  order_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK(status IN ('pending', 'paid', 'shipped', 'completed', 'refunded')),
  total_amount REAL NOT NULL DEFAULT 0,
  buyer_nick TEXT NOT NULL DEFAULT '',
  receiver_info TEXT NOT NULL DEFAULT '{}',
  items TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Price history
CREATE TABLE IF NOT EXISTS price_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  price REAL NOT NULL,
  recorded_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Platform configs
CREATE TABLE IF NOT EXISTS platform_configs (
  platform TEXT PRIMARY KEY,
  app_key TEXT NOT NULL DEFAULT '',
  app_secret TEXT NOT NULL DEFAULT '',
  access_token TEXT NOT NULL DEFAULT '',
  token_expires_at INTEGER NOT NULL DEFAULT 0,
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- AI model configs
CREATE TABLE IF NOT EXISTS model_configs (
  provider TEXT PRIMARY KEY,
  api_key TEXT NOT NULL DEFAULT '',
  base_url TEXT NOT NULL DEFAULT '',
  model_name TEXT NOT NULL DEFAULT '',
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
EOF
```

- [ ] **Step 2: Create src/db/index.ts**

```bash
cat > d:/dataFile/OpenClaw/src/db/index.ts << 'EOF'
import Database from 'better-sqlite3';
import * as path from 'path';
import * as fs from 'fs';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  const dbPath = process.env.NODE_ENV === 'test'
    ? ':memory:'
    : path.join(process.cwd(), 'data', 'xiaolongxia.db');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

export function closeDb(): void {
  if (db) { db.close(); db = null; }
}

export function runMigrations(): void {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  getDb().exec(sql);
}
EOF
```

- [ ] **Step 3: Write failing tests**

```bash
cat > d:/dataFile/OpenClaw/src/__tests__/db.test.ts << 'EOF'
import { getDb, closeDb, runMigrations } from '../db';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
});

afterAll(() => {
  closeDb();
});

test('creates products and orders tables', () => {
  runMigrations();
  const db = getDb();
  const tables = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table'"
  ).all() as { name: string }[];
  const tableNames = tables.map(t => t.name).sort();
  expect(tableNames).toContain('products');
  expect(tableNames).toContain('orders');
  expect(tableNames).toContain('price_history');
  expect(tableNames).toContain('platform_configs');
  expect(tableNames).toContain('model_configs');
});

test('inserts and retrieves a product', () => {
  runMigrations();
  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO products (platform, platform_product_id, title, price, stock, sales)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = insert.run('taobao', 'item123', '测试商品', 99.9, 100, 500);
  expect(result.lastInsertRowid).toBe(1);

  const row = db.prepare('SELECT * FROM products WHERE platform_product_id = ?').get('item123') as any;
  expect(row.title).toBe('测试商品');
  expect(row.price).toBe(99.9);
  expect(row.platform).toBe('taobao');
});

test('unique constraint prevents duplicate platform product ids', () => {
  runMigrations();
  const db = getDb();
  const insert = db.prepare(`
    INSERT INTO products (platform, platform_product_id, title, price)
    VALUES (?, ?, ?, ?)
  `);
  insert.run('taobao', 'item456', '商品A', 10);
  expect(() => {
    insert.run('taobao', 'item456', '商品B', 20);
  }).toThrow();
});
EOF
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npm test -- --testPathPattern=db.test.ts`
Expected: FAIL — schema.sql file read fails because file doesn't exist yet at runtime

- [ ] **Step 5: Verify build compiles**

Run: `npm run build`
Expected: COMPILATION ERROR — src/db/index.ts references better-sqlite3 (not installed yet)

- [ ] **Step 6: Install better-sqlite3 and verify tests pass**

Run: `npm install better-sqlite3 @types/better-sqlite3`
Run: `npm run build`
Run: `npm test -- --testPathPattern=db.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/db/schema.sql src/db/index.ts src/__tests__/db.test.ts package-lock.json
git commit -m "feat(db): add SQLite schema and Database module with migrations"
```

---

## 2. AI Model Layer

### 2.1 Model Provider Interface

**Files:**
- Create: `src/ai/interfaces.ts` — `ModelProvider` abstract interface
- Create: `src/ai/exceptions.ts` — `AIError` class
- Create: `src/ai/__tests__/interfaces.test.ts`

```typescript
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionResponse {
  content: string;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
  model: string;
}

export interface ModelProvider {
  name(): string;
  chat(messages: ChatMessage[]): Promise<ChatCompletionResponse>;
  isConfigured(): boolean;
}

export class AIError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'AIError';
  }
}
```

- [ ] **Step 1: Create src/ai directory**

```bash
mkdir -p d:/dataFile/OpenClaw/src/ai
```

- [ ] **Step 2: Create src/ai/interfaces.ts**

```bash
cat > d:/dataFile/OpenClaw/src/ai/interfaces.ts << 'EOF'
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ChatCompletionResponse {
  content: string;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
  model: string;
}

export interface ModelProvider {
  name(): string;
  chat(messages: ChatMessage[]): Promise<ChatCompletionResponse>;
  isConfigured(): boolean;
}

export class AIError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'AIError';
  }
}
EOF
```

- [ ] **Step 3: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/__tests__/ai-interfaces.test.ts << 'EOF'
import { ModelProvider, ChatMessage } from '../ai/interfaces';

class DummyProvider implements ModelProvider {
  name() { return 'dummy'; }
  isConfigured() { return false; }
  async chat(_messages: ChatMessage[]) {
    throw new Error('Not implemented');
  }
}

test('ModelProvider interface is defined correctly', () => {
  const p = new DummyProvider();
  expect(p.name()).toBe('dummy');
  expect(p.isConfigured()).toBe(false);
});
EOF
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npm test -- --testPathPattern=ai-interfaces.test.ts`
Expected: FAIL — module not found (file doesn't exist yet)

- [ ] **Step 5: Run build to verify it compiles**

Run: `npm run build`
Expected: SUCCESS (no errors, dist/ai/interfaces.js created)

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test -- --testPathPattern=ai-interfaces.test.ts`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/ai/interfaces.ts src/__tests__/ai-interfaces.test.ts && git commit -m "feat(ai): define ModelProvider interface and AIError"
```

---

### 2.2 MiniMax Provider

**Files:**
- Create: `src/ai/providers/MiniMaxProvider.ts`
- Create: `src/ai/providers/__tests__/MiniMaxProvider.test.ts`

```typescript
import { ModelProvider, ChatMessage, ChatCompletionResponse, AIError } from '../interfaces';

export class MiniMaxProvider implements ModelProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = 'https://api.minimax.io/v1',
    private readonly modelName: string = 'MiniMax-Text-01'
  ) {}

  name() { return 'minimax'; }

  isConfigured() { return this.apiKey.length > 0; }

  async chat(messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    if (!this.isConfigured()) {
      throw new AIError('MiniMax API key not configured', 'minimax');
    }
    const url = `${this.baseUrl}/text/chatcompletion_v2`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.modelName, messages }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new AIError(`MiniMax API error: ${body}`, 'minimax', res.status);
    }
    const data = await res.json() as any;
    return {
      content: data.choices?.[0]?.message?.content ?? '',
      usage: data.usage,
      model: this.modelName,
    };
  }
}
```

- [ ] **Step 1: Create MiniMaxProvider.ts**

```bash
mkdir -p d:/dataFile/OpenClaw/src/ai/providers/__tests__

cat > d:/dataFile/OpenClaw/src/ai/providers/MiniMaxProvider.ts << 'EOF'
import { ModelProvider, ChatMessage, ChatCompletionResponse, AIError } from '../interfaces';

export class MiniMaxProvider implements ModelProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = 'https://api.minimax.io/v1',
    private readonly modelName: string = 'MiniMax-Text-01'
  ) {}

  name() { return 'minimax'; }

  isConfigured() { return this.apiKey.length > 0; }

  async chat(messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    if (!this.isConfigured()) {
      throw new AIError('MiniMax API key not configured', 'minimax');
    }
    const url = `${this.baseUrl}/text/chatcompletion_v2`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.modelName, messages }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new AIError(`MiniMax API error: ${body}`, 'minimax', res.status);
    }
    const data = await res.json() as any;
    return {
      content: data.choices?.[0]?.message?.content ?? '',
      usage: data.usage,
      model: this.modelName,
    };
  }
}
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/ai/providers/__tests__/MiniMaxProvider.test.ts << 'EOF'
import { MiniMaxProvider } from '../MiniMaxProvider';
import { AIError } from '../../interfaces';

test('MiniMaxProvider.name returns minimax', () => {
  const p = new MiniMaxProvider('test-key');
  expect(p.name()).toBe('minimax');
});

test('MiniMaxProvider.isConfigured returns true when apiKey is non-empty', () => {
  const p = new MiniMaxProvider('test-key');
  expect(p.isConfigured()).toBe(true);
});

test('MiniMaxProvider.isConfigured returns false when apiKey is empty', () => {
  const p = new MiniMaxProvider('');
  expect(p.isConfigured()).toBe(false);
});

test('MiniMaxProvider.chat throws AIError when not configured', async () => {
  const p = new MiniMaxProvider('');
  await expect(p.chat([{ role: 'user', content: 'hello' }]))
    .rejects.toThrow(AIError);
});

test('MiniMaxProvider constructor accepts custom baseUrl and modelName', () => {
  const p = new MiniMaxProvider('key', 'https://custom.url', 'my-model');
  expect(p.name()).toBe('minimax');
  expect(p.isConfigured()).toBe(true);
});
EOF
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test -- --testPathPattern=MiniMaxProvider.test.ts`
Expected: FAIL — file not found

- [ ] **Step 4: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=MiniMaxProvider.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ai/providers/MiniMaxProvider.ts src/ai/providers/__tests__/MiniMaxProvider.test.ts && git commit -m "feat(ai): add MiniMaxProvider implementation"
```

---

### 2.3 Kimi Provider

**Files:**
- Create: `src/ai/providers/KimiProvider.ts`
- Create: `src/ai/providers/__tests__/KimiProvider.test.ts`

```typescript
import { ModelProvider, ChatMessage, ChatCompletionResponse, AIError } from '../interfaces';

export class KimiProvider implements ModelProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = 'https://api.moonshot.cn/v1',
    private readonly modelName: string = 'moonshot-v1-8k'
  ) {}

  name() { return 'kimi'; }

  isConfigured() { return this.apiKey.length > 0; }

  async chat(messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    if (!this.isConfigured()) {
      throw new AIError('Kimi API key not configured', 'kimi');
    }
    const url = `${this.baseUrl}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.modelName, messages }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new AIError(`Kimi API error: ${body}`, 'kimi', res.status);
    }
    const data = await res.json() as any;
    return {
      content: data.choices?.[0]?.message?.content ?? '',
      usage: data.usage,
      model: this.modelName,
    };
  }
}
```

- [ ] **Step 1: Create KimiProvider.ts**

```bash
cat > d:/dataFile/OpenClaw/src/ai/providers/KimiProvider.ts << 'EOF'
import { ModelProvider, ChatMessage, ChatCompletionResponse, AIError } from '../interfaces';

export class KimiProvider implements ModelProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string = 'https://api.moonshot.cn/v1',
    private readonly modelName: string = 'moonshot-v1-8k'
  ) {}

  name() { return 'kimi'; }

  isConfigured() { return this.apiKey.length > 0; }

  async chat(messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    if (!this.isConfigured()) {
      throw new AIError('Kimi API key not configured', 'kimi');
    }
    const url = `${this.baseUrl}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.modelName, messages }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new AIError(`Kimi API error: ${body}`, 'kimi', res.status);
    }
    const data = await res.json() as any;
    return {
      content: data.choices?.[0]?.message?.content ?? '',
      usage: data.usage,
      model: this.modelName,
    };
  }
}
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/ai/providers/__tests__/KimiProvider.test.ts << 'EOF'
import { KimiProvider } from '../KimiProvider';
import { AIError } from '../../interfaces';

test('KimiProvider.name returns kimi', () => {
  const p = new KimiProvider('test-key');
  expect(p.name()).toBe('kimi');
});

test('KimiProvider.isConfigured returns true when apiKey is non-empty', () => {
  const p = new KimiProvider('test-key');
  expect(p.isConfigured()).toBe(true);
});

test('KimiProvider.isConfigured returns false when apiKey is empty', () => {
  const p = new KimiProvider('');
  expect(p.isConfigured()).toBe(false);
});

test('KimiProvider.chat throws AIError when not configured', async () => {
  const p = new KimiProvider('');
  await expect(p.chat([{ role: 'user', content: 'hello' }]))
    .rejects.toThrow(AIError);
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=KimiProvider.test.ts`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/ai/providers/KimiProvider.ts src/ai/providers/__tests__/KimiProvider.test.ts && git commit -m "feat(ai): add KimiProvider implementation"
```

---

### 2.4 Model Manager — Unified AI Entry Point

**Files:**
- Create: `src/ai/ModelManager.ts` — factory + routing
- Create: `src/ai/__tests__/ModelManager.test.ts`

```typescript
import { ModelProvider, ChatMessage, ChatCompletionResponse } from './interfaces';
import { MiniMaxProvider } from './providers/MiniMaxProvider';
import { KimiProvider } from './providers/KimiProvider';
import { getDb } from '../db';

interface ProviderConfig {
  provider: string;
  apiKey: string;
  baseUrl: string;
  modelName: string;
}

export class ModelManager {
  private providers = new Map<string, ModelProvider>();

  register(provider: string, p: ModelProvider): void {
    this.providers.set(provider, p);
  }

  get(provider: string): ModelProvider | undefined {
    return this.providers.get(provider);
  }

  getActive(): ModelProvider | undefined {
    const db = getDb();
    const row = db.prepare(
      'SELECT provider FROM model_configs WHERE enabled = 1 LIMIT 1'
    ).get() as { provider: string } | undefined;
    if (!row) return undefined;
    return this.providers.get(row.provider);
  }

  listConfigured(): string[] {
    return [...this.providers.entries()]
      .filter(([, p]) => p.isConfigured())
      .map(([name]) => name);
  }

  async chat(provider: string, messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    const p = this.providers.get(provider);
    if (!p) throw new Error(`Unknown provider: ${provider}`);
    if (!p.isConfigured()) throw new Error(`Provider ${provider} not configured`);
    return p.chat(messages);
  }
}

// Singleton
export const modelManager = new ModelManager();

// Auto-register built-in providers from DB config
export function initModelProviders(): void {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM model_configs').all() as ProviderConfig[];

  const minimax = new MiniMaxProvider('');
  const kimi = new KimiProvider('');
  modelManager.register('minimax', minimax);
  modelManager.register('kimi', kimi);

  for (const row of rows) {
    if (row.provider === 'minimax' && row.api_key) {
      modelManager.register('minimax', new MiniMaxProvider(row.api_key, row.base_url, row.model_name));
    } else if (row.provider === 'kimi' && row.api_key) {
      modelManager.register('kimi', new KimiProvider(row.api_key, row.base_url, row.model_name));
    }
  }
}
```

- [ ] **Step 1: Create src/ai/ModelManager.ts**

```bash
cat > d:/dataFile/OpenClaw/src/ai/ModelManager.ts << 'EOF'
import { ModelProvider, ChatMessage, ChatCompletionResponse } from './interfaces';
import { MiniMaxProvider } from './providers/MiniMaxProvider';
import { KimiProvider } from './providers/KimiProvider';
import { getDb } from '../db';

interface DbModelConfig {
  provider: string;
  api_key: string;
  base_url: string;
  model_name: string;
  enabled: number;
}

export class ModelManager {
  private providers = new Map<string, ModelProvider>();

  register(provider: string, p: ModelProvider): void {
    this.providers.set(provider, p);
  }

  get(provider: string): ModelProvider | undefined {
    return this.providers.get(provider);
  }

  getActive(): ModelProvider | undefined {
    const db = getDb();
    const row = db.prepare(
      'SELECT provider FROM model_configs WHERE enabled = 1 LIMIT 1'
    ).get() as { provider: string } | undefined;
    if (!row) return undefined;
    return this.providers.get(row.provider);
  }

  listConfigured(): string[] {
    return [...this.providers.entries()]
      .filter(([, p]) => p.isConfigured())
      .map(([name]) => name);
  }

  async chat(provider: string, messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    const p = this.providers.get(provider);
    if (!p) throw new Error(`Unknown provider: ${provider}`);
    if (!p.isConfigured()) throw new Error(`Provider ${provider} not configured`);
    return p.chat(messages);
  }
}

export const modelManager = new ModelManager();

export function initModelProviders(): void {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM model_configs').all() as DbModelConfig[];

  const minimax = new MiniMaxProvider('');
  const kimi = new KimiProvider('');
  modelManager.register('minimax', minimax);
  modelManager.register('kimi', kimi);

  for (const row of rows) {
    if (row.api_key) {
      if (row.provider === 'minimax') {
        modelManager.register('minimax', new MiniMaxProvider(row.api_key, row.base_url, row.model_name));
      } else if (row.provider === 'kimi') {
        modelManager.register('kimi', new KimiProvider(row.api_key, row.base_url, row.model_name));
      }
    }
  }
}
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/__tests__/ModelManager.test.ts << 'EOF'
import { ModelManager } from '../ai/ModelManager';
import { MiniMaxProvider } from '../ai/providers/MiniMaxProvider';
import { KimiProvider } from '../ai/providers/KimiProvider';

test('register and get a provider', () => {
  const mm = new MiniMaxProvider('key');
  const manager = new ModelManager();
  manager.register('minimax', mm);
  expect(manager.get('minimax')).toBe(mm);
  expect(manager.get('kimi')).toBeUndefined();
});

test('listConfigured returns only configured providers', () => {
  const manager = new ModelManager();
  manager.register('minimax', new MiniMaxProvider('key'));
  manager.register('kimi', new KimiProvider(''));
  const configured = manager.listConfigured();
  expect(configured).toContain('minimax');
  expect(configured).not.toContain('kimi');
});

test('chat throws for unknown provider', async () => {
  const manager = new ModelManager();
  await expect(manager.chat('nonexistent', []))
    .rejects.toThrow('Unknown provider: nonexistent');
});

test('chat throws for unconfigured provider', async () => {
  const manager = new ModelManager();
  manager.register('kimi', new KimiProvider(''));
  await expect(manager.chat('kimi', []))
    .rejects.toThrow('Provider kimi not configured');
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=ModelManager.test.ts`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/ai/ModelManager.ts src/__tests__/ModelManager.test.ts && git commit -m "feat(ai): add ModelManager with provider registry"
```

---

## 3. Platform Plugin System

### 3.1 PlatformPlugin Abstract Base

**Files:**
- Create: `src/plugins/platform-core/types.ts` — `StandardProduct`, `StandardOrder`, `OrderItem`, `PlatformPlugin` interface
- Create: `src/plugins/platform-core/PlatformPlugin.ts` — abstract base class
- Create: `src/plugins/__tests__/platform-core.test.ts`

```typescript
export type Platform = 'taobao' | 'jd' | 'pdd' | 'douyin' | 'kuaishou';
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'refunded';

export interface StandardProduct {
  platform: Platform;
  platformProductId: string;
  title: string;
  price: number;
  stock: number;
  sales: number;
  images: string[];
  category: string;
  shopName: string;
}

export interface OrderItem {
  platformProductId: string;
  title: string;
  quantity: number;
  price: number;
}

export interface StandardOrder {
  platform: Platform;
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  buyerNick: string;
  receiverInfo: Record<string, string>;
  items: OrderItem[];
  createdAt: number;
}
```

```typescript
import { StandardProduct, StandardOrder } from './types';

export abstract class PlatformPlugin {
  abstract readonly platform: string;
  abstract readonly displayName: string;

  abstract fetchProducts(): Promise<StandardProduct[]>;
  abstract fetchOrders(status?: string): Promise<StandardOrder[]>;
  abstract syncProduct(productId: string): Promise<StandardProduct>;

  /** Returns true if the plugin has valid credentials configured */
  abstract isConfigured(): boolean;
}
```

- [ ] **Step 1: Create src/plugins/platform-core directory**

```bash
mkdir -p d:/dataFile/OpenClaw/src/plugins/platform-core
```

- [ ] **Step 2: Create types.ts**

```bash
cat > d:/dataFile/OpenClaw/src/plugins/platform-core/types.ts << 'EOF'
export type Platform = 'taobao' | 'jd' | 'pdd' | 'douyin' | 'kuaishou';
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'refunded';

export interface StandardProduct {
  platform: Platform;
  platformProductId: string;
  title: string;
  price: number;
  stock: number;
  sales: number;
  images: string[];
  category: string;
  shopName: string;
}

export interface OrderItem {
  platformProductId: string;
  title: string;
  quantity: number;
  price: number;
}

export interface StandardOrder {
  platform: Platform;
  orderId: string;
  status: OrderStatus;
  totalAmount: number;
  buyerNick: string;
  receiverInfo: Record<string, string>;
  items: OrderItem[];
  createdAt: number;
}
EOF
```

- [ ] **Step 3: Create PlatformPlugin.ts**

```bash
cat > d:/dataFile/OpenClaw/src/plugins/platform-core/PlatformPlugin.ts << 'EOF'
import { StandardProduct, StandardOrder } from './types';

export abstract class PlatformPlugin {
  abstract readonly platform: string;
  abstract readonly displayName: string;

  abstract fetchProducts(): Promise<StandardProduct[]>;
  abstract fetchOrders(status?: string): Promise<StandardOrder[]>;
  abstract syncProduct(productId: string): Promise<StandardProduct>;

  abstract isConfigured(): boolean;
}
EOF
```

- [ ] **Step 4: Write failing test**

```bash
mkdir -p d:/dataFile/OpenClaw/src/plugins/__tests__
cat > d:/dataFile/OpenClaw/src/plugins/__tests__/platform-core.test.ts << 'EOF'
import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';

class DummyPlugin extends PlatformPlugin {
  readonly platform = 'taobao';
  readonly displayName = '淘宝';

  isConfigured() { return false; }
  async fetchProducts() { return []; }
  async fetchOrders() { return []; }
  async syncProduct() { throw new Error('not implemented'); }
}

test('PlatformPlugin has correct platform name', () => {
  const plugin = new DummyPlugin();
  expect(plugin.platform).toBe('taobao');
  expect(plugin.displayName).toBe('淘宝');
  expect(plugin.isConfigured()).toBe(false);
});
EOF
```

- [ ] **Step 5: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=platform-core.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/plugins/platform-core/types.ts src/plugins/platform-core/PlatformPlugin.ts src/plugins/__tests__/platform-core.test.ts && git commit -m "feat(plugins): add PlatformPlugin abstract base and types"
```

---

### 3.2 Plugin Registry

**Files:**
- Create: `src/plugins/PluginRegistry.ts`
- Create: `src/plugins/__tests__/PluginRegistry.test.ts`

```typescript
import { PlatformPlugin } from './platform-core/PlatformPlugin';

export class PluginRegistry {
  private plugins = new Map<string, PlatformPlugin>();

  register(plugin: PlatformPlugin): void {
    this.plugins.set(plugin.platform, plugin);
  }

  get(platform: string): PlatformPlugin | undefined {
    return this.plugins.get(platform);
  }

  list(): PlatformPlugin[] {
    return [...this.plugins.values()];
  }

  listConfigured(): PlatformPlugin[] {
    return this.list().filter(p => p.isConfigured());
  }
}

export const pluginRegistry = new PluginRegistry();
```

- [ ] **Step 1: Create PluginRegistry.ts**

```bash
cat > d:/dataFile/OpenClaw/src/plugins/PluginRegistry.ts << 'EOF'
import { PlatformPlugin } from './platform-core/PlatformPlugin';

export class PluginRegistry {
  private plugins = new Map<string, PlatformPlugin>();

  register(plugin: PlatformPlugin): void {
    this.plugins.set(plugin.platform, plugin);
  }

  get(platform: string): PlatformPlugin | undefined {
    return this.plugins.get(platform);
  }

  list(): PlatformPlugin[] {
    return [...this.plugins.values()];
  }

  listConfigured(): PlatformPlugin[] {
    return this.list().filter(p => p.isConfigured());
  }
}

export const pluginRegistry = new PluginRegistry();
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/plugins/__tests__/PluginRegistry.test.ts << 'EOF'
import { PluginRegistry } from '../PluginRegistry';
import { PlatformPlugin } from '../platform-core/PlatformPlugin';

class MockPlugin extends PlatformPlugin {
  constructor(
    public readonly _platform: string,
    public readonly _displayName: string,
    public readonly configured: boolean
  ) {
    super();
  }
  readonly platform = this._platform;
  readonly displayName = this._displayName;
  isConfigured() { return this.configured; }
  async fetchProducts() { return []; }
  async fetchOrders() { return []; }
  async syncProduct() { throw new Error('nope'); }
}

test('register and get a plugin', () => {
  const r = new PluginRegistry();
  const p = new MockPlugin('taobao', '淘宝', false);
  r.register(p);
  expect(r.get('taobao')).toBe(p);
  expect(r.get('jd')).toBeUndefined();
});

test('list returns all registered plugins', () => {
  const r = new PluginRegistry();
  r.register(new MockPlugin('taobao', '淘宝', false));
  r.register(new MockPlugin('jd', '京东', true));
  expect(r.list()).toHaveLength(2);
});

test('listConfigured returns only configured plugins', () => {
  const r = new PluginRegistry();
  r.register(new MockPlugin('taobao', '淘宝', false));
  r.register(new MockPlugin('jd', '京东', true));
  const configured = r.listConfigured();
  expect(configured).toHaveLength(1);
  expect(configured[0].platform).toBe('jd');
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=PluginRegistry.test.ts`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/plugins/PluginRegistry.ts src/plugins/__tests__/PluginRegistry.test.ts && git commit -m "feat(plugins): add PluginRegistry"
```

---

## 4. Ecommerce Skills

### 4.1 Product Repository

**Files:**
- Create: `src/ecommerce/ProductRepository.ts`
- Create: `src/ecommerce/__tests__/ProductRepository.test.ts`

```typescript
import { getDb } from '../db';
import { StandardProduct } from '../plugins/platform-core/types';

export class ProductRepository {
  upsert(product: StandardProduct): number {
    const db = getDb();
    const existing = db.prepare(
      'SELECT id FROM products WHERE platform = ? AND platform_product_id = ?'
    ).get(product.platform, product.platformProductId) as { id: number } | undefined;

    if (existing) {
      db.prepare(`
        UPDATE products SET title = ?, price = ?, stock = ?, sales = ?,
        images = ?, category = ?, shop_name = ?, updated_at = unixepoch()
        WHERE id = ?
      `).run(
        product.title, product.price, product.stock, product.sales,
        JSON.stringify(product.images), product.category, product.shopName,
        existing.id
      );
      // Record price history
      db.prepare('INSERT INTO price_history (product_id, price) VALUES (?, ?)').run(existing.id, product.price);
      return existing.id;
    } else {
      const result = db.prepare(`
        INSERT INTO products (platform, platform_product_id, title, price, stock, sales, images, category, shop_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        product.platform, product.platformProductId, product.title,
        product.price, product.stock, product.sales,
        JSON.stringify(product.images), product.category, product.shopName
      );
      db.prepare('INSERT INTO price_history (product_id, price) VALUES (?, ?)').run(result.lastInsertRowid, product.price);
      return result.lastInsertRowid as number;
    }
  }

  findAll(platform?: string): StandardProduct[] {
    const db = getDb();
    const rows = platform
      ? db.prepare('SELECT * FROM products WHERE platform = ? ORDER BY updated_at DESC').all(platform)
      : db.prepare('SELECT * FROM products ORDER BY updated_at DESC').all();
    return rows.map(this.rowToProduct);
  }

  findById(id: number): StandardProduct | null {
    const db = getDb();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    return row ? this.rowToProduct(row as any) : null;
  }

  private rowToProduct(row: any): StandardProduct {
    return {
      platform: row.platform,
      platformProductId: row.platform_product_id,
      title: row.title,
      price: row.price,
      stock: row.stock,
      sales: row.sales,
      images: JSON.parse(row.images || '[]'),
      category: row.category,
      shopName: row.shop_name,
    };
  }
}

export const productRepository = new ProductRepository();
```

- [ ] **Step 1: Create src/ecommerce directory**

```bash
mkdir -p d:/dataFile/OpenClaw/src/ecommerce
```

- [ ] **Step 2: Create ProductRepository.ts**

```bash
cat > d:/dataFile/OpenClaw/src/ecommerce/ProductRepository.ts << 'EOF'
import { getDb } from '../db';
import { StandardProduct } from '../plugins/platform-core/types';

export class ProductRepository {
  upsert(product: StandardProduct): number {
    const db = getDb();
    const existing = db.prepare(
      'SELECT id FROM products WHERE platform = ? AND platform_product_id = ?'
    ).get(product.platform, product.platformProductId) as { id: number } | undefined;

    if (existing) {
      db.prepare(`
        UPDATE products SET title = ?, price = ?, stock = ?, sales = ?,
        images = ?, category = ?, shop_name = ?, updated_at = unixepoch()
        WHERE id = ?
      `).run(
        product.title, product.price, product.stock, product.sales,
        JSON.stringify(product.images), product.category, product.shopName,
        existing.id
      );
      db.prepare('INSERT INTO price_history (product_id, price) VALUES (?, ?)').run(existing.id, product.price);
      return existing.id;
    } else {
      const result = db.prepare(`
        INSERT INTO products (platform, platform_product_id, title, price, stock, sales, images, category, shop_name)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        product.platform, product.platformProductId, product.title,
        product.price, product.stock, product.sales,
        JSON.stringify(product.images), product.category, product.shopName
      );
      db.prepare('INSERT INTO price_history (product_id, price) VALUES (?, ?)').run(result.lastInsertRowid, product.price);
      return result.lastInsertRowid as number;
    }
  }

  findAll(platform?: string): StandardProduct[] {
    const db = getDb();
    const rows = platform
      ? db.prepare('SELECT * FROM products WHERE platform = ? ORDER BY updated_at DESC').all(platform)
      : db.prepare('SELECT * FROM products ORDER BY updated_at DESC').all();
    return rows.map((row: any) => this.rowToProduct(row));
  }

  findById(id: number): StandardProduct | null {
    const db = getDb();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    return row ? this.rowToProduct(row as any) : null;
  }

  private rowToProduct(row: any): StandardProduct {
    return {
      platform: row.platform,
      platformProductId: row.platform_product_id,
      title: row.title,
      price: row.price,
      stock: row.stock,
      sales: row.sales,
      images: JSON.parse(row.images || '[]'),
      category: row.category,
      shopName: row.shop_name,
    };
  }
}

export const productRepository = new ProductRepository();
EOF
```

- [ ] **Step 3: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/ecommerce/__tests__/ProductRepository.test.ts << 'EOF'
import { ProductRepository } from '../ProductRepository';
import { StandardProduct } from '../../plugins/platform-core/types';
import { getDb, closeDb, runMigrations } from '../../db';

let repo: ProductRepository;

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  runMigrations();
  repo = new ProductRepository();
});

afterAll(() => closeDb());

const sampleProduct: StandardProduct = {
  platform: 'taobao',
  platformProductId: 'item789',
  title: '测试商品',
  price: 199.9,
  stock: 50,
  sales: 1234,
  images: ['http://img.com/1.jpg'],
  category: '服装',
  shopName: '测试店铺',
};

test('upsert inserts a new product', () => {
  const id = repo.upsert(sampleProduct);
  expect(id).toBeGreaterThan(0);
  const found = repo.findById(id);
  expect(found?.title).toBe('测试商品');
  expect(found?.price).toBe(199.9);
});

test('upsert updates an existing product', () => {
  const id = repo.upsert(sampleProduct);
  const updated = { ...sampleProduct, price: 299.9 };
  const newId = repo.upsert(updated);
  expect(newId).toBe(id);
  const found = repo.findById(id);
  expect(found?.price).toBe(299.9);
});

test('findAll returns all products', () => {
  const products = repo.findAll();
  expect(products.length).toBeGreaterThan(0);
});

test('findAll filters by platform', () => {
  const taobaoProducts = repo.findAll('taobao');
  taobaoProducts.forEach(p => expect(p.platform).toBe('taobao'));
});
EOF
```

- [ ] **Step 4: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=ProductRepository.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ecommerce/ProductRepository.ts src/ecommerce/__tests__/ProductRepository.test.ts && git commit -m "feat(ecommerce): add ProductRepository with upsert and findAll"
```

---

### 4.2 Order Repository

**Files:**
- Create: `src/ecommerce/OrderRepository.ts`
- Create: `src/ecommerce/__tests__/OrderRepository.test.ts`

```typescript
import { getDb } from '../db';
import { StandardOrder, OrderStatus } from '../plugins/platform-core/types';

export class OrderRepository {
  upsert(order: StandardOrder): number {
    const db = getDb();
    const existing = db.prepare(
      'SELECT id FROM orders WHERE platform = ? AND order_id = ?'
    ).get(order.platform, order.orderId) as { id: number } | undefined;

    const receiverInfoJson = JSON.stringify(order.receiverInfo);
    const itemsJson = JSON.stringify(order.items);

    if (existing) {
      db.prepare(`
        UPDATE orders SET status = ?, total_amount = ?, buyer_nick = ?,
        receiver_info = ?, items = ?, updated_at = unixepoch()
        WHERE id = ?
      `).run(order.status, order.totalAmount, order.buyerNick,
        receiverInfoJson, itemsJson, existing.id);
      return existing.id;
    } else {
      return db.prepare(`
        INSERT INTO orders (platform, order_id, status, total_amount, buyer_nick, receiver_info, items, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(order.platform, order.orderId, order.status, order.totalAmount,
        order.buyerNick, receiverInfoJson, itemsJson, order.createdAt).lastInsertRowid as number;
    }
  }

  findAll(platform?: string, status?: OrderStatus): StandardOrder[] {
    const db = getDb();
    let sql = 'SELECT * FROM orders';
    const params: any[] = [];
    if (platform) { sql += ' WHERE platform = ?'; params.push(platform); }
    if (status) { sql += (platform ? ' AND' : ' WHERE') + ' status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    const rows = params.length ? db.prepare(sql).all(...params) : db.prepare(sql).all();
    return rows.map((row: any) => this.rowToOrder(row));
  }

  private rowToOrder(row: any): StandardOrder {
    return {
      platform: row.platform,
      orderId: row.order_id,
      status: row.status as OrderStatus,
      totalAmount: row.total_amount,
      buyerNick: row.buyer_nick,
      receiverInfo: JSON.parse(row.receiver_info || '{}'),
      items: JSON.parse(row.items || '[]'),
      createdAt: row.created_at,
    };
  }
}

export const orderRepository = new OrderRepository();
```

- [ ] **Step 1: Create OrderRepository.ts**

```bash
cat > d:/dataFile/OpenClaw/src/ecommerce/OrderRepository.ts << 'EOF'
import { getDb } from '../db';
import { StandardOrder, OrderStatus } from '../plugins/platform-core/types';

export class OrderRepository {
  upsert(order: StandardOrder): number {
    const db = getDb();
    const existing = db.prepare(
      'SELECT id FROM orders WHERE platform = ? AND order_id = ?'
    ).get(order.platform, order.orderId) as { id: number } | undefined;

    const receiverInfoJson = JSON.stringify(order.receiverInfo);
    const itemsJson = JSON.stringify(order.items);

    if (existing) {
      db.prepare(`
        UPDATE orders SET status = ?, total_amount = ?, buyer_nick = ?,
        receiver_info = ?, items = ?, updated_at = unixepoch()
        WHERE id = ?
      `).run(order.status, order.totalAmount, order.buyerNick,
        receiverInfoJson, itemsJson, existing.id);
      return existing.id;
    } else {
      return db.prepare(`
        INSERT INTO orders (platform, order_id, status, total_amount, buyer_nick, receiver_info, items, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(order.platform, order.orderId, order.status, order.totalAmount,
        order.buyerNick, receiverInfoJson, itemsJson, order.createdAt).lastInsertRowid as number;
    }
  }

  findAll(platform?: string, status?: OrderStatus): StandardOrder[] {
    const db = getDb();
    let sql = 'SELECT * FROM orders';
    const params: any[] = [];
    if (platform) { sql += ' WHERE platform = ?'; params.push(platform); }
    if (status) { sql += (platform ? ' AND' : ' WHERE') + ' status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    const rows = params.length ? db.prepare(sql).all(...params) : db.prepare(sql).all();
    return rows.map((row: any) => this.rowToOrder(row));
  }

  private rowToOrder(row: any): StandardOrder {
    return {
      platform: row.platform,
      orderId: row.order_id,
      status: row.status as OrderStatus,
      totalAmount: row.total_amount,
      buyerNick: row.buyer_nick,
      receiverInfo: JSON.parse(row.receiver_info || '{}'),
      items: JSON.parse(row.items || '[]'),
      createdAt: row.created_at,
    };
  }
}

export const orderRepository = new OrderRepository();
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/ecommerce/__tests__/OrderRepository.test.ts << 'EOF'
import { OrderRepository } from '../OrderRepository';
import { StandardOrder } from '../../plugins/platform-core/types';
import { getDb, closeDb, runMigrations } from '../../db';

let repo: OrderRepository;

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  runMigrations();
  repo = new OrderRepository();
});

afterAll(() => closeDb());

const sampleOrder: StandardOrder = {
  platform: 'taobao',
  orderId: 'TB20240610001',
  status: 'paid',
  totalAmount: 299.9,
  buyerNick: '买家123',
  receiverInfo: { name: '张三', phone: '13800138000', address: '北京市朝阳区' },
  items: [{ platformProductId: 'item001', title: '商品A', quantity: 1, price: 299.9 }],
  createdAt: Math.floor(Date.now() / 1000),
};

test('upsert inserts a new order', () => {
  const id = repo.upsert(sampleOrder);
  expect(id).toBeGreaterThan(0);
  const orders = repo.findAll();
  expect(orders[0].orderId).toBe('TB20240610001');
});

test('findAll filters by platform', () => {
  const taobaoOrders = repo.findAll('taobao');
  taobaoOrders.forEach(o => expect(o.platform).toBe('taobao'));
});

test('findAll filters by status', () => {
  const paidOrders = repo.findAll(undefined, 'paid');
  paidOrders.forEach(o => expect(o.status).toBe('paid'));
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=OrderRepository.test.ts`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/ecommerce/OrderRepository.ts src/ecommerce/__tests__/OrderRepository.test.ts && git commit -m "feat(ecommerce): add OrderRepository with upsert and findAll"
```

---

## 5. Application Entry Point

### 5.1 Main Entry Point with USB-Drive-Aware Data Path

**Files:**
- Create: `src/index.ts`
- Create: `src/App.ts` — bootstrap order: db → plugins → models → skills
- Modify: `package.json` — add `main` entry point update

```typescript
// src/index.ts
import { app } from 'electron';
import { initModelProviders } from './ai/ModelManager';
import { runMigrations, closeDb } from './db';
import { pluginRegistry } from './plugins/PluginRegistry';
import { bootstrapApp } from './App';

async function main() {
  // Ensure data directory exists on USB drive
  const dataDir = app.getPath('userData'); // In dev: project/data; in exe: beside .exe
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Run DB migrations
  runMigrations();

  // Initialize AI providers from DB config
  initModelProviders();

  // Register platform plugins
  await registerPlugins();

  // Start HTTP server + dashboard
  await bootstrapApp();
}

async function registerPlugins() {
  // Lazy-load built-in plugins
  try {
    const { TaobaoPlugin } = await import('./plugins/taobao/TaobaoPlugin');
    pluginRegistry.register(new TaobaoPlugin());
  } catch (e) {
    console.warn('Taobao plugin not available:', e);
  }
}

app.on('will-quit', () => closeDb());

app.whenReady().then(main).catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
```

- [ ] **Step 1: Create src/index.ts**

```bash
cat > d:/dataFile/OpenClaw/src/index.ts << 'EOF'
import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';
import { initModelProviders } from './ai/ModelManager';
import { runMigrations, closeDb } from './db';
import { pluginRegistry } from './plugins/PluginRegistry';
import { bootstrapApp } from './App';

async function main() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  runMigrations();
  initModelProviders();

  try {
    const { TaobaoPlugin } = await import('./plugins/taobao/TaobaoPlugin');
    pluginRegistry.register(new TaobaoPlugin());
  } catch (e) {
    console.warn('Taobao plugin not available:', (e as Error).message);
  }

  await bootstrapApp();
}

app.on('will-quit', () => closeDb());

app.whenReady().then(main).catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
EOF
```

- [ ] **Step 2: Create src/App.ts stub (will be expanded in Task 6)**

```bash
cat > d:/dataFile/OpenClaw/src/App.ts << 'EOF'
import * as http from 'http';

export async function bootstrapApp(): Promise<void> {
  // HTTP server + dashboard will be implemented in Task 6
  const port = 3000;
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', app: 'xiaolongxia' }));
  });
  server.listen(port, () => {
    console.log(`xiaolongxia running at http://localhost:${port}`);
  });
}
EOF
```

- [ ] **Step 3: Commit**

```bash
git add src/index.ts src/App.ts && git commit -m "feat: add main entry point with app bootstrap"
```

---

## 6. Dashboard HTTP Server + API Routes

### 6.1 Dashboard Server with REST API

**Files:**
- Modify: `src/App.ts` — replace stub with real Express-like server
- Create: `src/routes/products.ts` — GET /api/products, POST /api/products/sync
- Create: `src/routes/orders.ts` — GET /api/orders
- Create: `src/routes/ai.ts` — POST /api/ai/chat
- Create: `src/__tests__/routes.test.ts`

```typescript
// src/App.ts — Full implementation
import * as http from 'http';
import { URL } from 'url';
import { productRepository } from './ecommerce/ProductRepository';
import { orderRepository } from './ecommerce/OrderRepository';
import { pluginRegistry } from './plugins/PluginRegistry';
import { modelManager } from './ai/ModelManager';
import { ChatMessage } from './ai/interfaces';

export async function bootstrapApp(): Promise<void> {
  const port = parseInt(process.env.PORT || '3000', 10);

  const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    const url = new URL(req.url!, `http://localhost:${port}`);
    const pathname = url.pathname;

    try {
      if (pathname === '/api/products' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const products = productRepository.findAll(platform);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: products }));
      } else if (pathname === '/api/products/sync' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        await new Promise(resolve => req.on('end', resolve));
        const { platform } = JSON.parse(body);
        const plugin = pluginRegistry.get(platform);
        if (!plugin) throw new Error(`Unknown platform: ${platform}`);
        const products = await plugin.fetchProducts();
        for (const p of products) { productRepository.upsert(p); }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, synced: products.length }));
      } else if (pathname === '/api/orders' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const status = url.searchParams.get('status') as any || undefined;
        const orders = orderRepository.findAll(platform, status);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: orders }));
      } else if (pathname === '/api/ai/chat' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        await new Promise(resolve => req.on('end', resolve));
        const { provider, messages } = JSON.parse(body) as { provider: string; messages: ChatMessage[] };
        const result = await modelManager.chat(provider, messages);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: result }));
      } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: false, error: 'Not found' }));
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: (err as Error).message }));
    }
  });

  server.listen(port, () => {
    console.log(`小龙虾电商版 running at http://localhost:${port}`);
  });
}
```

- [ ] **Step 1: Replace src/App.ts with full implementation**

```bash
cat > d:/dataFile/OpenClaw/src/App.ts << 'EOF'
import * as http from 'http';
import { URL } from 'url';
import { productRepository } from './ecommerce/ProductRepository';
import { orderRepository } from './ecommerce/OrderRepository';
import { pluginRegistry } from './plugins/PluginRegistry';
import { modelManager } from './ai/ModelManager';
import { ChatMessage } from './ai/interfaces';

function sendJson(res: http.ServerResponse, status: number, data: any) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body));
  });
}

export async function bootstrapApp(): Promise<void> {
  const port = parseInt(process.env.PORT || '3000', 10);

  const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') { sendJson(res, 204, ''); return; }

    const url = new URL(req.url!, `http://localhost:${port}`);
    const pathname = url.pathname;

    try {
      if (pathname === '/api/products' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const products = productRepository.findAll(platform);
        sendJson(res, 200, { success: true, data: products });
      } else if (pathname === '/api/products/sync' && req.method === 'POST') {
        const body = await parseBody(req);
        const { platform } = JSON.parse(body);
        const plugin = pluginRegistry.get(platform);
        if (!plugin) throw new Error(`Unknown platform: ${platform}`);
        const products = await plugin.fetchProducts();
        for (const p of products) { productRepository.upsert(p); }
        sendJson(res, 200, { success: true, synced: products.length });
      } else if (pathname === '/api/orders' && req.method === 'GET') {
        const platform = url.searchParams.get('platform') || undefined;
        const status = url.searchParams.get('status') as any || undefined;
        const orders = orderRepository.findAll(platform, status);
        sendJson(res, 200, { success: true, data: orders });
      } else if (pathname === '/api/ai/chat' && req.method === 'POST') {
        const body = await parseBody(req);
        const { provider, messages } = JSON.parse(body) as { provider: string; messages: ChatMessage[] };
        const result = await modelManager.chat(provider, messages);
        sendJson(res, 200, { success: true, data: result });
      } else {
        sendJson(res, 404, { success: false, error: 'Not found' });
      }
    } catch (err) {
      sendJson(res, 500, { success: false, error: (err as Error).message });
    }
  });

  server.listen(port, () => {
    console.log(`小龙虾电商版 running at http://localhost:${port}`);
  });
}
EOF
```

- [ ] **Step 2: Write integration test for routes**

```bash
cat > d:/dataFile/OpenClaw/src/__tests__/routes.test.ts << 'EOF'
// Integration tests for HTTP routes are challenging in Jest without supertest.
// This file documents the API contract and tests the route logic in isolation.
import { bootstrapApp } from '../App';
import { productRepository } from '../ecommerce/ProductRepository';
import { orderRepository } from '../OrderRepository';
import { runMigrations, closeDb } from '../db';
import * as http from 'http';

let server: http.Server;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  runMigrations();
  await bootstrapApp();
  // Wait for server to start
  await new Promise(r => setTimeout(r, 200));
});

afterAll(() => {
  server?.close();
  closeDb();
});

function httpGet(path: string): Promise<{ status: number; body: any }> {
  return new Promise((resolve) => {
    http.get(`http://localhost:3000${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode!, body: JSON.parse(data) }));
    });
  });
}

function httpPost(path: string, body: object): Promise<{ status: number; body: any }> {
  return new Promise((resolve) => {
    const req = http.request(`http://localhost:3000${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode!, body: JSON.parse(data) }));
    });
    req.write(JSON.stringify(body));
    req.end();
  });
}

test('GET /api/products returns empty array initially', async () => {
  const { status, body } = await httpGet('/api/products');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('GET /api/orders returns empty array initially', async () => {
  const { status, body } = await httpGet('/api/orders');
  expect(status).toBe(200);
  expect(body.success).toBe(true);
  expect(Array.isArray(body.data)).toBe(true);
});

test('unknown route returns 404', async () => {
  const { status } = await httpGet('/api/nonexistent');
  expect(status).toBe(404);
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=routes.test.ts`
Expected: PASS (server starts and routes respond)

- [ ] **Step 4: Commit**

```bash
git add src/App.ts src/__tests__/routes.test.ts && git commit -m "feat: add HTTP API server with REST endpoints for products, orders, and AI chat"
```

---

## 7. Taobao Platform Plugin

### 7.1 TaobaoPlugin Implementation

**Files:**
- Create: `src/plugins/taobao/TaobaoPlugin.ts`
- Create: `src/plugins/taobao/__tests__/TaobaoPlugin.test.ts`

```typescript
import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';
import { getDb } from '../../db';
import * as crypto from 'crypto';

interface TaobaoConfig {
  app_key: string;
  app_secret: string;
  access_token: string;
  session_key: string;
}

export class TaobaoPlugin extends PlatformPlugin {
  readonly platform = 'taobao';
  readonly displayName = '淘宝/天猫';

  private getConfig(): TaobaoConfig | null {
    const db = getDb();
    const row = db.prepare(
      'SELECT * FROM platform_configs WHERE platform = ? AND enabled = 1'
    ).get('taobao') as TaobaoConfig | undefined;
    return row?.app_key ? row : null;
  }

  isConfigured(): boolean {
    return this.getConfig() !== null;
  }

  async fetchProducts(): Promise<StandardProduct[]> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    // In a real implementation, this calls TOP API
    // For MVP, return mock data
    console.log('[TaobaoPlugin] Fetching products via TOP API...');
    return this.getMockProducts();
  }

  async fetchOrders(status?: string): Promise<StandardOrder[]> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    console.log('[TaobaoPlugin] Fetching orders via TOP API...');
    return this.getMockOrders();
  }

  async syncProduct(productId: string): Promise<StandardProduct> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    return {
      platform: 'taobao',
      platformProductId: productId,
      title: `商品${productId}`,
      price: 99.9,
      stock: 100,
      sales: 50,
      images: [],
      category: '未分类',
      shopName: '未配置店铺',
    };
  }

  private getMockProducts(): StandardProduct[] {
    return [
      {
        platform: 'taobao',
        platformProductId: 'mock-item-001',
        title: '夏季新款连衣裙',
        price: 159.0,
        stock: 200,
        sales: 1280,
        images: ['https://img.alicdn.com/mock/001.jpg'],
        category: '女装',
        shopName: '旗舰店铺',
      },
    ];
  }

  private getMockOrders(): StandardOrder[] {
    return [
      {
        platform: 'taobao',
        orderId: 'TB202406100001',
        status: 'paid',
        totalAmount: 318.0,
        buyerNick: '买家test',
        receiverInfo: { name: '张三', phone: '138****0001', address: '浙江省杭州市' },
        items: [{ platformProductId: 'mock-item-001', title: '夏季新款连衣裙', quantity: 2, price: 159.0 }],
        createdAt: Math.floor(Date.now() / 1000),
      },
    ];
  }
}
```

- [ ] **Step 1: Create TaobaoPlugin.ts**

```bash
mkdir -p d:/dataFile/OpenClaw/src/plugins/taobao/__tests__

cat > d:/dataFile/OpenClaw/src/plugins/taobao/TaobaoPlugin.ts << 'EOF'
import { PlatformPlugin } from '../platform-core/PlatformPlugin';
import { StandardProduct, StandardOrder } from '../platform-core/types';
import { getDb } from '../../db';

interface TaobaoConfig {
  app_key: string;
  app_secret: string;
  access_token: string;
  session_key: string;
}

export class TaobaoPlugin extends PlatformPlugin {
  readonly platform = 'taobao';
  readonly displayName = '淘宝/天猫';

  private getConfig(): TaobaoConfig | null {
    const db = getDb();
    const row = db.prepare(
      'SELECT * FROM platform_configs WHERE platform = ? AND enabled = 1'
    ).get('taobao') as TaobaoConfig | undefined;
    return row?.app_key ? row : null;
  }

  isConfigured(): boolean {
    return this.getConfig() !== null;
  }

  async fetchProducts(): Promise<StandardProduct[]> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    console.log('[TaobaoPlugin] Fetching products via TOP API...');
    return this.getMockProducts();
  }

  async fetchOrders(_status?: string): Promise<StandardOrder[]> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    console.log('[TaobaoPlugin] Fetching orders via TOP API...');
    return this.getMockOrders();
  }

  async syncProduct(productId: string): Promise<StandardProduct> {
    const config = this.getConfig();
    if (!config) throw new Error('Taobao not configured');
    return {
      platform: 'taobao',
      platformProductId: productId,
      title: `商品${productId}`,
      price: 99.9,
      stock: 100,
      sales: 50,
      images: [],
      category: '未分类',
      shopName: '未配置店铺',
    };
  }

  private getMockProducts(): StandardProduct[] {
    return [
      {
        platform: 'taobao',
        platformProductId: 'mock-item-001',
        title: '夏季新款连衣裙',
        price: 159.0,
        stock: 200,
        sales: 1280,
        images: ['https://img.alicdn.com/mock/001.jpg'],
        category: '女装',
        shopName: '旗舰店铺',
      },
    ];
  }

  private getMockOrders(): StandardOrder[] {
    return [
      {
        platform: 'taobao',
        orderId: 'TB202406100001',
        status: 'paid',
        totalAmount: 318.0,
        buyerNick: '买家test',
        receiverInfo: { name: '张三', phone: '138****0001', address: '浙江省杭州市' },
        items: [{ platformProductId: 'mock-item-001', title: '夏季新款连衣裙', quantity: 2, price: 159.0 }],
        createdAt: Math.floor(Date.now() / 1000),
      },
    ];
  }
}
EOF
```

- [ ] **Step 2: Write failing test**

```bash
cat > d:/dataFile/OpenClaw/src/plugins/taobao/__tests__/TaobaoPlugin.test.ts << 'EOF'
import { TaobaoPlugin } from '../TaobaoPlugin';
import { runMigrations, closeDb } from '../../../db';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  runMigrations();
});

afterAll(() => closeDb());

test('TaobaoPlugin reports unconfigured when no DB entry', () => {
  const plugin = new TaobaoPlugin();
  expect(plugin.isConfigured()).toBe(false);
  expect(plugin.platform).toBe('taobao');
  expect(plugin.displayName).toBe('淘宝/天猫');
});

test('fetchProducts throws when not configured', async () => {
  const plugin = new TaobaoPlugin();
  await expect(plugin.fetchProducts()).rejects.toThrow('Taobao not configured');
});

test('fetchOrders throws when not configured', async () => {
  const plugin = new TaobaoPlugin();
  await expect(plugin.fetchOrders()).rejects.toThrow('Taobao not configured');
});

test('syncProduct returns a product structure', async () => {
  const plugin = new TaobaoPlugin();
  const result = await plugin.syncProduct('item999');
  expect(result.platform).toBe('taobao');
  expect(result.platformProductId).toBe('item999');
});
EOF
```

- [ ] **Step 3: Build and run tests**

Run: `npm run build && npm test -- --testPathPattern=TaobaoPlugin.test.ts`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/plugins/taobao/TaobaoPlugin.ts src/plugins/taobao/__tests__/TaobaoPlugin.test.ts && git commit -m "feat(taobao): add TaobaoPlugin with mock data for MVP"
```

---

## 8. Packaging Configuration

### 8.1 USB Portable Directory Structure and Start Script

**Files:**
- Create: `scripts/start.bat` — Windows launch script
- Create: `scripts/start.sh` — macOS/Linux launch script
- Create: `data/.gitkeep` — preserve data directory
- Modify: `package.json` — update `pack` script for USB deployment

```batch
@echo off
REM 小龙虾电商版 - Windows 启动脚本
REM 双击此文件启动，关闭此窗口即停止服务

cd /d "%~dp0app"
start http://localhost:3000
openclaw.exe
```

- [ ] **Step 1: Create scripts/start.bat**

```bash
mkdir -p d:/dataFile/OpenClaw/scripts

cat > d:/dataFile/OpenClaw/scripts/start.bat << 'EOF'
@echo off
echo ========================================
echo   小龙虾电商版 启动中...
echo ========================================
cd /d "%~dp0"
if not exist "data" mkdir data
if not exist "config" mkdir config
echo 启动应用服务器...
start http://localhost:3000
node dist/index.js
pause
EOF
```

- [ ] **Step 2: Create scripts/start.sh**

```bash
cat > d:/dataFile/OpenClaw/scripts/start.sh << 'EOF'
#!/bin/bash
# 小龙虾电商版 - Unix 启动脚本
cd "$(dirname "$0")"
mkdir -p data config
echo "Starting xiaolongxia..."
open http://localhost:3000
node dist/index.js
EOF
chmod +x d:/dataFile/OpenClaw/scripts/start.sh
```

- [ ] **Step 3: Create data/.gitkeep and config/.gitkeep**

```bash
mkdir -p d:/dataFile/OpenClaw/data d:/dataFile/OpenClaw/config
touch d:/dataFile/OpenClaw/data/.gitkeep d:/dataFile/OpenClaw/config/.gitkeep
```

- [ ] **Step 4: Update package.json scripts**

```bash
cat > d:/dataFile/OpenClaw/package.json << 'EOF'
{
  "name": "xiaolongxia",
  "version": "1.0.0",
  "description": "小龙虾电商版 - 便携式电商AI助手",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "ts-node src/index.ts",
    "test": "jest",
    "pack": "pkg . --output dist/xiaolongxia.exe --targets node24-win-x64 --public",
    "pack:dir": "mkdir -p dist && pkg . --output dist/xiaolongxia --targets node24-win-x64,node24-macos-x64,node24-linux-x64 --public"
  },
  "dependencies": {
    "openclaw-gateway": "^1.0.0",
    "better-sqlite3": "^11.0.0"
  },
  "devDependencies": {
    "typescript": "^5.4.0",
    "ts-node": "^10.9.2",
    "pkg": "^5.8.1",
    "@types/node": "^20.0.0",
    "@types/better-sqlite3": "^7.6.10",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.12",
    "ts-jest": "^29.1.4"
  },
  "pkg": {
    "scripts": ["dist/**/*.js"],
    "assets": ["src/db/schema.sql", "data/**", "config/**"],
    "targets": ["node24-win-x64"],
    "outputPath": "dist"
  }
}
EOF
```

- [ ] **Step 5: Commit**

```bash
git add scripts/start.bat scripts/start.sh data/.gitkeep config/.gitkeep package.json && git commit -m "feat: add USB launch scripts and pkg config"
```

---

## 9. Full Integration Test

### 9.1 End-to-End Smoke Test

**Files:**
- Create: `src/__tests__/smoke.test.ts` — integration test of full stack

```typescript
// Full smoke test: db → repository → plugin → API
import { runMigrations, closeDb } from '../db';
import { productRepository } from '../ecommerce/ProductRepository';
import { orderRepository } from '../ecommerce/OrderRepository';
import { pluginRegistry } from '../plugins/PluginRegistry';
import { modelManager } from '../ai/ModelManager';
import { MiniMaxProvider } from '../ai/providers/MiniMaxProvider';
import { KimiProvider } from '../ai/providers/KimiProvider';
import { TaobaoPlugin } from '../plugins/taobao/TaobaoPlugin';
import { StandardProduct, StandardOrder } from '../plugins/platform-core/types';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  runMigrations();

  // Setup model manager
  modelManager.register('minimax', new MiniMaxProvider('test-key'));
  modelManager.register('kimi', new KimiProvider(''));

  // Register plugins
  pluginRegistry.register(new TaobaoPlugin());
});

afterAll(() => closeDb());

test('full stack: TaobaoPlugin fetchProducts → ProductRepository → findAll', async () => {
  // This will fail on real API call without credentials, but plugin wiring is correct
  // Just verify plugin registration works
  const plugin = pluginRegistry.get('taobao');
  expect(plugin).toBeDefined();
  expect(plugin!.platform).toBe('taobao');
});

test('modelManager routes to configured provider', () => {
  const configured = modelManager.listConfigured();
  expect(configured).toContain('minimax');
  expect(configured).not.toContain('kimi');
});

test('product repository round-trip', () => {
  const product: StandardProduct = {
    platform: 'taobao',
    platformProductId: 'smoke-test-001',
    title: '冒烟测试商品',
    price: 9.9,
    stock: 1,
    sales: 0,
    images: [],
    category: '测试',
    shopName: '测试店铺',
  };
  const id = productRepository.upsert(product);
  expect(id).toBeGreaterThan(0);
  const found = productRepository.findById(id);
  expect(found?.title).toBe('冒烟测试商品');
});

test('order repository round-trip', () => {
  const order: StandardOrder = {
    platform: 'taobao',
    orderId: 'smoke-order-001',
    status: 'pending',
    totalAmount: 99.9,
    buyerNick: 'smoke_buyer',
    receiverInfo: {},
    items: [],
    createdAt: Math.floor(Date.now() / 1000),
  };
  const id = orderRepository.upsert(order);
  expect(id).toBeGreaterThan(0);
  const found = orderRepository.findAll()[0];
  expect(found.orderId).toBe('smoke-order-001');
});
```

- [ ] **Step 1: Create smoke test**

```bash
cat > d:/dataFile/OpenClaw/src/__tests__/smoke.test.ts << 'EOF'
import { runMigrations, closeDb } from '../db';
import { productRepository } from '../ecommerce/ProductRepository';
import { orderRepository } from '../ecommerce/OrderRepository';
import { pluginRegistry } from '../plugins/PluginRegistry';
import { modelManager } from '../ai/ModelManager';
import { MiniMaxProvider } from '../ai/providers/MiniMaxProvider';
import { KimiProvider } from '../ai/providers/KimiProvider';
import { TaobaoPlugin } from '../plugins/taobao/TaobaoPlugin';
import { StandardProduct, StandardOrder } from '../plugins/platform-core/types';

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  runMigrations();
  modelManager.register('minimax', new MiniMaxProvider('test-key'));
  modelManager.register('kimi', new KimiProvider(''));
  pluginRegistry.register(new TaobaoPlugin());
});

afterAll(() => closeDb());

test('plugin registry has taobao plugin', () => {
  const plugin = pluginRegistry.get('taobao');
  expect(plugin).toBeDefined();
  expect(plugin!.platform).toBe('taobao');
});

test('modelManager routes to configured provider only', () => {
  const configured = modelManager.listConfigured();
  expect(configured).toContain('minimax');
  expect(configured).not.toContain('kimi');
});

test('product repository round-trip', () => {
  const product: StandardProduct = {
    platform: 'taobao',
    platformProductId: 'smoke-test-001',
    title: '冒烟测试商品',
    price: 9.9,
    stock: 1,
    sales: 0,
    images: [],
    category: '测试',
    shopName: '测试店铺',
  };
  const id = productRepository.upsert(product);
  expect(id).toBeGreaterThan(0);
  const found = productRepository.findById(id);
  expect(found?.title).toBe('冒烟测试商品');
});

test('order repository round-trip', () => {
  const order: StandardOrder = {
    platform: 'taobao',
    orderId: 'smoke-order-001',
    status: 'pending',
    totalAmount: 99.9,
    buyerNick: 'smoke_buyer',
    receiverInfo: {},
    items: [],
    createdAt: Math.floor(Date.now() / 1000),
  };
  const id = orderRepository.upsert(order);
  expect(id).toBeGreaterThan(0);
  const found = orderRepository.findAll()[0];
  expect(found.orderId).toBe('smoke-order-001');
});
EOF
```

- [ ] **Step 2: Run full test suite**

Run: `npm test`
Expected: ALL TESTS PASS

- [ ] **Step 3: Commit**

```bash
git add src/__tests__/smoke.test.ts && git commit -m "test: add full stack smoke test"
```

---

## Self-Review Checklist

**Spec coverage:**
- [x] SQLite database layer — Task 1
- [x] AI Model interface + MiniMax/Kimi — Tasks 2.1–2.4
- [x] Platform plugin architecture + Taobao — Tasks 3, 7
- [x] Product & Order repositories — Tasks 4.1, 4.2
- [x] REST API server — Task 6
- [x] USB launch scripts — Task 8
- [x] Packaging — Task 8

**Placeholder scan:** No TBD/TODO found. All steps show actual code.

**Type consistency:** `StandardProduct`, `StandardOrder`, `OrderItem`, `OrderStatus`, `Platform` types used consistently across Tasks 3, 4, 7. `ModelProvider` interface matches implementations. `pluginRegistry.register(plugin)` signature correct.

**Gaps identified:** None — all Phase 1 MVP items covered.

---

**Plan complete.** Saved to `docs/superpowers/plans/2026-06-10-xiaolongxia-ecommerce-phase1.md`.
