import OpenAI from "openai";
import Anthropic from '@anthropic-ai/sdk';
import { storage } from "../storage";

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface StreamResponse {
  content: string;
  provider: string;
  tokens?: number;
  done: boolean;
}

export class AIProviderService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private groq: OpenAI | null = null; // Groq uses OpenAI-compatible API

  constructor() {
    this.initializeProviders();
  }

  private async initializeProviders() {
    // Get API keys from providers table or environment
    const providers = await storage.getActiveProviders();
    
    for (const provider of providers) {
      const apiKey = provider.apiKeyEncrypted || this.getEnvApiKey(provider.type);
      
      if (!apiKey) continue;

      switch (provider.type) {
        case 'openai':
          this.openai = new OpenAI({ apiKey });
          break;
        case 'anthropic':
          this.anthropic = new Anthropic({ apiKey });
          break;
        case 'groq':
          this.groq = new OpenAI({
            apiKey,
            baseURL: 'https://api.groq.com/openai/v1',
          });
          break;
      }
    }
  }

  private getEnvApiKey(type: string): string | undefined {
    switch (type) {
      case 'openai':
        return process.env.OPENAI_API_KEY;
      case 'anthropic':
        return process.env.ANTHROPIC_API_KEY;
      case 'groq':
        return process.env.GROQ_API_KEY;
      default:
        return undefined;
    }
  }

  async *streamChat(messages: ChatMessage[], conversationId: string): AsyncGenerator<StreamResponse> {
    const providers = await storage.getActiveProviders();
    
    // Try providers in priority order: Groq, OpenAI, Claude
    const sortedProviders = providers.sort((a, b) => a.priority - b.priority);
    
    for (const provider of sortedProviders) {
      try {
        yield* this.streamWithProvider(provider, messages);
        return; // Success, exit
      } catch (error) {
        console.error(`Provider ${provider.name} failed:`, error);
        
        // Update provider status
        await storage.updateProviderStatus(provider.id, 'error');
        
        // Continue to next provider
        if (provider !== sortedProviders[sortedProviders.length - 1]) {
          yield {
            content: `Switched to ${this.getNextProviderName(provider, sortedProviders)} (${provider.name} failed)`,
            provider: 'system',
            done: false,
          };
        }
      }
    }

    throw new Error('All AI providers failed');
  }

  private getNextProviderName(current: any, providers: any[]): string {
    const currentIndex = providers.findIndex(p => p.id === current.id);
    const nextProvider = providers[currentIndex + 1];
    return nextProvider?.name || 'unknown';
  }

  private async *streamWithProvider(provider: any, messages: ChatMessage[]): AsyncGenerator<StreamResponse> {
    switch (provider.type) {
      case 'groq':
        yield* this.streamGroq(messages, provider);
        break;
      case 'openai':
        yield* this.streamOpenAI(messages, provider);
        break;
      case 'anthropic':
        yield* this.streamClaude(messages, provider);
        break;
      default:
        throw new Error(`Unknown provider type: ${provider.type}`);
    }
  }

  private async *streamGroq(messages: ChatMessage[], provider: any): AsyncGenerator<StreamResponse> {
    if (!this.groq) throw new Error('Groq not initialized');

    const stream = await this.groq.chat.completions.create({
      model: 'llama-3.1-70b-versatile',
      messages: messages as any,
      stream: true,
      max_tokens: 4000,
    });

    let content = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      content += delta;
      
      yield {
        content: delta,
        provider: provider.name,
        done: false,
      };
    }

    // Update usage stats
    await this.updateProviderUsage(provider.id, { requests: 1 });

    yield {
      content: '',
      provider: provider.name,
      tokens: this.estimateTokens(content),
      done: true,
    };
  }

  private async *streamOpenAI(messages: ChatMessage[], provider: any): AsyncGenerator<StreamResponse> {
    if (!this.openai) throw new Error('OpenAI not initialized');

    // The newest OpenAI model is "gpt-4o" which was released May 13, 2024. Do not change this unless explicitly requested by the user
    const stream = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: messages as any,
      stream: true,
      max_tokens: 4000,
    });

    let content = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      content += delta;
      
      yield {
        content: delta,
        provider: provider.name,
        done: false,
      };
    }

    await this.updateProviderUsage(provider.id, { requests: 1 });

    yield {
      content: '',
      provider: provider.name,
      tokens: this.estimateTokens(content),
      done: true,
    };
  }

  private async *streamClaude(messages: ChatMessage[], provider: any): AsyncGenerator<StreamResponse> {
    if (!this.anthropic) throw new Error('Claude not initialized');

    // Convert messages format for Claude
    const systemMessage = messages.find(m => m.role === 'system')?.content || '';
    const chatMessages = messages.filter(m => m.role !== 'system');

    const stream = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-20250514', // The newest Anthropic model
      system: systemMessage,
      messages: chatMessages as any,
      max_tokens: 4000,
      stream: true,
    });

    let content = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        const delta = chunk.delta.text;
        content += delta;
        
        yield {
          content: delta,
          provider: provider.name,
          done: false,
        };
      }
    }

    await this.updateProviderUsage(provider.id, { requests: 1 });

    yield {
      content: '',
      provider: provider.name,
      tokens: this.estimateTokens(content),
      done: true,
    };
  }

  private async updateProviderUsage(providerId: string, stats: any) {
    const provider = await storage.getProvider(providerId);
    if (provider) {
      const currentStats = provider.usageStats as any || {};
      const updatedStats = {
        ...currentStats,
        totalRequests: (currentStats.totalRequests || 0) + (stats.requests || 0),
        lastUsed: new Date().toISOString(),
      };
      await storage.updateProviderUsage(providerId, updatedStats);
    }
  }

  private estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token
    return Math.ceil(text.length / 4);
  }
}
