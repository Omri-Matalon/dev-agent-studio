import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

export interface LLMProvider {
  name: string;
  generateCompletion(prompt: string, options?: CompletionOptions): Promise<string>;
  generateStreamCompletion(
    prompt: string,
    options?: CompletionOptions
  ): AsyncIterable<string>;
}

export interface CompletionOptions {
  temperature?: number;
  maxTokens?: number;
  model?: string;
  systemPrompt?: string;
}

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  public readonly name = 'OpenAI';

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateCompletion(
    prompt: string,
    options: CompletionOptions = {}
  ): Promise<string> {
    const {
      temperature = 0.7,
      maxTokens = 1000,
      model = 'gpt-4-turbo-preview',
      systemPrompt
    } = options;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    messages.push({ role: 'user', content: prompt });

    const completion = await this.client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    return completion.choices[0]?.message?.content || '';
  }

  async* generateStreamCompletion(
    prompt: string,
    options: CompletionOptions = {}
  ): AsyncIterable<string> {
    const {
      temperature = 0.7,
      maxTokens = 1000,
      model = 'gpt-4-turbo-preview',
      systemPrompt
    } = options;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }

    messages.push({ role: 'user', content: prompt });

    const stream = await this.client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}

export class AnthropicProvider implements LLMProvider {
  private client: Anthropic;
  public readonly name = 'Anthropic';

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async generateCompletion(
    prompt: string,
    options: CompletionOptions = {}
  ): Promise<string> {
    const {
      temperature = 0.7,
      maxTokens = 1000,
      model = 'claude-3-sonnet-20240229',
      systemPrompt
    } = options;

    const message = await this.client.messages.create({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = message.content[0];
    return content.type === 'text' ? content.text : '';
  }

  async* generateStreamCompletion(
    prompt: string,
    options: CompletionOptions = {}
  ): AsyncIterable<string> {
    const {
      temperature = 0.7,
      maxTokens = 1000,
      model = 'claude-3-sonnet-20240229',
      systemPrompt
    } = options;

    const stream = this.client.messages.stream({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    });

    for await (const messageStreamEvent of stream) {
      if (messageStreamEvent.type === 'content_block_delta' &&
          messageStreamEvent.delta.type === 'text_delta') {
        yield messageStreamEvent.delta.text;
      }
    }
  }
}

export class LLMProviderFactory {
  private static providers = new Map<string, LLMProvider>();

  static getProvider(providerName: string): LLMProvider {
    if (this.providers.has(providerName)) {
      return this.providers.get(providerName)!;
    }

    let provider: LLMProvider;
    switch (providerName.toLowerCase()) {
      case 'openai':
        provider = new OpenAIProvider();
        break;
      case 'anthropic':
        provider = new AnthropicProvider();
        break;
      default:
        throw new Error(`Unknown LLM provider: ${providerName}`);
    }

    this.providers.set(providerName, provider);
    return provider;
  }

  static getAvailableProviders(): string[] {
    return ['openai', 'anthropic'];
  }
}