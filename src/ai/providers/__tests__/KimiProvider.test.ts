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
