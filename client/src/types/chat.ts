export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
  tokens?: number;
  createdAt: string;
}

export interface StreamResponse {
  type: 'chunk' | 'error' | 'done' | 'message_saved' | 'title_updated';
  content?: string;
  provider?: string;
  error?: string;
  message?: any;
  title?: string;
  done?: boolean;
}

export interface ProviderStatus {
  name: string;
  status: 'active' | 'switching' | 'error' | 'inactive';
  responseTime?: number;
  uptime?: number;
  requestsToday?: number;
}

export interface ConversationPreview {
  id: string;
  title: string;
  lastMessage: string;
  updatedAt: string;
  messageCount: number;
}

export interface ChatSettings {
  defaultProvider: string;
  autoFailover: boolean;
  saveHistory: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
}

export interface FailoverNotification {
  id: string;
  message: string;
  fromProvider: string;
  toProvider: string;
  timestamp: Date;
  type: 'warning' | 'error' | 'info';
}

export interface ChatStats {
  totalMessages: number;
  totalConversations: number;
  providersUsed: string[];
  averageResponseTime: number;
  failoverCount: number;
}

export interface ProviderConfig {
  id: string;
  name: string;
  type: 'openai' | 'anthropic' | 'groq';
  priority: number;
  status: 'active' | 'inactive' | 'error';
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// Type guards
export const isUserMessage = (message: ChatMessage): boolean => {
  return message.role === 'user';
};

export const isAssistantMessage = (message: ChatMessage): boolean => {
  return message.role === 'assistant';
};

export const isStreamingComplete = (response: StreamResponse): boolean => {
  return response.type === 'done';
};

export const isStreamingError = (response: StreamResponse): boolean => {
  return response.type === 'error';
};

// Utility functions
export const formatMessageTime = (createdAt: string): string => {
  return new Date(createdAt).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const estimateReadingTime = (content: string): number => {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
};

export const truncateMessage = (content: string, maxLength: number = 100): string => {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength).trim() + '...';
};

export const getProviderDisplayName = (provider: string): string => {
  const displayNames: Record<string, string> = {
    'groq': 'Groq',
    'openai': 'OpenAI',
    'anthropic': 'Claude',
    'claude': 'Claude',
    'gpt': 'OpenAI',
  };
  return displayNames[provider.toLowerCase()] || provider;
};

export const getProviderColor = (provider: string): string => {
  const colors: Record<string, string> = {
    'groq': '#10A37F',
    'openai': '#00A67E',
    'anthropic': '#D97706',
    'claude': '#D97706',
  };
  return colors[provider.toLowerCase()] || '#6B7280';
};

export const generateConversationTitle = (firstMessage: string): string => {
  const words = firstMessage.split(' ').slice(0, 6);
  let title = words.join(' ');
  
  if (firstMessage.split(' ').length > 6) {
    title += '...';
  }
  
  // Capitalize first letter
  return title.charAt(0).toUpperCase() + title.slice(1);
};

export const validateMessage = (content: string): { isValid: boolean; error?: string } => {
  if (!content.trim()) {
    return { isValid: false, error: 'Message cannot be empty' };
  }
  
  if (content.length > 4000) {
    return { isValid: false, error: 'Message is too long (max 4000 characters)' };
  }
  
  return { isValid: true };
};
