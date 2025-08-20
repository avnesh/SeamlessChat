import { storage } from "../storage";
import { AIProviderService } from "./aiProviders";
import type { InsertMessage } from "@shared/schema";

export class ChatService {
  private aiService: AIProviderService;

  constructor() {
    this.aiService = new AIProviderService();
  }

  async *processMessage(conversationId: string, userMessage: string, userId: string): AsyncGenerator<any> {
    try {
      // Save user message
      const userMessageData: InsertMessage = {
        conversationId,
        role: 'user',
        content: userMessage,
      };
      await storage.addMessage(userMessageData);

      // Get conversation history
      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Convert to AI provider format
      const messages = conversation.messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      }));

      // Stream AI response
      let assistantContent = '';
      let currentProvider = '';

      for await (const chunk of this.aiService.streamChat(messages, conversationId)) {
        if (chunk.content) {
          assistantContent += chunk.content;
        }
        
        if (chunk.provider !== 'system') {
          currentProvider = chunk.provider;
        }

        yield {
          type: 'chunk',
          content: chunk.content,
          provider: chunk.provider,
          done: chunk.done,
        };

        // Save complete assistant message when done
        if (chunk.done && assistantContent) {
          const assistantMessage: InsertMessage = {
            conversationId,
            role: 'assistant',
            content: assistantContent,
            provider: currentProvider,
            tokens: chunk.tokens,
          };
          
          const savedMessage = await storage.addMessage(assistantMessage);
          
          yield {
            type: 'message_saved',
            message: savedMessage,
          };

          // Generate title if this is the first exchange
          if (conversation.messages.length <= 1) {
            const title = this.generateConversationTitle(userMessage);
            await storage.updateConversation(conversationId, { title });
            
            yield {
              type: 'title_updated',
              title,
            };
          }
        }
      }
    } catch (error) {
      yield {
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private generateConversationTitle(firstMessage: string): string {
    // Simple title generation from first message
    const words = firstMessage.split(' ').slice(0, 5);
    return words.join(' ') + (firstMessage.split(' ').length > 5 ? '...' : '');
  }

  async createConversation(userId: string, title?: string) {
    return await storage.createConversation({
      userId,
      title: title || 'New Chat',
    });
  }

  async getUserConversations(userId: string) {
    return await storage.getUserConversations(userId);
  }

  async getConversation(conversationId: string, userId: string) {
    const conversation = await storage.getConversation(conversationId);
    if (!conversation || conversation.userId !== userId) {
      return null;
    }
    return conversation;
  }

  async deleteConversation(conversationId: string, userId: string) {
    const conversation = await storage.getConversation(conversationId);
    if (!conversation || conversation.userId !== userId) {
      throw new Error('Unauthorized or conversation not found');
    }
    await storage.deleteConversation(conversationId);
  }
}
