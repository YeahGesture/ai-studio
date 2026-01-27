'use client';

interface ChatModeIndicatorProps {
  mode: 'chat' | 'execute';
}

export function ChatModeIndicator({ mode }: ChatModeIndicatorProps) {
  if (mode === 'execute') {
    return (
      <div className="px-3 py-1.5 bg-[#00FF41]/10 border border-[#00FF41]/30 rounded text-xs flex items-center gap-2">
        <span>⚡</span>
        <span className="text-[#00FF41] font-semibold">Execute Mode</span>
        <span className="text-[#808080]">• Can write files</span>
      </div>
    );
  }

  return (
    <div className="px-3 py-1.5 bg-[#2A2A2A] border border-[#3A3A3A] rounded text-xs flex items-center gap-2">
      <span>💬</span>
      <span className="text-[#E0E0E0] font-semibold">Chat Mode</span>
      <span className="text-[#808080]">• Read-only</span>
    </div>
  );
}
