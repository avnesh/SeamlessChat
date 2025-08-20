import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Layout from "@/components/layout/Layout";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import MessageInput from "@/components/chat/MessageInput";
import { useQuery } from "@tanstack/react-query";
import { useChat } from "@/hooks/useChat";

export default function Chat() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams();
  const conversationId = params.id;

  const {
    conversations,
    currentConversation,
    messages,
    isStreaming,
    createConversation,
    sendMessage,
    deleteConversation,
    loadConversation,
    currentProvider
  } = useChat(conversationId);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Auto-create new chat if user doesn't have any conversations and no specific chat is selected
  useEffect(() => {
    if (isAuthenticated && conversations && conversations.length === 0 && !conversationId) {
      handleNewChat();
    }
  }, [isAuthenticated, conversations, conversationId]);

  const handleNewChat = async () => {
    try {
      const conversation = await createConversation();
      navigate(`/chat/${conversation.id}`);
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create new chat",
        variant: "destructive",
      });
    }
  };

  const handleSelectConversation = (id: string) => {
    navigate(`/chat/${id}`);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await deleteConversation(id);
      if (conversationId === id) {
        navigate("/chat");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-screen bg-white dark:bg-slate-900 animate-pulse">
          <div className="w-80 bg-slate-100 dark:bg-slate-800 border-r"></div>
          <div className="flex-1"></div>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className="flex h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <ChatSidebar
          conversations={conversations || []}
          currentConversationId={conversationId}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
        />
        
        <div className="flex-1 flex flex-col">
          <ChatHeader
            conversation={currentConversation}
            currentProvider={currentProvider}
          />
          
          <MessageList
            messages={messages || []}
            isStreaming={isStreaming}
            streamingProvider={currentProvider}
          />
          
          <MessageInput
            onSendMessage={sendMessage}
            disabled={isStreaming}
            conversationId={conversationId}
          />
        </div>
      </div>
    </Layout>
  );
}
