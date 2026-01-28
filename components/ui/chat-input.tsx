/**
 * ChatInput Component
 * Modern, accessible chat input with proper mobile support
 */

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { colors } from '@/lib/design-system';

interface ChatInputProps {
  onSubmit: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
  autonomousMode?: boolean;
  maxLength?: number;
  className?: string;
}

export function ChatInput({
  onSubmit,
  placeholder = 'Type your message...',
  disabled = false,
  autonomousMode = false,
  maxLength = 2000,
  className,
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [rows, setRows] = useState(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxRows = 6;
  const minRows = 1;

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const updateRows = () => {
      // Reset height to calculate new height
      textarea.style.height = 'auto';
      
      // Calculate line height
      const style = window.getComputedStyle(textarea);
      const lineHeight = parseInt(style.lineHeight);
      
      // Calculate new rows
      const newRows = Math.min(
        Math.max(Math.ceil(textarea.scrollHeight / lineHeight), minRows),
        maxRows
      );
      
      setRows(newRows);
      textarea.style.height = `${newRows * lineHeight}px`;
    };

    updateRows();
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || disabled) return;
    
    onSubmit(message.trim());
    setMessage('');
    setRows(1);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const canSubmit = message.trim().length > 0 && !disabled;

  return (
    <motion.form
      onSubmit={handleSubmit}
      className={cn(
        'flex items-end gap-3 p-4 bg-[#1A1A1A] border-t border-[#2A2A2A]',
        'safe-area-bottom',
        className
      )}
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Autonomous mode indicator */}
      {autonomousMode && (
        <motion.div
          className="flex-shrink-0 p-2 rounded-lg bg-[#FF6B00]/10 border border-[#FF6B00]/30"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.3 }}
        >
          <Zap className="w-4 h-4 text-[#FF6B00]" />
        </motion.div>
      )}

      {/* Input area */}
      <div className="flex-1 relative">
        <div className={cn(
          'relative rounded-2xl border transition-all duration-200',
          'bg-[#0A0A0A] border-[#2A2A2A]',
          'focus-within:border-[#00FF41] focus-within:ring-1 focus-within:ring-[#00FF41]/30',
          disabled && 'opacity-50'
        )}>
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            rows={rows}
            className={cn(
              'w-full px-4 py-3 bg-transparent resize-none outline-none',
              'text-[#E0E0E0] placeholder-[#808080]',
              'leading-5 min-h-[44px]'
            )}
            style={{
              maxHeight: `${maxRows * 20}px`, // 20px line height
            }}
          />
          
          {/* Character counter */}
          {message.length > maxLength * 0.8 && (
            <div className={cn(
              'absolute bottom-2 right-3 text-xs',
              message.length >= maxLength 
                ? 'text-[#FF0040]' 
                : 'text-[#808080]'
            )}>
              {message.length}/{maxLength}
            </div>
          )}
        </div>
      </div>

      {/* Send button */}
      <motion.button
        type="submit"
        disabled={!canSubmit}
        className={cn(
          'flex-shrink-0 w-11 h-11 rounded-full flex items-center justify-center',
          'transition-all duration-200',
          canSubmit
            ? 'bg-[#00FF41] text-[#0A0A0A] hover:bg-[#00FF41]/90 shadow-lg hover:shadow-xl'
            : 'bg-[#2A2A2A] text-[#808080] cursor-not-allowed'
        )}
        whileTap={canSubmit ? { scale: 0.95 } : undefined}
        whileHover={canSubmit ? { scale: 1.05 } : undefined}
        transition={{ duration: 0.1 }}
      >
        <Send className="w-5 h-5" />
      </motion.button>
    </motion.form>
  );
}