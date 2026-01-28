'use client';

import { motion } from 'framer-motion';
import { Zap, MessageCircle, Users, Sparkles } from 'lucide-react';

type ChatMode = 'team' | 'ceo' | 'designer' | 'engineer';

interface EmptyStateProps {
  chatMode: ChatMode;
  autonomousMode: boolean;
  agentName?: string;
}

export function EmptyState({ chatMode, autonomousMode, agentName }: EmptyStateProps) {
  const getEmptyStateConfig = () => {
    if (autonomousMode && chatMode === 'team') {
      return {
        icon: Zap,
        title: 'Autonomous Mode Ready',
        description: 'Describe what you want built. Your AI team will code it and create a pull request.',
        subtitle: 'One request → Real code → PR for review',
        gradient: 'from-amber-400 to-orange-500',
        iconBg: 'bg-amber-400/20 border-amber-400/40',
        iconColor: 'text-amber-400'
      };
    }
    
    if (chatMode === 'team') {
      return {
        icon: Users,
        title: 'Team Meeting Ready',
        description: 'Start a conversation with your 3-agent AI team. They\'ll collaborate to help you build.',
        subtitle: 'CEO × Designer × Engineer working together',
        gradient: 'from-green-400 to-blue-500',
        iconBg: 'bg-gradient-to-br from-green-400/20 to-blue-500/20 border-green-400/40',
        iconColor: 'text-green-400'
      };
    }
    
    return {
      icon: MessageCircle,
      title: `Chat with ${agentName}`,
      description: `Start a 1-on-1 conversation with your ${agentName}. They remember everything from past conversations.`,
      subtitle: 'Persistent memory across all sessions',
      gradient: 'from-green-400 to-emerald-500',
      iconBg: 'bg-green-400/20 border-green-400/40',
      iconColor: 'text-green-400'
    };
  };

  const config = getEmptyStateConfig();
  const IconComponent = config.icon;

  const features = autonomousMode ? [
    'Write production-ready code',
    'Commit to git automatically',
    'Create pull requests for review',
    'No endless back-and-forth'
  ] : chatMode === 'team' ? [
    'Strategic planning with CEO',
    'UI/UX design from Designer',
    'Technical implementation by Engineer',
    'Real-time collaboration'
  ] : [
    'Specialized expertise',
    'Continuous conversation memory',
    'Context-aware responses',
    'Deep domain knowledge'
  ];

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-md"
      >
        {/* Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className={`w-20 h-20 ${config.iconBg} border rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}
        >
          <IconComponent className={`w-10 h-10 ${config.iconColor}`} />
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`text-2xl font-bold font-mono bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent mb-3`}
        >
          {config.title}
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-secondary leading-relaxed mb-2"
        >
          {config.description}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-sm text-muted font-mono mb-8"
        >
          {config.subtitle}
        </motion.p>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-2 gap-3 text-sm"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="flex items-center gap-2 text-left p-3 bg-surface-hover rounded-lg border border-primary/10"
            >
              <Sparkles className="w-4 h-4 text-green-400 flex-shrink-0" />
              <span className="text-secondary text-xs leading-tight">{feature}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full text-sm text-green-400 font-mono">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Ready to start
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}