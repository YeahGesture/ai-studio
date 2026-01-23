'use client';

import { useState } from 'react';

export default function Home() {
  const [projectBrief, setProjectBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResponses(null);

    try {
      const res = await fetch('/api/run-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectBrief }),
      });

      const data = await res.json();
      
      if (data.success) {
        setResponses(data.responses);
      } else {
        alert('Error: ' + data.error);
      }
    } catch (error) {
      alert('Error running project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 text-center">
          AI Studio
        </h1>
        <p className="text-gray-300 text-center mb-8">
          Your autonomous 3-agent team: CEO, Designer, Engineer
        </p>

        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={projectBrief}
            onChange={(e) => setProjectBrief(e.target.value)}
            placeholder="Describe your project... (e.g., 'Build a landing page for a meditation app')"
            className="w-full h-32 p-4 rounded-lg bg-gray-800 text-white border border-purple-500 focus:border-purple-400 focus:outline-none resize-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !projectBrief.trim()}
            className="w-full mt-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {loading ? 'Agents Working...' : 'Run Project'}
          </button>
        </form>

        {responses && (
          <div className="space-y-4">
            <div className="bg-gray-800 rounded-lg p-6 border border-blue-500">
              <h3 className="text-xl font-bold text-blue-400 mb-3">🎯 CEO</h3>
              <p className="text-gray-300 whitespace-pre-wrap">{responses.ceo}</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 border border-pink-500">
              <h3 className="text-xl font-bold text-pink-400 mb-3">🎨 Lead Designer</h3>
              <p className="text-gray-300 whitespace-pre-wrap">{responses.designer}</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 border border-green-500">
              <h3 className="text-xl font-bold text-green-400 mb-3">💻 Frontend Engineer</h3>
              <p className="text-gray-300 whitespace-pre-wrap">{responses.engineer}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}