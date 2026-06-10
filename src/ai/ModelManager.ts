import { AIError, ModelProvider, ChatMessage, ChatCompletionResponse } from './interfaces';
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

  async getActive(): Promise<ModelProvider | undefined> {
    const db = await getDb();
    const rows = db.exec('SELECT provider FROM model_configs WHERE enabled = 1 LIMIT 1');
    const providerName = rows[0]?.values[0]?.[0] as string | undefined;
    if (!providerName) return undefined;
    return this.providers.get(providerName);
  }

  listConfigured(): string[] {
    return [...this.providers.entries()]
      .filter(([, p]) => p.isConfigured())
      .map(([name]) => name);
  }

  async chat(provider: string, messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    const p = this.providers.get(provider);
    if (!p) throw new AIError(`Unknown provider: ${provider}`, provider);
    if (!p.isConfigured()) throw new AIError(`Provider ${provider} not configured`, provider);
    return p.chat(messages);
  }
}

export const modelManager = new ModelManager();

export async function initModelProviders(): Promise<void> {
  const db = await getDb();
  const rows = db.exec('SELECT * FROM model_configs');
  const configRows = rows[0]?.values.map((row: any) => ({
    provider: row[0],
    api_key: row[1],
    base_url: row[2],
    model_name: row[3],
    enabled: row[4],
  })) as DbModelConfig[] | undefined;

  // Register with empty keys first
  modelManager.register('minimax', new MiniMaxProvider(''));
  modelManager.register('kimi', new KimiProvider(''));

  if (configRows) {
    for (const row of configRows) {
      if (row.api_key) {
        if (row.provider === 'minimax') {
          modelManager.register('minimax', new MiniMaxProvider(row.api_key, row.base_url, row.model_name));
        } else if (row.provider === 'kimi') {
          modelManager.register('kimi', new KimiProvider(row.api_key, row.base_url, row.model_name));
        }
      }
    }
  }
}
