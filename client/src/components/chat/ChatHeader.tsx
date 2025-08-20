import { Button } from "@/components/ui/button";
import { Download, Search, Menu } from "lucide-react";
import ProviderIndicator from "./ProviderIndicator";
import type { ConversationWithMessages } from "@shared/schema";

interface ChatHeaderProps {
  conversation?: ConversationWithMessages | null;
  currentProvider?: string;
}

export default function ChatHeader({ conversation, currentProvider }: ChatHeaderProps) {
  const handleExport = () => {
    // TODO: Implement chat export
    console.log("Export chat");
  };

  const handleSearch = () => {
    // TODO: Implement chat search
    console.log("Search messages");
  };

  return (
    <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden mr-3"
          data-testid="button-mobile-menu"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <h2 className="text-lg font-semibold truncate">
          {conversation?.title || 'New Chat'}
        </h2>
      </div>
      
      <div className="flex items-center space-x-4">
        {currentProvider && <ProviderIndicator provider={currentProvider} />}
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleExport}
            title="Export Chat"
            data-testid="button-export"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSearch}
            title="Search Messages"
            data-testid="button-search"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
