import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message } from '../types';
import { AGENTS } from '../constants';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const [showThinking, setShowThinking] = useState(false);
  const agent = AGENTS.find(a => a.id === message.agentId);
  const isSystem = message.type === 'system';
  const isSummary = message.type === 'summary';

  if (isSystem) {
    return (
      <div className="flex justify-center my-6">
        <span className="px-3 py-1 bg-[rgba(120,120,120,0.05)] border border-[var(--border)] text-[var(--text-secondary)] rounded-full text-[9px] font-bold uppercase tracking-widest">
          {message.content}
        </span>
      </div>
    );
  }

  if (isSummary) {
    return (
      <div className="my-10 p-10 bg-[var(--bg-surface)] rounded-[32px] shadow-2xl border border-[var(--border)] animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="flex items-start gap-6 mb-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shrink-0">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h3 className="text-3xl font-extrabold tracking-tight mb-0.5 text-[var(--text-primary)]">共识报告</h3>
            <p className="text-[10px] text-[var(--accent)] font-bold uppercase tracking-[0.3em] opacity-80">Consensus Protocol Synthesis</p>
          </div>
        </div>
        <div className="typora-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-10 flex flex-col items-start animate-in fade-in slide-in-from-bottom-4 duration-500 group max-w-full">
      <div className="flex items-center gap-2.5 mb-2.5 px-2">
        <div className={`w-2 h-2 rounded-full ${agent?.color.split(' ')[0]} border border-white dark:border-black shadow-sm`}></div>
        <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.15em] flex items-center gap-2">
          {message.agentName} 
          <span className="w-1 h-1 bg-[var(--text-secondary)] opacity-30 rounded-full"></span>
          <span className="opacity-70">{message.role}</span>
        </span>
      </div>
      
      <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-[24px] rounded-tl-sm p-7 shadow-sm max-w-[98%] md:max-w-[92%] overflow-hidden relative transition-all hover:shadow-md">
        {message.thinking && (
          <div className="mb-6 border-l-2 border-[var(--accent)]/30 pl-5 py-0.5 bg-[rgba(0,122,255,0.03)] rounded-r-xl">
            <button 
              onClick={() => setShowThinking(!showThinking)}
              className="text-[10px] font-bold text-[var(--accent)] uppercase tracking-widest mb-2.5 hover:opacity-70 transition-all flex items-center gap-1.5"
            >
              <svg className={`w-3 h-3 transition-transform duration-300 ${showThinking ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
              {showThinking ? '折叠思维链路' : '查看思维链路'}
            </button>
            {showThinking && (
              <div className="text-[13px] text-[var(--text-secondary)] font-medium italic leading-relaxed animate-in slide-in-from-top-2 duration-300 py-1.5">
                {message.thinking}
              </div>
            )}
          </div>
        )}
        
        <div className="typora-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;