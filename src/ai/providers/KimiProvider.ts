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
