'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import TeamStatus from '@/components/TeamStatus';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Project {
  id: number;
  title: string;
  description: string;
  status: string;
  mode: string;
  created_at: string;
}

export default function WorkQueue() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showTeamStatus, setShowTeamStatus] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<number | undefined>();

  // New task form
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    mode: 'autonomous', // 'chat', 'autonomous', or 'research'
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      const data = await response.json();
      setProjects(data.projects || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setLoading(false);
    }
  };

  const submitTask = async () => {
    if (!newTask.title || !newTask.description) {
      alert('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        newTask.mode === 'autonomous' ? '/api/run-autonomous' :
        newTask.mode === 'research' ? '/api/run-research' :
        '/api/run-project';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description,
          topic: newTask.title,
          focus_areas: newTask.description,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNewTask({ title: '', description: '', priority: 'medium', mode: 'autonomous' });

        // Show team status dialog for autonomous mode
        if (newTask.mode === 'autonomous') {
          setActiveSessionId(data.projectId || data.sessionId);
          setShowTeamStatus(true);
          setSubmitting(false);

          // Note: TeamStatus component will handle completion and redirect
        } else if (newTask.mode === 'research') {
          setSubmitting(false);
          alert(`Research complete!\n\n${data.reports?.length || 0} reports generated`);
          fetchProjects();
        } else {
          setSubmitting(false);
          alert('Task submitted! Check the main chat to see your agents working.');
          fetchProjects();
        }
      } else {
        setSubmitting(false);
        alert(`Error: ${data.error || 'Failed to submit task'}`);
      }
    } catch (error) {
      console.error('Error submitting task:', error);
      setSubmitting(false);
      alert('Failed to submit task');
    }
  };

  const handleTeamComplete = () => {
    setShowTeamStatus(false);
    setActiveSessionId(undefined);
    fetchProjects();
    alert('Team has finished! Check the PR review page.');
  };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-500/10 border-green-500/30 text-green-400';
      case 'completed':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      case 'pending':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      default:
        return 'bg-[#00FF41]/10 border-[#00FF41]/30 text-[#00FF41]';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-500/10 border-red-500/30 text-red-400';
      case 'high':
        return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
      case 'medium':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400';
      case 'low':
        return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
      default:
        return 'bg-[#00FF41]/10 border-[#00FF41]/30 text-[#00FF41]';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-[#00FF41]">
        Loading work queue...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-[#00FF41] font-mono">
          Work Queue
        </h2>
        <p className="text-sm text-[#E0E0E0]/60 mt-1">
          Manage active projects and queue new tasks
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Add New Task */}
        <div className="lg:col-span-1">
          <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6 sticky top-6">
            <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
              ➕ Add New Task
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-mono text-[#E0E0E0]/80 mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Build a login page"
                  className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#00FF41]"
                />
              </div>

              <div>
                <label className="block text-sm font-mono text-[#E0E0E0]/80 mb-2">
                  Project Brief
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) =>
                    setNewTask({ ...newTask, description: e.target.value })
                  }
                  placeholder="I need a responsive login page with email/password fields, validation, and a forgot password link..."
                  className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#00FF41]"
                  rows={8}
                />
              </div>

              <div>
                <label className="block text-sm font-mono text-[#E0E0E0]/80 mb-2">
                  Priority
                </label>
                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({ ...newTask, priority: e.target.value })
                  }
                  className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#00FF41]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              {/* Mode Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-mono text-[#E0E0E0]/80 mb-2">
                  Team Mode
                </label>
                <div className="space-y-2">
                  <label className="flex items-start gap-3 cursor-pointer group p-3 bg-[#0A0A0A] border border-primary/30 rounded hover:border-primary/50 transition-colors">
                    <input
                      type="radio"
                      name="mode"
                      value="autonomous"
                      checked={newTask.mode === 'autonomous'}
                      onChange={(e) => setNewTask({ ...newTask, mode: e.target.value })}
                      className="mt-0.5 w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-mono text-primary font-bold">
                        🤖 Autonomous Coding
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Engineers write code and create a PR
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer group p-3 bg-[#0A0A0A] border border-primary/30 rounded hover:border-primary/50 transition-colors">
                    <input
                      type="radio"
                      name="mode"
                      value="research"
                      checked={newTask.mode === 'research'}
                      onChange={(e) => setNewTask({ ...newTask, mode: e.target.value })}
                      className="mt-0.5 w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-mono text-primary font-bold">
                        🔍 Research Mode
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Analysts research trends and write reports
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer group p-3 bg-[#0A0A0A] border border-primary/30 rounded hover:border-primary/50 transition-colors">
                    <input
                      type="radio"
                      name="mode"
                      value="chat"
                      checked={newTask.mode === 'chat'}
                      onChange={(e) => setNewTask({ ...newTask, mode: e.target.value })}
                      className="mt-0.5 w-4 h-4"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-mono text-primary font-bold">
                        💬 Chat Discussion
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Team discusses in chat without code/reports
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <button
                onClick={submitTask}
                disabled={submitting}
                className="w-full py-3 bg-primary text-primary-foreground font-mono font-bold rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-lg hover:shadow-primary/20"
              >
                {submitting ?
                  (newTask.mode === 'autonomous' ? '⚙️ Building...' :
                   newTask.mode === 'research' ? '🔍 Researching...' :
                   'Submitting...') :
                  (newTask.mode === 'autonomous' ? '🚀 Start Build' :
                   newTask.mode === 'research' ? '🔍 Start Research' :
                   '💬 Start Chat')}
              </button>

              {newTask.mode === 'autonomous' ? (
                <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded">
                  <p className="text-xs text-blue-400 text-center">
                    ⚡ Engineers will write code, commit changes, and create a PR
                  </p>
                </div>
              ) : newTask.mode === 'research' ? (
                <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded">
                  <p className="text-xs text-purple-400 text-center">
                    📊 Analysts will research trends and generate reports for decision-making
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#E0E0E0]/40 text-center">
                  Team will discuss the project in chat without taking action
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Active Projects */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
              📋 Active Projects
            </h3>

            {projects.length === 0 ? (
              <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-12 text-center">
                <p className="text-[#E0E0E0]/60 mb-2">No projects yet</p>
                <p className="text-sm text-[#E0E0E0]/40">
                  Add a task to get started
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6 hover:border-[#00FF41]/60 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-mono text-[#00FF41]/60">
                            #{project.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs border ${getStatusColor(
                              project.status
                            )}`}
                          >
                            {project.status}
                          </span>
                          <span className="px-2 py-0.5 rounded text-xs border bg-purple-500/10 border-purple-500/30 text-purple-400">
                            {project.mode}
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-[#E0E0E0] mb-2">
                          {project.title}
                        </h4>
                        <p className="text-sm text-[#E0E0E0]/70 line-clamp-2">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-[#00FF41]/20">
                      <span className="text-xs text-[#E0E0E0]/40">
                        Created {formatDistanceToNow(new Date(project.created_at))}{' '}
                        ago
                      </span>
                      <a
                        href="/"
                        className="text-xs text-[#00FF41] hover:underline"
                      >
                        View in Chat →
                      </a>
                    </div>

                    {/* Progress indicator */}
                    <div className="mt-4">
                      <div className="w-full h-1.5 bg-[#0A0A0A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#00FF41] transition-all"
                          style={{
                            width:
                              project.status === 'completed'
                                ? '100%'
                                : project.status === 'active'
                                ? '60%'
                                : '30%',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Scheduled Runs (Placeholder) */}
          <div>
            <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
              ⏰ Scheduled Runs
            </h3>
            <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-12 text-center">
              <p className="text-[#E0E0E0]/60 mb-2">Coming soon</p>
              <p className="text-sm text-[#E0E0E0]/40">
                Schedule your AI team to work autonomously at specific times
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Team Status Dialog */}
      <Dialog open={showTeamStatus} onOpenChange={setShowTeamStatus}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-mono">
              🤖 Team is Building...
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <TeamStatus
              sessionId={activeSessionId}
              onComplete={handleTeamComplete}
            />
          </div>
          <div className="text-xs text-muted-foreground text-center">
            This dialog will close automatically when the team finishes
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
