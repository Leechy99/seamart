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
