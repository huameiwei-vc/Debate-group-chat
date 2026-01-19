
import React, { useState } from 'react';
import { DEBATE_MODES_META } from '../constants';
import { DebateMode } from '../types';

interface ModeGuideProps {
  onSelect: (mode: DebateMode) => void;
  onClose: () => void;
}

const ModeGuide: React.FC<ModeGuideProps> = ({ onSelect, onClose }) => {
  const [search, setSearch] = useState('');

  const modes = Object.entries(DEBATE_MODES_META).filter(([mode]) => 
    mode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative bg-[var(--bg-surface)] w-full max-w-6xl max-h-[85vh] rounded-[40px] shadow-2xl overflow-hidden flex flex-col border border-[var(--border)]">
        {/* Header */}
        <div className="px-10 py-8 border-b border-[var(--border)] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">协议百科</h2>
            <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.3em] mt-1">Protocol Catalog & Recommendation</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <input 
                type="text"
                placeholder="检索模式..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-[var(--bg-main)] border border-[var(--border)] rounded-full text-sm font-bold outline-none focus:border-[var(--accent)] transition-all w-64"
              />
              <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[rgba(120,120,120,0.1)] transition-all">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* Grid Content */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modes.map(([mode, detail]) => (
              <div 
                key={mode}
                onClick={() => { onSelect(mode as DebateMode); onClose(); }}
                className="group relative bg-[var(--bg-main)] rounded-[32px] p-8 border border-[var(--border)] hover:border-[var(--accent)]/40 hover:shadow-xl transition-all cursor-pointer flex flex-col active:scale-[0.98]"
              >
                <div className="text-4xl mb-6 transform group-hover:scale-110 transition-transform duration-500">{detail.icon}</div>
                <h3 className="text-xl font-extrabold mb-2 text-[var(--text-primary)]">{mode}</h3>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {detail.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-[var(--bg-surface)] border border-[var(--border)] text-[9px] font-bold text-[var(--text-secondary)] rounded-md uppercase">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed mb-6 font-medium">
                  {detail.description}
                </p>
                <div className="mt-auto p-4 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border)]">
                  <span className="text-[9px] font-black text-[var(--accent)] uppercase tracking-widest block mb-2">推荐理由</span>
                  <p className="text-[11px] font-bold text-[var(--text-primary)] leading-normal">
                    {detail.recommendation}
                  </p>
                </div>
                
                {/* Select Hint */}
                <div className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-8 h-8 rounded-full bg-[var(--accent)] text-white flex items-center justify-center shadow-lg">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModeGuide;
