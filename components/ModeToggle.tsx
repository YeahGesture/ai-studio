'use client';

interface ModeToggleProps {
  value: 'manual' | 'autonomous';
  onChange: (value: 'manual' | 'autonomous') => void;
  disabled?: boolean;
}

export function ModeToggle({ value, onChange, disabled = false }: ModeToggleProps) {
  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-lg p-4">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-[#E0E0E0] mb-1">Operation Mode</h3>
        <p className="text-xs text-[#808080]">
          Choose how your AI team works on this project
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Manual Mode */}
        <button
          onClick={() => !disabled && onChange('manual')}
          disabled={disabled}
          className={`
            relative p-4 rounded-lg border-2 transition-all text-left
            ${
              value === 'manual'
                ? 'border-[#00FF41] bg-[#00FF41]/10'
                : 'border-[#2A2A2A] bg-[#0A0A0A] hover:border-[#3A3A3A]'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {/* Icon */}
          <div className="text-2xl mb-2">🎯</div>

          {/* Title */}
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-bold text-[#E0E0E0]">Manual Mode</h4>
            <span className="text-xs px-1.5 py-0.5 bg-[#00FF41]/20 text-[#00FF41] rounded">
              Safer
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-[#808080] leading-relaxed">
            Review and approve each change before it's applied. You control when code is
            written, committed, and deployed.
          </p>

          {/* Features */}
          <ul className="mt-3 space-y-1">
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#00FF41]">✓</span>
              Approval required for file changes
            </li>
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#00FF41]">✓</span>
              Review diffs before commit
            </li>
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#00FF41]">✓</span>
              Control when to deploy
            </li>
          </ul>

          {/* Selected Indicator */}
          {value === 'manual' && (
            <div className="absolute top-2 right-2 w-5 h-5 bg-[#00FF41] rounded-full flex items-center justify-center">
              <svg
                className="w-3 h-3 text-[#0A0A0A]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </button>

        {/* Autonomous Mode */}
        <button
          onClick={() => !disabled && onChange('autonomous')}
          disabled={disabled}
          className={`
            relative p-4 rounded-lg border-2 transition-all text-left
            ${
              value === 'autonomous'
                ? 'border-[#FFAA00] bg-[#FFAA00]/10'
                : 'border-[#2A2A2A] bg-[#0A0A0A] hover:border-[#3A3A3A]'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {/* Icon */}
          <div className="text-2xl mb-2">🚀</div>

          {/* Title */}
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-bold text-[#E0E0E0]">Autonomous Mode</h4>
            <span className="text-xs px-1.5 py-0.5 bg-[#FFAA00]/20 text-[#FFAA00] rounded">
              Faster
            </span>
          </div>

          {/* Description */}
          <p className="text-xs text-[#808080] leading-relaxed">
            Full automation. Agents write code, commit changes, and create PRs without
            asking for approval.
          </p>

          {/* Features */}
          <ul className="mt-3 space-y-1">
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#FFAA00]">⚡</span>
              Instant file writing
            </li>
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#FFAA00]">⚡</span>
              Auto commit & push
            </li>
            <li className="text-xs text-[#808080] flex items-center gap-2">
              <span className="text-[#FFAA00]">⚡</span>
              Auto deploy to Vercel
            </li>
          </ul>

          {/* Selected Indicator */}
          {value === 'autonomous' && (
            <div className="absolute top-2 right-2 w-5 h-5 bg-[#FFAA00] rounded-full flex items-center justify-center">
              <svg
                className="w-3 h-3 text-[#0A0A0A]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Warning for Autonomous Mode */}
      {value === 'autonomous' && (
        <div className="mt-3 p-3 bg-[#FFAA00]/10 border border-[#FFAA00]/30 rounded text-xs text-[#FFAA00]">
          <strong>⚠️ Note:</strong> Autonomous mode executes without prompts. Review
          changes on GitHub before merging PRs.
        </div>
      )}
    </div>
  );
}
