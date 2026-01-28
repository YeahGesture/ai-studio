/**
 * AgentAvatar Component
 * Consistent agent representation with role colors and status
 */

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { agents, components } from '@/lib/design-system';
import { StatusIndicator } from './status-indicator';

type AgentRole = 'ceo' | 'designer' | 'engineer' | 'user' | 'team';
type AgentStatus = 'active' | 'thinking' | 'idle' | 'error';

interface AgentAvatarProps {
  role: AgentRole;
  status?: AgentStatus;
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
  showStatus?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeConfig = {
  xs: {
    container: 'w-6 h-6',
    icon: 'text-sm',
    status: 'sm' as const,
    statusOffset: '-top-0.5 -right-0.5',
  },
  sm: {
    container: 'w-8 h-8',
    icon: 'text-lg',
    status: 'sm' as const,
    statusOffset: '-top-1 -right-1',
  },
  base: {
    container: 'w-10 h-10',
    icon: 'text-xl',
    status: 'md' as const,
    statusOffset: '-top-1 -right-1',
  },
  lg: {
    container: 'w-12 h-12',
    icon: 'text-2xl',
    status: 'md' as const,
    statusOffset: '-top-1.5 -right-1.5',
  },
  xl: {
    container: 'w-16 h-16',
    icon: 'text-3xl',
    status: 'lg' as const,
    statusOffset: '-top-2 -right-2',
  },
};

const getRoleConfig = (role: AgentRole) => {
  if (role === 'user') {
    return {
      icon: '👤',
      color: '#00FF41',
      gradient: 'linear-gradient(135deg, #00FF41 0%, #00CC66 100%)',
    };
  }
  
  return agents[role] || agents.team;
};

export function AgentAvatar({
  role,
  status,
  size = 'base',
  showStatus = false,
  className,
  onClick,
}: AgentAvatarProps) {
  const roleConfig = getRoleConfig(role);
  const sizeStyles = sizeConfig[size];

  return (
    <motion.div
      className={cn(
        'relative flex-shrink-0',
        className
      )}
      whileTap={onClick ? { scale: 0.95 } : undefined}
      transition={{ duration: 0.1 }}
    >
      <motion.button
        className={cn(
          'relative rounded-full border-2 flex items-center justify-center overflow-hidden transition-all duration-200',
          sizeStyles.container,
          onClick ? 'cursor-pointer hover:scale-105' : 'cursor-default',
          'bg-[#1A1A1A] border-[#2A2A2A]'
        )}
        style={{
          borderColor: roleConfig.color,
          boxShadow: `0 0 0 1px ${roleConfig.color}20`,
        }}
        onClick={onClick}
        disabled={!onClick}
        whileHover={onClick ? {
          borderColor: roleConfig.color,
          boxShadow: `0 0 0 2px ${roleConfig.color}40, 0 0 20px ${roleConfig.color}20`,
        } : undefined}
        initial={false}
      >
        {/* Background gradient */}
        <div
          className="absolute inset-0 opacity-10"
          style={{ background: roleConfig.gradient }}
        />
        
        {/* Agent icon */}
        <span className={cn('relative z-10', sizeStyles.icon)}>
          {roleConfig.icon}
        </span>
      </motion.button>

      {/* Status indicator */}
      {showStatus && status && (
        <div className={cn(
          'absolute',
          sizeStyles.statusOffset
        )}>
          <StatusIndicator 
            status={status} 
            size={sizeStyles.status}
          />
        </div>
      )}
    </motion.div>
  );
}