'use client';

interface ModeToggleProps {
  value: 'manual' | 'autonomous' | null;
  onChange: (mode: 'manual' | 'autonomous') => void;
  disabled?: boolean;
}

export function ModeToggle({ value, onChange, disabled = false }: ModeToggleProps) {
  return (
    <div className="bg-[#0A0A0A] border border-[#2A2A2A] rounded-2xl p-4">
      <div className="mb-3">
        <h3 className="text-[#E0E0E0] text-sm font-semibold mb-1">Operation Mode</h3>
        <p className="text-[#808080] text-xs">Choose how the team should execute tasks</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Manual Mode - Approval Required */}
        <button
          type="button"
          onClick={() => onChange('manual')}
          disabled={disabled}
          className={`
            p-4 rounded-xl border-2 transition-all text-left
            ${value === 'manual'
              ? 'border-[#00FF41] bg-[#00FF41]/10'
              : 'border-[#2A2A2A] bg-[#1A1A1A] hover:border-[#3A3A3A]'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-start gap-3 mb-2">
            <span className="text-2xl">🎯</span>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-semibold text-sm ${value === 'manual' ? 'text-[#00FF41]' : 'text-[#E0E0E0]'}`}>
                  Manual Mode
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#00FF41]/20 text-[#00FF41]">
                  Safer
                </span>
              </div>
            </div>
          </div>

          <ul className="text-xs text-[#808080] space-y-1 ml-9">
            <li>✓ Approval required for file changes</li>
            <li>✓ Review diffs before commit</li>
            <li>✓ Control every step</li>
          </ul>
        </button>

        {/* Autonomous Mode - Fully Automated */}
        <button
          type="button"
          onClick={() => onChange('autonomous')}
          disabled={disabled}
          className={`
            p-4 rounded-xl border-2 transition-all text-left
            ${value === 'autonomous'
              ? 'border-[#FFAA00] bg-[#FFAA00]/10'
              : 'border-[#2A2A2A] bg-[#1A1A1A] hover:border-[#3A3A3A]'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-start gap-3 mb-2">
            <span className="text-2xl">🚀</span>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-semibold text-sm ${value === 'autonomous' ? 'text-[#FFAA00]' : 'text-[#E0E0E0]'}`}>
                  Autonomous Mode
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FFAA00]/20 text-[#FFAA00]">
                  Faster
                </span>
              </div>
            </div>
          </div>

          <ul className="text-xs text-[#808080] space-y-1 ml-9">
            <li>⚡ Instant file writing</li>
            <li>⚡ Auto commit & push</li>
            <li>⚡ Fully automated workflow</li>
          </ul>
        </button>
      </div>

      {value && (
        <div className="mt-3 p-3 rounded-lg bg-[#1A1A1A] border border-[#2A2A2A]">
          <p className="text-xs text-[#808080]">
            <span className={value === 'manual' ? 'text-[#00FF41]' : 'text-[#FFAA00]'}>
              {value === 'manual' ? '🎯 Manual mode selected' : '🚀 Autonomous mode selected'}
            </span>
            {' - '}Team will {value === 'manual' ? 'request approval before making changes' : 'execute changes immediately'}
          </p>
        </div>
      )}
    </div>
  );
}
