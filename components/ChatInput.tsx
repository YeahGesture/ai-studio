'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2 } from 'lucide-react';

type ChatMode = 'team' | 'ceo' | 'designer' | 'engineer';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  loading: boolean;
  chatMode: ChatMode;
  autonomousMode: boolean;
  agentName?: string;
}

export function ChatInput({ 
  onSendMessage, 
  loading, 
  chatMode, 
  autonomousMode, 
  agentName 
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    onSendMessage(message);
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const getPlaceholder = () => {
    if (autonomousMode) {
      return 'Describe what you want built...';
    }
    
    if (chatMode === 'team') {
      return 'Message your AI team...';
    }
    
    return `Message ${agentName}...`;
  };

  return (
    <div className="flex-shrink-0 bg-surface border-t border-primary/20 p-4 safe-area-bottom">
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        {/* Input Container */}
        <div className="flex-1 relative">
          <div className="terminal-border bg-primary rounded-2xl px-4 py-3 min-h-[52px] flex items-center focus-within:border-green-400 focus-within:shadow-lg transition-all">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={getPlaceholder()}
              disabled={loading}
              className="w-full bg-transparent resize-none outline-none text-primary placeholder-secondary max-h-[100px] text-sm leading-relaxed disabled:opacity-50"
              rows={1}
              style={{ minHeight: '28px' }}
            />
          </div>
          
          {/* Character count for longer messages */}
          {message.length > 200 && (
            <div className="absolute -top-6 right-0 text-xs text-muted font-mono">
              {message.length}/2000
            </div>
          )}
        </div>

        {/* Send Button */}
        <motion.button
          type="submit"
          disabled={loading || !message.trim()}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          className="w-12 h-12 bg-green-400 disabled:bg-surface-hover text-black disabled:text-muted rounded-xl flex items-center justify-center shadow-lg disabled:shadow-none transition-all font-bold disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </motion.button>
      </form>
      
      {/* Input Hints */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="font-mono">⏎ Send</span>
          <span className="font-mono">⇧⏎ New line</span>
        </div>
        
        {autonomousMode && (
          <div className="flex items-center gap-1 text-xs text-amber-400">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
            <span className="font-mono">Autonomous mode</span>
          </div>
        )}
      </div>
    </div>
  );
}