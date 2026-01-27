'use client';

import { useState, useEffect, useCallback } from 'react';
import { Commitment } from '@/components/CommitmentReminder';

// Mock data for demonstration
const mockCommitments: Commitment[] = [
  {
    id: '1',
    title: 'Complete Project Proposal',
    description: 'Finish the Q4 project proposal document and send it to the stakeholders for review.',
    deadline: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    priority: 'critical',
    status: 'pending',
    category: 'work'
  },
  {
    id: '2',
    title: 'Daily Exercise Routine',
    description: '30-minute workout session including cardio and strength training.',
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    priority: 'high',
    status: 'pending',
    category: 'health'
  },
  {
    id: '3',
    title: 'Learn TypeScript Advanced Patterns',
    description: 'Study advanced TypeScript patterns and complete the online course module.',
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    priority: 'medium',
    status: 'pending',
    category: 'learning'
  },
  {
    id: '4',
    title: 'Call Mom',
    description: 'Weekly check-in call with family to catch up on recent events.',
    deadline: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago (overdue)
    priority: 'medium',
    status: 'overdue',
    category: 'personal'
  },
  {
    id: '5',
    title: 'Code Review',
    description: 'Review pull requests from team members and provide feedback.',
    priority: 'low',
    status: 'in-progress',
    category: 'work'
  }
];

export interface UseCommitmentsReturn {
  commitments: Commitment[];
  loading: boolean;
  error: string | null;
  addCommitment: (commitment: Omit<Commitment, 'id'>) => void;
  updateCommitment: (id: string, updates: Partial<Commitment>) => void;
  deleteCommitment: (id: string) => void;
  handleCommitmentAction: (commitmentId: string, action: 'start' | 'complete' | 'snooze') => void;
  refreshCommitments: () => void;
}

export function useCommitments(): UseCommitmentsReturn {
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize with mock data
  useEffect(() => {
    const timer = setTimeout(() => {
      setCommitments(mockCommitments);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Update overdue status
  useEffect(() => {
    const updateOverdueStatus = () => {
      setCommitments(prev => 
        prev.map(commitment => {
          if (commitment.deadline && commitment.status === 'pending') {
            const isOverdue = commitment.deadline.getTime() < Date.now();
            return {
              ...commitment,
              status: isOverdue ? 'overdue' as const : commitment.status
            };
          }
          return commitment;
        })
      );
    };

    const interval = setInterval(updateOverdueStatus, 60000); // Check every minute
    updateOverdueStatus(); // Initial check

    return () => clearInterval(interval);
  }, []);

  const addCommitment = useCallback((newCommitment: Omit<Commitment, 'id'>) => {
    const commitment: Commitment = {
      ...newCommitment,
      id: `commitment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    setCommitments(prev => [...prev, commitment]);
  }, []);

  const updateCommitment = useCallback((id: string, updates: Partial<Commitment>) => {
    setCommitments(prev =>
      prev.map(commitment =>
        commitment.id === id
          ? { ...commitment, ...updates }
          : commitment
      )
    );
  }, []);

  const deleteCommitment = useCallback((id: string) => {
    setCommitments(prev => prev.filter(commitment => commitment.id !== id));
  }, []);

  const handleCommitmentAction = useCallback((commitmentId: string, action: 'start' | 'complete' | 'snooze') => {
    setCommitments(prev =>
      prev.map(commitment => {
        if (commitment.id !== commitmentId) return commitment;

        switch (action) {
          case 'start':
            return {
              ...commitment,
              status: 'in-progress' as const
            };
          
          case 'complete':
            return {
              ...commitment,
              status: 'completed' as const
            };
          
          case 'snooze':
            const newDeadline = commitment.deadline 
              ? new Date(commitment.deadline.getTime() + 30 * 60 * 1000) // Add 30 minutes
              : new Date(Date.now() + 30 * 60 * 1000);
            
            return {
              ...commitment,
              deadline: newDeadline,
              status: 'pending' as const
            };
          
          default:
            return commitment;
        }
      })
    );
  }, []);

  const refreshCommitments = useCallback(() => {
    setLoading(true);
    setError(null);
    
    // Simulate API call
    setTimeout(() => {
      setCommitments(mockCommitments);
      setLoading(false);
    }, 1000);
  }, []);

  return {
    commitments,
    loading,
    error,
    addCommitment,
    updateCommitment,
    deleteCommitment,
    handleCommitmentAction,
    refreshCommitments
  };
}