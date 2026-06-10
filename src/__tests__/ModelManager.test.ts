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
