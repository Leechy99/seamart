import * as fs from 'fs';
import * as path from 'path';
import { runMigrations, closeDb } from './db';
import { initModelProviders } from './ai/ModelManager';
import { pluginRegistry } from './plugins/PluginRegistry';
import { bootstrapApp, getServer } from './App';

async function main(): Promise<void> {
  // Ensure data directory exists on USB drive
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Ensure config directory exists
  const configDir = path.join(process.cwd(), 'config');
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  // Run DB migrations
  await runMigrations();

  // Initialize AI providers from DB config
  await initModelProviders();

  // Register platform plugins (lazy-load to avoid circular deps)
  try {
    const { TaobaoPlugin } = await import('./plugins/taobao/TaobaoPlugin');
    pluginRegistry.register(new TaobaoPlugin());
  } catch (e) {
    console.warn('[bootstrap] Taobao plugin not available:', (e as Error).message);
  }

  // Start HTTP server + dashboard
  await bootstrapApp();
}

process.on('SIGINT', async () => {
  console.warn('\nShutting down...');
  const server = getServer();
  if (server) {
    server.close();
  }
  await closeDb();
  process.exit(0);
});

process.on('uncaughtException', async (err) => {
  console.error('Uncaught exception:', err);
  await closeDb();
  process.exit(1);
});

main().catch(async (err) => {
  console.error('Fatal startup error:', err);
  await closeDb();
  process.exit(1);
});
