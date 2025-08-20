import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Square } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  disabled: boolean;
  conversationId?: string;
}

export default function MessageInput({ onSendMessage, disabled, conversationId }: MessageInputProps) {
  const [message, setMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsGenerating(disabled);
  }, [disabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim() || disabled || !conversationId) return;
    
    if (message.length > 4000) {
      toast({
        title: "Message too long",
        description: "Please keep your message under 4000 characters",
        variant: "destructive",
      });
      return;
    }

    const messageContent = message.trim();
    setMessage("");
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    
    onSendMessage(messageContent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);

    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + "px";
    }
  };

  const handleStop = () => {
    // TODO: Implement stop generation
    setIsGenerating(false);
    console.log("Stop generation");
  };

  const characterCount = message.length;
  const isOverLimit = characterCount > 4000;

  if (!conversationId) {
    return (
      <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center p-8 text-slate-500 dark:text-slate-400">
            Start a new chat to begin messaging
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex items-end space-x-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                placeholder="Send a message..."
                value={message}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                rows={1}
                className="resize-none bg-transparent border-0 p-0 text-sm placeholder-slate-500 dark:placeholder-slate-400 focus-visible:ring-0 focus-visible:ring-offset-0 max-h-32"
                disabled={disabled}
                data-testid="textarea-message"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              {isGenerating && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleStop}
                  className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900"
                  data-testid="button-stop"
                >
                  <Square className="h-4 w-4" />
                </Button>
              )}
              
              <Button
                type="submit"
                disabled={disabled || !message.trim() || isOverLimit}
                className="p-2 bg-[#10A37F] hover:bg-[#19C37D] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-send"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-2 px-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Press Enter to send, Shift+Enter for new line
            </span>
            <span className={`text-xs ${isOverLimit ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
              {characterCount}/4000
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}
