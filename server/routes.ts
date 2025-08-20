import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ChatService } from "./services/chatService";
import { z } from "zod";

const chatService = new ChatService();

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Initialize default providers
  await initializeDefaultProviders();

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Chat routes
  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await chatService.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title } = req.body;
      const conversation = await chatService.createConversation(userId, title);
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ message: "Failed to create conversation" });
    }
  });

  app.get('/api/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversation = await chatService.getConversation(req.params.id, userId);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.delete('/api/conversations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await chatService.deleteConversation(req.params.id, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete conversation" });
    }
  });

  // Chat streaming endpoint
  app.post('/api/chat/:conversationId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { conversationId } = req.params;
      const { message } = req.body;

      if (!message?.trim()) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Set up SSE
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control',
      });

      const stream = chatService.processMessage(conversationId, message, userId);

      for await (const chunk of stream) {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }

      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    } catch (error) {
      res.write(`data: ${JSON.stringify({ 
        type: 'error', 
        error: error instanceof Error ? error.message : 'Unknown error' 
      })}\n\n`);
      res.end();
    }
  });

  // Provider routes
  app.get('/api/providers', isAuthenticated, async (req: any, res) => {
    try {
      const providers = await storage.getProviders();
      res.json(providers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch providers" });
    }
  });

  // Admin middleware
  const isAdmin = async (req: any, res: any, next: any) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: "Admin access required" });
      }
      
      next();
    } catch (error) {
      res.status(500).json({ message: "Failed to verify admin status" });
    }
  };

  // Admin routes
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get('/api/admin/user-chats/:userId', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const conversations = await chatService.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user conversations" });
    }
  });

  app.patch('/api/admin/users/:id/admin', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { isAdmin } = req.body;
      const user = await storage.updateUserAdmin(req.params.id, isAdmin);
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.post('/api/admin/providers', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const providerData = req.body;
      const provider = await storage.upsertProvider(providerData);
      res.json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to create provider" });
    }
  });

  app.patch('/api/admin/providers/:id', isAuthenticated, isAdmin, async (req: any, res) => {
    try {
      const { status, priority, apiKeyEncrypted } = req.body;
      const provider = await storage.getProvider(req.params.id);
      
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }

      const updatedProvider = await storage.upsertProvider({
        name: provider.name,
        type: provider.type,
        status,
        priority,
        apiKeyEncrypted,
        usageStats: provider.usageStats || {},
      });

      res.json(updatedProvider);
    } catch (error) {
      res.status(500).json({ message: "Failed to update provider" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function initializeDefaultProviders() {
  const defaultProviders = [
    {
      name: 'Claude',
      type: 'anthropic',
      priority: 1,
      status: 'active' as const,
      usageStats: {},
    },
    {
      name: 'OpenAI',
      type: 'openai',
      priority: 2,
      status: 'active' as const,
      usageStats: {},
    },
    {
      name: 'Groq',
      type: 'groq',
      priority: 3,
      status: 'active' as const,
      usageStats: {},
    },
  ];

  for (const provider of defaultProviders) {
    try {
      await storage.upsertProvider(provider);
    } catch (error) {
      console.error(`Failed to initialize provider ${provider.name}:`, error);
    }
  }
}
