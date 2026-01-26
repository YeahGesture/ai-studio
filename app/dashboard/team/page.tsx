'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';

interface Agent {
  id: number;
  name: string;
  role: string;
  expertise: string;
  backstory: string;
}

interface Learning {
  id: number;
  learning_type: string;
  lesson: string;
  confidence: number;
  created_at: string;
}

interface Material {
  id: number;
  title: string;
  content: string;
  material_type: string;
  uploaded_at: string;
}

export default function AgentManagement() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [learnings, setLearnings] = useState<Learning[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Material upload form
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    content: '',
    material_type: 'article',
  });

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(() => {
    if (selectedAgent) {
      fetchAgentLearnings(selectedAgent.id);
      fetchAgentMaterials(selectedAgent.id);
    }
  }, [selectedAgent]);

  const fetchAgents = async () => {
    try {
      const response = await fetch('/api/agents');
      const data = await response.json();
      setAgents(data.agents || []);
      if (data.agents?.length > 0) {
        setSelectedAgent(data.agents[0]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching agents:', error);
      setLoading(false);
    }
  };

  const fetchAgentLearnings = async (agentId: number) => {
    try {
      const response = await fetch(`/api/agents/${agentId}/learnings`);
      const data = await response.json();
      setLearnings(data.learnings || []);
    } catch (error) {
      console.error('Error fetching learnings:', error);
    }
  };

  const fetchAgentMaterials = async (agentId: number) => {
    try {
      const response = await fetch(`/api/agents/${agentId}/materials`);
      const data = await response.json();
      setMaterials(data.materials || []);
    } catch (error) {
      console.error('Error fetching materials:', error);
    }
  };

  const updateAgent = async () => {
    if (!selectedAgent) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/agents/${selectedAgent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expertise: selectedAgent.expertise,
          backstory: selectedAgent.backstory,
        }),
      });

      if (response.ok) {
        alert('Agent updated successfully!');
      }
    } catch (error) {
      console.error('Error updating agent:', error);
      alert('Failed to update agent');
    }
    setSaving(false);
  };

  const addMaterial = async () => {
    if (!selectedAgent || !newMaterial.title || !newMaterial.content) return;

    try {
      const response = await fetch(`/api/agents/${selectedAgent.id}/materials`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMaterial),
      });

      if (response.ok) {
        setNewMaterial({ title: '', content: '', material_type: 'article' });
        fetchAgentMaterials(selectedAgent.id);
      }
    } catch (error) {
      console.error('Error adding material:', error);
    }
  };

  const deleteMaterial = async (materialId: number) => {
    if (!selectedAgent || !confirm('Delete this material?')) return;

    try {
      await fetch(`/api/agents/${selectedAgent.id}/materials/${materialId}`, {
        method: 'DELETE',
      });
      fetchAgentMaterials(selectedAgent.id);
    } catch (error) {
      console.error('Error deleting material:', error);
    }
  };

  const deleteLearning = async (learningId: number) => {
    if (!selectedAgent || !confirm('Delete this learning?')) return;

    try {
      await fetch(`/api/agents/${selectedAgent.id}/learnings/${learningId}`, {
        method: 'DELETE',
      });
      fetchAgentLearnings(selectedAgent.id);
    } catch (error) {
      console.error('Error deleting learning:', error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-[#00FF41]">
        Loading agents...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Agent Selector */}
      <div className="flex gap-4">
        {agents.map((agent) => (
          <button
            key={agent.id}
            onClick={() => setSelectedAgent(agent)}
            className={`
              px-6 py-3 rounded border font-mono transition-colors
              ${
                selectedAgent?.id === agent.id
                  ? 'bg-[#00FF41]/10 border-[#00FF41] text-[#00FF41]'
                  : 'bg-[#1A1A1A] border-[#00FF41]/30 text-[#E0E0E0] hover:border-[#00FF41]/60'
              }
            `}
          >
            {agent.name}
          </button>
        ))}
      </div>

      {selectedAgent && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Profile */}
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
              <h2 className="text-xl font-bold text-[#00FF41] mb-4 font-mono">
                👤 {selectedAgent.name}
              </h2>
              <p className="text-sm text-[#E0E0E0]/60 mb-6">{selectedAgent.role}</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-mono text-[#00FF41] mb-2">
                    Expertise
                  </label>
                  <textarea
                    value={selectedAgent.expertise}
                    onChange={(e) =>
                      setSelectedAgent({ ...selectedAgent, expertise: e.target.value })
                    }
                    className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] font-mono focus:outline-none focus:border-[#00FF41]"
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-mono text-[#00FF41] mb-2">
                    Backstory
                  </label>
                  <textarea
                    value={selectedAgent.backstory}
                    onChange={(e) =>
                      setSelectedAgent({ ...selectedAgent, backstory: e.target.value })
                    }
                    className="w-full bg-[#0A0A0A] border border-[#00FF41]/30 rounded p-3 text-sm text-[#E0E0E0] font-mono focus:outline-none focus:border-[#00FF41]"
                    rows={6}
                  />
                </div>

                <button
                  onClick={updateAgent}
                  disabled={saving}
                  className="w-full py-2 bg-[#00FF41] text-[#0A0A0A] font-mono font-bold rounded hover:bg-[#00FF41]/90 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>

            {/* Learning Materials */}
            <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
              <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
                📚 Learning Materials
              </h3>

              {/* Add Material Form */}
              <div className="mb-6 p-4 bg-[#0A0A0A] border border-[#00FF41]/20 rounded">
                <input
                  type="text"
                  placeholder="Title"
                  value={newMaterial.title}
                  onChange={(e) =>
                    setNewMaterial({ ...newMaterial, title: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#00FF41]/30 rounded p-2 text-sm text-[#E0E0E0] mb-2 focus:outline-none focus:border-[#00FF41]"
                />
                <textarea
                  placeholder="Content (paste article, documentation, or examples)"
                  value={newMaterial.content}
                  onChange={(e) =>
                    setNewMaterial({ ...newMaterial, content: e.target.value })
                  }
                  className="w-full bg-[#1A1A1A] border border-[#00FF41]/30 rounded p-2 text-sm text-[#E0E0E0] mb-2 focus:outline-none focus:border-[#00FF41]"
                  rows={4}
                />
                <div className="flex gap-2">
                  <select
                    value={newMaterial.material_type}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, material_type: e.target.value })
                    }
                    className="flex-1 bg-[#1A1A1A] border border-[#00FF41]/30 rounded p-2 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#00FF41]"
                  >
                    <option value="article">Article</option>
                    <option value="documentation">Documentation</option>
                    <option value="example">Example</option>
                  </select>
                  <button
                    onClick={addMaterial}
                    className="px-4 py-2 bg-[#00FF41] text-[#0A0A0A] font-mono font-bold rounded hover:bg-[#00FF41]/90"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Materials List */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {materials.length === 0 ? (
                  <p className="text-sm text-[#E0E0E0]/60 text-center py-4">
                    No materials yet
                  </p>
                ) : (
                  materials.map((material) => (
                    <div
                      key={material.id}
                      className="p-3 bg-[#0A0A0A] border border-[#00FF41]/20 rounded"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-mono text-sm text-[#00FF41]">
                            {material.title}
                          </h4>
                          <p className="text-xs text-[#E0E0E0]/40 mt-1">
                            {material.material_type} • {formatDistanceToNow(new Date(material.uploaded_at))} ago
                          </p>
                        </div>
                        <button
                          onClick={() => deleteMaterial(material.id)}
                          className="text-red-500 hover:text-red-400 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-xs text-[#E0E0E0]/60 line-clamp-2">
                        {material.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Learnings */}
          <div>
            <div className="bg-[#1A1A1A] border border-[#00FF41]/30 rounded-lg p-6">
              <h3 className="text-lg font-bold text-[#00FF41] mb-4 font-mono">
                🧠 Learning History
              </h3>

              <div className="space-y-2 max-h-[800px] overflow-y-auto">
                {learnings.length === 0 ? (
                  <p className="text-sm text-[#E0E0E0]/60 text-center py-8">
                    No learnings yet. Agent will learn from conversations and PR feedback.
                  </p>
                ) : (
                  learnings.map((learning) => (
                    <div
                      key={learning.id}
                      className="p-4 bg-[#0A0A0A] border border-[#00FF41]/20 rounded"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span
                          className={`
                            px-2 py-1 rounded text-xs font-mono uppercase
                            ${
                              learning.learning_type === 'success'
                                ? 'bg-green-500/20 text-green-400'
                                : learning.learning_type === 'correction'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : learning.learning_type === 'preference'
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-purple-500/20 text-purple-400'
                            }
                          `}
                        >
                          {learning.learning_type}
                        </span>
                        <button
                          onClick={() => deleteLearning(learning.id)}
                          className="text-red-500 hover:text-red-400 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                      <p className="text-sm text-[#E0E0E0] mb-2">{learning.lesson}</p>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-[#1A1A1A] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#00FF41]"
                              style={{ width: `${(Number(learning.confidence) / 2.0) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-[#00FF41]">
                            {Number(learning.confidence).toFixed(1)}x confidence
                          </span>
                        </div>
                        <span className="text-xs text-[#E0E0E0]/40">
                          {formatDistanceToNow(new Date(learning.created_at))} ago
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
