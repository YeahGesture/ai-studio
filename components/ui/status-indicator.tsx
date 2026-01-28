/**
 * StatusIndicator Component
 * Shows agent status with consistent styling and animations
 */

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { colors } from '@/lib/design-system';

interface StatusIndicatorProps {
  status: 'active' | 'thinking' | 'idle' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const statusConfig = {
  active: {
    color: colors.status.success,
    label: 'Active',
    bgClass: 'bg-green-500/20',
    borderClass: 'border-green-500/50',
  },
  thinking: {
    color: colors.status.warning,
    label: 'Thinking',
    bgClass: 'bg-amber-500/20',
    borderClass: 'border-amber-500/50',
  },
  idle: {
    color: colors.status.neutral,
    label: 'Idle',
    bgClass: 'bg-gray-500/20',
    borderClass: 'border-gray-500/50',
  },
  error: {
    color: colors.status.error,
    label: 'Error',
    bgClass: 'bg-red-500/20',
    borderClass: 'border-red-500/50',
  },
};

const sizeConfig = {
  sm: {
    dot: 'w-2 h-2',
    text: 'text-xs',
    spacing: 'gap-1.5',
  },
  md: {
    dot: 'w-3 h-3',
    text: 'text-sm',
    spacing: 'gap-2',
  },
  lg: {
    dot: 'w-4 h-4',
    text: 'text-base',
    spacing: 'gap-2.5',
  },
};

export function StatusIndicator({ 
  status, 
  size = 'md', 
  showLabel = false,
  className 
}: StatusIndicatorProps) {
  const config = statusConfig[status];
  const sizeStyles = sizeConfig[size];

  return (
    <div className={cn(
      'flex items-center',
      sizeStyles.spacing,
      className
    )}>
      <div className={cn(
        'relative rounded-full border',
        sizeStyles.dot,
        config.bgClass,
        config.borderClass
      )}>
        <motion.div
          className={cn(
            'absolute inset-0 rounded-full',
            config.bgClass
          )}
          style={{ backgroundColor: config.color }}
          animate={
            status === 'thinking'
              ? {
                  scale: [1, 1.2, 1],
                  opacity: [0.8, 0.3, 0.8],
                }
              : status === 'active'
              ? {
                  scale: [1, 1.1, 1],
                  opacity: [0.8, 1, 0.8],
                }
              : {}
          }
          transition={{
            duration: status === 'thinking' ? 1.5 : 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <div
          className={cn('absolute inset-0.5 rounded-full')}
          style={{ backgroundColor: config.color }}
        />
      </div>
      
      {showLabel && (
        <span
          className={cn(
            'font-medium',
            sizeStyles.text
          )}
          style={{ color: config.color }}
        >
          {config.label}
        </span>
      )}
    </div>
  );
}