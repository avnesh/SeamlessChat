import { useState, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Conversation, Message } from "@shared/schema";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
  tokens?: number;
  createdAt: string;
}

export function useChat(conversationId?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentProvider, setCurrentProvider] = useState<string>("");
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);

  // Fetch conversations list
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    staleTime: 30000,
  });

  // Fetch current conversation
  const { data: currentConversation } = useQuery<any>({
    queryKey: ["/api/conversations", conversationId],
    enabled: !!conversationId,
    staleTime: 10000,
  });

  // Set messages when conversation loads
  useState(() => {
    if (currentConversation?.messages) {
      const formattedMessages: ChatMessage[] = currentConversation.messages.map((msg: Message) => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        provider: msg.provider || undefined,
        tokens: msg.tokens || undefined,
        createdAt: msg.createdAt || new Date().toISOString(),
      }));
      setMessages(formattedMessages);
    }
  });

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: async (title?: string) => {
      const res = await apiRequest("POST", "/api/conversations", { title });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  // Delete conversation mutation
  const deleteConversationMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/conversations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  const sendMessage = useCallback(async (content: string) => {
    if (!conversationId || isStreaming) return;

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);

    setIsStreaming(true);

    try {
      // Close any existing connection
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      // Send message and start streaming
      const response = await fetch(`/api/chat/${conversationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ message: content }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      let assistantMessage: ChatMessage = {
        id: `temp-assistant-${Date.now()}`,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.type === 'chunk' && data.content) {
                assistantMessage.content += data.content;
                if (data.provider && data.provider !== 'system') {
                  assistantMessage.provider = data.provider;
                  setCurrentProvider(data.provider);
                }
                
                setMessages(prev => {
                  const updated = [...prev];
                  const lastIndex = updated.length - 1;
                  updated[lastIndex] = { ...assistantMessage };
                  return updated;
                });
              } else if (data.type === 'message_saved') {
                // Update with actual saved message
                assistantMessage.id = data.message.id;
                assistantMessage.tokens = data.message.tokens;
                setMessages(prev => {
                  const updated = [...prev];
                  updated[updated.length - 1] = { ...assistantMessage };
                  return updated;
                });
              } else if (data.type === 'error') {
                console.error('Chat error:', data.error);
                setMessages(prev => [
                  ...prev.slice(0, -1),
                  {
                    ...assistantMessage,
                    content: `Error: ${data.error}`,
                  }
                ]);
              } else if (data.type === 'done') {
                break;
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }

      // Invalidate queries to refresh conversation list
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversationId] });

    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [
        ...prev.slice(0, -1),
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          createdAt: new Date().toISOString(),
        }
      ]);
    } finally {
      setIsStreaming(false);
    }
  }, [conversationId, isStreaming, queryClient]);

  const createConversation = useCallback(async (title?: string) => {
    return createConversationMutation.mutateAsync(title);
  }, [createConversationMutation]);

  const deleteConversation = useCallback(async (id: string) => {
    return deleteConversationMutation.mutateAsync(id);
  }, [deleteConversationMutation]);

  const loadConversation = useCallback((id: string) => {
    queryClient.invalidateQueries({ queryKey: ["/api/conversations", id] });
  }, [queryClient]);

  return {
    conversations,
    currentConversation,
    messages,
    isStreaming,
    currentProvider,
    sendMessage,
    createConversation,
    deleteConversation,
    loadConversation,
  };
}
