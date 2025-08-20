import {
  users,
  conversations,
  messages,
  providers,
  type User,
  type UpsertUser,
  type Conversation,
  type InsertConversation,
  type ConversationWithMessages,
  type Message,
  type InsertMessage,
  type Provider,
  type InsertProvider,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Conversation operations
  getUserConversations(userId: string): Promise<Conversation[]>;
  getConversation(id: string): Promise<ConversationWithMessages | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation>;
  deleteConversation(id: string): Promise<void>;
  
  // Message operations
  getConversationMessages(conversationId: string): Promise<Message[]>;
  addMessage(message: InsertMessage): Promise<Message>;
  
  // Provider operations
  getProviders(): Promise<Provider[]>;
  getActiveProviders(): Promise<Provider[]>;
  getProvider(id: string): Promise<Provider | undefined>;
  getProviderByName(name: string): Promise<Provider | undefined>;
  upsertProvider(provider: InsertProvider): Promise<Provider>;
  updateProviderStatus(id: string, status: string): Promise<void>;
  updateProviderUsage(id: string, stats: any): Promise<void>;
  
  // Admin operations
  getAllUsers(): Promise<User[]>;
  updateUserAdmin(id: string, isAdmin: boolean): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Conversation operations
  async getUserConversations(userId: string): Promise<Conversation[]> {
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.updatedAt));
  }

  async getConversation(id: string): Promise<ConversationWithMessages | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    
    if (!conversation) return undefined;

    const conversationMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, id))
      .orderBy(messages.createdAt);

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, conversation.userId));

    return {
      ...conversation,
      messages: conversationMessages,
      user,
    };
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const [created] = await db
      .insert(conversations)
      .values(conversation)
      .returning();
    return created;
  }

  async updateConversation(id: string, updates: Partial<Conversation>): Promise<Conversation> {
    const [updated] = await db
      .update(conversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    return updated;
  }

  async deleteConversation(id: string): Promise<void> {
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  // Message operations
  async getConversationMessages(conversationId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async addMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db
      .insert(messages)
      .values(message)
      .returning();
    
    // Update conversation timestamp
    await db
      .update(conversations)
      .set({ updatedAt: new Date() })
      .where(eq(conversations.id, message.conversationId));
    
    return created;
  }

  // Provider operations
  async getProviders(): Promise<Provider[]> {
    return await db.select().from(providers).orderBy(providers.priority);
  }

  async getActiveProviders(): Promise<Provider[]> {
    return await db
      .select()
      .from(providers)
      .where(eq(providers.status, 'active'))
      .orderBy(providers.priority);
  }

  async getProvider(id: string): Promise<Provider | undefined> {
    const [provider] = await db
      .select()
      .from(providers)
      .where(eq(providers.id, id));
    return provider;
  }

  async getProviderByName(name: string): Promise<Provider | undefined> {
    const [provider] = await db
      .select()
      .from(providers)
      .where(eq(providers.name, name));
    return provider;
  }

  async upsertProvider(providerData: InsertProvider): Promise<Provider> {
    const [provider] = await db
      .insert(providers)
      .values(providerData)
      .onConflictDoUpdate({
        target: providers.name,
        set: providerData,
      })
      .returning();
    return provider;
  }

  async updateProviderStatus(id: string, status: string): Promise<void> {
    await db
      .update(providers)
      .set({ status })
      .where(eq(providers.id, id));
  }

  async updateProviderUsage(id: string, stats: any): Promise<void> {
    await db
      .update(providers)
      .set({ usageStats: stats })
      .where(eq(providers.id, id));
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserAdmin(id: string, isAdmin: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isAdmin, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }
}

export const storage = new DatabaseStorage();
