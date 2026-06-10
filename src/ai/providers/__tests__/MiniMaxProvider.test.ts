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
