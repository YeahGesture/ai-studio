'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Target, Zap } from 'lucide-react';

export interface Commitment {
  id: string;
  title: string;
  description: string;
  deadline?: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'in-progress' | 'overdue' | 'completed';
  category: 'work' | 'personal' | 'health' | 'learning';
}

interface CommitmentReminderProps {
  commitments?: Commitment[];
  onCommitmentAction?: (commitmentId: string, action: 'start' | 'complete' | 'snooze') => void;
  showDismiss?: boolean;
}

export function CommitmentReminder({ 
  commitments = [], 
  onCommitmentAction,
  showDismiss = true 
}: CommitmentReminderProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!isVisible) return null;

  const pendingCommitments = commitments.filter(c => 
    c.status === 'pending' || c.status === 'overdue'
  );

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-[#FF0040] border-[#FF0040]';
      case 'high': return 'text-[#FFB000] border-[#FFB000]';
      case 'medium': return 'text-[#00D4FF] border-[#00D4FF]';
      default: return 'text-[#00FF41] border-[#00FF41]';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <Zap className="w-4 h-4" />;
      case 'medium': return <Target className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getCategoryEmoji = (category: string) => {
    switch (category) {
      case 'work': return '💼';
      case 'personal': return '🏠';
      case 'health': return '💪';
      case 'learning': return '📚';
      default: return '🎯';
    }
  };

  const formatTimeRemaining = (deadline?: Date) => {
    if (!deadline) return null;
    const now = currentTime;
    const diff = deadline.getTime() - now.getTime();
    
    if (diff < 0) return 'OVERDUE';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h`;
    return 'Due soon';
  };

  return (
    <div className="commitment-reminder fixed bottom-4 right-4 z-50 max-w-md animate-slide-in">
      {/* Main Alert Card */}
      <div className="bg-[#0A0A0A] border border-[#FF0040] rounded-lg p-6 shadow-2xl terminal-overlay">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="text-2xl animate-pulse-soft">⚠️</div>
            <div>
              <h3 className="text-lg font-bold terminal-glow text-[#FF0040] font-mono">
                ARE YOU NOT COMMITTING?
              </h3>
              <p className="text-xs text-[#B0B0B0] font-mono">
                {pendingCommitments.length} pending commitment{pendingCommitments.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          
          {showDismiss && (
            <button
              onClick={() => setIsVisible(false)}
              className="text-[#808080] hover:text-[#FF0040] text-xs font-mono transition-colors"
            >
              [DISMISS]
            </button>
          )}
        </div>

        {/* Current Time */}
        <div className="mb-4 p-2 bg-[#1A1A1A] rounded border border-[#2A2A2A]">
          <div className="text-xs font-mono text-[#00FF41] flex items-center gap-2">
            <Clock className="w-3 h-3" />
            SYSTEM TIME: {currentTime.toLocaleTimeString()}
          </div>
        </div>

        {/* Commitments List */}
        {pendingCommitments.length > 0 ? (
          <div className="space-y-3 mb-4">
            {pendingCommitments.slice(0, 3).map((commitment) => {
              const priorityColor = getPriorityColor(commitment.priority);
              const priorityIcon = getPriorityIcon(commitment.priority);
              const categoryEmoji = getCategoryEmoji(commitment.category);
              const timeRemaining = formatTimeRemaining(commitment.deadline);
              
              return (
                <div 
                  key={commitment.id}
                  className={`bg-[#1A1A1A] rounded p-3 border-l-4 ${priorityColor} hover:bg-[#2A2A2A] transition-colors`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{categoryEmoji}</span>
                      <div className={`flex items-center gap-1 ${priorityColor}`}>
                        {priorityIcon}
                        <span className="text-xs font-mono uppercase">
                          {commitment.priority}
                        </span>
                      </div>
                    </div>
                    
                    {timeRemaining && (
                      <div className={`text-xs font-mono ${
                        timeRemaining === 'OVERDUE' 
                          ? 'text-[#FF0040] animate-blink' 
                          : 'text-[#FFB000]'
                      }`}>
                        {timeRemaining}
                      </div>
                    )}
                  </div>
                  
                  <h4 className="text-sm font-semibold text-[#E0E0E0] mb-1">
                    {commitment.title}
                  </h4>
                  
                  <p className="text-xs text-[#B0B0B0] mb-3 line-clamp-2">
                    {commitment.description}
                  </p>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => onCommitmentAction?.(commitment.id, 'start')}
                      className="px-2 py-1 bg-[#00FF41] text-black text-xs font-mono rounded hover:bg-[#00FF41]/80 transition-colors"
                    >
                      START
                    </button>
                    <button
                      onClick={() => onCommitmentAction?.(commitment.id, 'complete')}
                      className="px-2 py-1 bg-[#00D4FF] text-black text-xs font-mono rounded hover:bg-[#00D4FF]/80 transition-colors"
                    >
                      DONE
                    </button>
                    <button
                      onClick={() => onCommitmentAction?.(commitment.id, 'snooze')}
                      className="px-2 py-1 border border-[#2A2A2A] text-[#808080] text-xs font-mono rounded hover:border-[#00FF41] hover:text-[#00FF41] transition-colors"
                    >
                      SNOOZE
                    </button>
                  </div>
                </div>
              );
            })}
            
            {pendingCommitments.length > 3 && (
              <div className="text-center py-2">
                <span className="text-xs font-mono text-[#808080]">
                  +{pendingCommitments.length - 3} more commitments...
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-sm text-[#00FF41] font-mono">
              ALL COMMITMENTS UP TO DATE
            </p>
            <p className="text-xs text-[#808080] font-mono">
              System status: OPTIMAL
            </p>
          </div>
        )}

        {/* Footer Stats */}
        <div className="border-t border-[#2A2A2A] pt-3 mt-4">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-[#808080]">
              ACTIVE SESSIONS: {commitments.filter(c => c.status === 'in-progress').length}
            </span>
            <span className="text-[#808080]">
              COMPLETION RATE: {Math.round((commitments.filter(c => c.status === 'completed').length / (commitments.length || 1)) * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}