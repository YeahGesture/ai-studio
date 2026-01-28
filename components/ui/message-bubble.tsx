/**
 * MessageBubble Component
 * Clean, accessible message display with proper styling
 */

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { colors, motion as motionConfig } from '@/lib/design-system';
import { AgentAvatar } from './agent-avatar';
import { MessageContent } from '../MessageContent';

type AgentRole = 'ceo' | 'designer' | 'engineer' | 'user' | 'team';

interface MessageBubbleProps {
  content: string;
  sender: AgentRole;
  timestamp?: Date;
  senderName?: string;
  isLoading?: boolean;
  className?: string;
}

const getRoleColor = (role: AgentRole): string => {
  const roleColors = {
    ceo: colors.terminal.blue,
    designer: colors.terminal.amber,
    engineer: colors.terminal.green,
    user: colors.terminal.green,
    team: colors.terminal.green,
  };
  return roleColors[role];
};

export function MessageBubble({
  content,
  sender,
  timestamp,
  senderName,
  isLoading = false,
  className,
}: MessageBubbleProps) {
  const isUser = sender === 'user';
  const roleColor = getRoleColor(sender);

  return (
    <motion.div
      className={cn(
        'flex gap-3 max-w-full',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
      variants={motionConfig.variants.slideUp}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {/* Avatar */}
      <AgentAvatar
        role={sender}
        status={isLoading ? 'thinking' : 'active'}
        size="sm"
        showStatus={isLoading}
        className="flex-shrink-0"
      />

      {/* Message content */}
      <div className={cn(
        'flex flex-col flex-1 min-w-0',
        isUser ? 'items-end' : 'items-start'
      )}>
        {/* Header with name and timestamp */}
        {!isUser && (senderName || timestamp) && (
          <div className="flex items-center gap-2 mb-1 px-1">
            {senderName && (
              <span 
                className="text-sm font-semibold font-mono"
                style={{ color: roleColor }}
              >
                {senderName}
              </span>
            )}
            {timestamp && (
              <span className="text-xs" style={{ color: colors.text.tertiary }}>
                {timestamp.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            )}
          </div>
        )}

        {/* Message bubble */}
        <motion.div
          className={cn(
            'rounded-2xl px-4 py-3 shadow-sm border max-w-[85%]',
            isUser 
              ? 'bg-[#00FF41] text-[#0A0A0A] border-[#00FF41]' 
              : 'bg-[#1A1A1A] text-[#E0E0E0] border-[#2A2A2A]'
          )}
          whileHover={{ 
            scale: 1.02,
            transition: { duration: 0.15 }
          }}
          style={!isUser ? {
            borderColor: `${roleColor}30`,
            boxShadow: `0 0 0 1px ${roleColor}10`,
          } : undefined}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="flex space-x-1">
                <motion.div
                  className="w-1.5 h-1.5 bg-current rounded-full"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1.4, delay: 0 }}
                />
                <motion.div
                  className="w-1.5 h-1.5 bg-current rounded-full"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1.4, delay: 0.2 }}
                />
                <motion.div
                  className="w-1.5 h-1.5 bg-current rounded-full"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1.4, delay: 0.4 }}
                />
              </div>
              <span className="text-sm opacity-70">
                {senderName || 'Agent'} is thinking...
              </span>
            </div>
          ) : (
            <MessageContent content={content} isUser={isUser} />
          )}
        </motion.div>

        {/* User timestamp */}
        {isUser && timestamp && (
          <div className="text-xs mt-1 px-1" style={{ color: colors.text.tertiary }}>
            {timestamp.toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}