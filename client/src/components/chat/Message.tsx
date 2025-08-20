import { Button } from "@/components/ui/button";
import { Copy, RotateCcw, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
  tokens?: number;
  createdAt: string;
}

interface MessageProps {
  message: ChatMessage;
}

export default function Message({ message }: MessageProps) {
  const { toast } = useToast();

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      toast({
        title: "Copied",
        description: "Message copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy message",
        variant: "destructive",
      });
    }
  };

  const handleEdit = () => {
    // TODO: Implement message editing
    console.log("Edit message:", message.id);
  };

  const handleRegenerate = () => {
    // TODO: Implement message regeneration
    console.log("Regenerate message:", message.id);
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end" data-testid={`message-user-${message.id}`}>
        <div className="max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl">
          <div className="bg-[#10A37F] text-white rounded-2xl rounded-tr-md px-4 py-3 shadow-sm">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end mt-2 space-x-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {formatTime(message.createdAt)}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="p-1 h-6 w-6 hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Copy message"
              data-testid="button-copy-user"
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              className="p-1 h-6 w-6 hover:bg-slate-100 dark:hover:bg-slate-700"
              title="Edit message"
              data-testid="button-edit-user"
            >
              <Edit className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start" data-testid={`message-assistant-${message.id}`}>
      <div className="max-w-xs sm:max-w-md lg:max-w-2xl xl:max-w-3xl">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 w-8 h-8 bg-[#10A37F] rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="flex-1">
            <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-sm leading-relaxed whitespace-pre-wrap m-0">
                  {message.content}
                </p>
              </div>
            </div>
            <div className="flex items-center mt-2 space-x-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatTime(message.createdAt)}
              </span>
              {message.provider && (
                <span className="text-xs text-[#10A37F] font-medium">
                  via {message.provider}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="p-1 h-6 w-6 hover:bg-slate-100 dark:hover:bg-slate-700"
                title="Copy message"
                data-testid="button-copy-assistant"
              >
                <Copy className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRegenerate}
                className="p-1 h-6 w-6 hover:bg-slate-100 dark:hover:bg-slate-700"
                title="Regenerate response"
                data-testid="button-regenerate"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
