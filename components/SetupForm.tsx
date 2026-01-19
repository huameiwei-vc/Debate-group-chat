
import React, { useState } from 'react';
import { AGENTS, DEBATE_MODES_META } from '../constants';
import { DebateConfig, DebateMode } from '../types';
import ModeGuide from './ModeGuide';

interface SetupFormProps {
  onStart: (config: DebateConfig) => void;
  disabled: boolean;
}

const SetupForm: React.FC<SetupFormProps> = ({ onStart, disabled }) => {
  const [topic, setTopic] = useState('');
  const [rounds, setRounds] = useState(2);
  const [mode, setMode] = useState<DebateMode>(DebateMode.ROUND_ROBIN);
  const [selectedAgents, setSelectedAgents] = useState<string[]>(AGENTS.filter(a => a.id !== 'synthesizer').map(a => a.id));
  const [showModeGuide, setShowModeGuide] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!topic.trim() || selectedAgents.length === 0) return;
    onStart({ topic, rounds, selectedAgents, mode });
  };

  const toggleAgent = (id: string) => {
    setSelectedAgents(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-12 duration-1000">
      <div className="bg-[var(--bg-surface)] p-8 rounded-[32px] border border-[var(--border)] shadow-xl transition-all">
        <div className="space-y-8">
          {/* Topic Field */}
          <div>
            <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-4">讨论议题</label>
            <div className="relative">
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="在此输入您的命题、方案或棘手的决策..."
                className="w-full p-6 bg-[var(--bg-main)] text-[var(--text-primary)] rounded-2xl border border-[var(--border)] focus:border-[var(--accent)] outline-none transition-all text-base font-semibold leading-relaxed min-h-[140px] resize-none"
                required
                disabled={disabled}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mode Select */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em]">辩论模式</label>
                <button 
                  type="button"
                  onClick={() => setShowModeGuide(true)}
                  className="flex items-center gap-1.5 text-[10px] font-extrabold text-[var(--accent)] uppercase tracking-widest hover:opacity-70 transition-opacity"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  协议百科
                </button>
              </div>
              <div className="relative">
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as DebateMode)}
                  className="w-full p-4 bg-[var(--bg-main)] text-[var(--text-primary)] rounded-xl border border-[var(--border)] outline-none appearance-none cursor-pointer font-bold text-[13px] shadow-sm focus:border-[var(--accent)] transition-all"
                  disabled={disabled}
                >
                  {Object.values(DebateMode).map(m => (
                    <option key={m} value={m}>{DEBATE_MODES_META[m].icon} {m}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-secondary)]">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
              <p className="text-[11px] font-medium text-[var(--text-secondary)] mt-3 leading-relaxed italic opacity-80">
                {DEBATE_MODES_META[mode].description}
              </p>
            </div>

            {/* Rounds Input */}
            <div>
              <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-4">碰撞轮次 (Depth)</label>
              <div className="flex items-center gap-4 bg-[var(--bg-main)] p-2 rounded-xl border border-[var(--border)] shadow-sm">
                <button 
                  type="button" 
                  onClick={() => setRounds(Math.max(1, rounds - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-[var(--bg-surface)] rounded-lg text-[var(--text-secondary)] transition-all active:scale-90"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" /></svg>
                </button>
                <div className="flex-1 text-center font-extrabold text-lg text-[var(--text-primary)]">{rounds}</div>
                <button 
                  type="button"
                  onClick={() => setRounds(Math.min(10, rounds + 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-[var(--bg-surface)] rounded-lg text-[var(--text-secondary)] transition-all active:scale-90"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Agents Select */}
          <div>
            <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-4">席位配置</label>
            <div className="flex flex-wrap gap-2.5">
              {AGENTS.filter(a => a.id !== 'synthesizer').map(agent => (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => toggleAgent(agent.id)}
                  disabled={disabled}
                  className={`px-5 py-2.5 rounded-xl border font-bold text-xs transition-all ${
                    selectedAgents.includes(agent.id)
                      ? 'bg-[var(--accent)] border-transparent text-white shadow-lg scale-[1.02]'
                      : 'bg-[var(--bg-main)] border-[var(--border)] text-[var(--text-primary)] hover:border-[var(--accent)]/50'
                  }`}
                >
                  {agent.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={disabled || !topic.trim() || selectedAgents.length === 0}
        className="w-full py-5 bg-[var(--accent)] hover:opacity-90 text-white rounded-[24px] font-extrabold text-[15px] uppercase tracking-widest transition-all shadow-xl active:scale-[0.98] disabled:opacity-30"
      >
        协议启动：进入深度审议
      </button>

      {showModeGuide && (
        <ModeGuide 
          onSelect={(m) => setMode(m)}
          onClose={() => setShowModeGuide(false)}
        />
      )}
    </form>
  );
};

export default SetupForm;
