import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Sun, 
  Moon, 
  User, 
  Settings, 
  Shield,
  LogOut,
  ChevronUp,
  Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Conversation } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ChatSidebarProps {
  conversations: Conversation[];
  currentConversationId?: string;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

export default function ChatSidebar({
  conversations,
  currentConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}: ChatSidebarProps) {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const userInitials = (user?.firstName?.[0] || '') + (user?.lastName?.[0] || '');
  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn(
      "flex flex-col h-full bg-slate-50 dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-all duration-300",
      isCollapsed ? "w-16" : "w-80"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
        {!isCollapsed && (
          <h1 className="text-xl font-semibold text-[#10A37F]">SeamLess Chat</h1>
        )}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            data-testid="button-theme-toggle"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="lg:hidden"
            data-testid="button-sidebar-toggle"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <Button
          onClick={onNewChat}
          className="w-full bg-[#10A37F] hover:bg-[#19C37D] text-white"
          data-testid="button-new-chat"
        >
          <Plus className="h-4 w-4 mr-2" />
          {!isCollapsed && "New Chat"}
        </Button>
      </div>

      {/* Chat History */}
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1">
          {conversations.map((conversation) => (
            <div key={conversation.id} className="group relative">
              <Button
                variant={currentConversationId === conversation.id ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start p-3 h-auto text-left",
                  currentConversationId === conversation.id && "bg-slate-200 dark:bg-slate-700"
                )}
                onClick={() => onSelectConversation(conversation.id)}
                data-testid={`button-conversation-${conversation.id}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {conversation.title || 'New Chat'}
                  </p>
                  {!isCollapsed && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {formatDate(conversation.updatedAt || conversation.createdAt || '')}
                    </p>
                  )}
                </div>
              </Button>
              
              {!isCollapsed && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteConversation(conversation.id);
                  }}
                  data-testid={`button-delete-${conversation.id}`}
                >
                  <Trash2 className="h-3 w-3 text-red-500" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* User Menu */}
      <div className="border-t border-slate-200 dark:border-slate-700 p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-between p-3 h-auto"
              data-testid="button-user-menu"
            >
              <div className="flex items-center space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={displayName} />
                  <AvatarFallback className="bg-[#10A37F] text-white text-sm">
                    {userInitials || 'U'}
                  </AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium truncate">{displayName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user?.email || 'No email'}
                    </p>
                  </div>
                )}
              </div>
              {!isCollapsed && <ChevronUp className="h-4 w-4" />}
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => window.location.href = "/profile"} data-testid="menu-profile">
              <User className="h-4 w-4 mr-2" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => window.location.href = "/settings"} data-testid="menu-settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </DropdownMenuItem>
            {user?.isAdmin && (
              <DropdownMenuItem onClick={() => window.location.href = "/admin"} data-testid="menu-admin">
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => window.location.href = "/api/logout"}
              className="text-red-600 focus:text-red-600"
              data-testid="menu-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
