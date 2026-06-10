import { ModelProvider, ChatMessage, ChatCompletionResponse, AIError } from '../ai/interfaces';

class DummyProvider implements ModelProvider {
  name() { return 'dummy'; }
  isConfigured() { return false; }
  async chat(_messages: ChatMessage[]): Promise<ChatCompletionResponse> {
    throw new Error('Not implemented');
  }
}

test('ModelProvider interface is defined correctly', () => {
  const p = new DummyProvider();
  expect(p.name()).toBe('dummy');
  expect(p.isConfigured()).toBe(false);
});

test('AIError has correct properties', () => {
  const err = new AIError('test error', 'testprovider', 500);
  expect(err.message).toBe('test error');
  expect(err.provider).toBe('testprovider');
  expect(err.statusCode).toBe(500);
  expect(err.name).toBe('AIError');
});
