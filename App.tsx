
import React, { useState, useRef, useEffect } from 'react';
import { DebateConfig, Message, DebateStatus, Agent, AppSettings, DebateHistory, DebateMode } from './types';
import { AGENTS } from './constants';
import { generateAgentResponse, generateFinalConsensus } from './services/gemini';
import SetupForm from './components/SetupForm';
import ChatMessage from './components/ChatMessage';
import SettingsModal from './components/SettingsModal';
import ModeGuide from './components/ModeGuide';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'zh',
  globalModel: 'gemini-3-flash-preview',
  customPrompts: AGENTS.reduce((acc, agent) => ({ ...acc, [agent.id]: agent.systemPrompt }), {}),
  theme: 'light'
};

const App: React.FC = () => {
  const [status, setStatus] = useState<DebateStatus>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [config, setConfig] = useState<DebateConfig | null>(null);
  const [currentAgentIndex, setCurrentAgentIndex] = useState<number>(-1);
  const [currentRound, setCurrentRound] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showModeGuide, setShowModeGuide] = useState(false);
  const [userInput, setUserInput] = useState('');
  
  // UI Visibility States
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isFooterVisible, setIsFooterVisible] = useState(true);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);

  const [history, setHistory] = useState<DebateHistory[]>(() => {
    const saved = localStorage.getItem('consensus_engine_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('consensus_engine_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<boolean>(false);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [settings.theme]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, currentAgentIndex, status]);

  useEffect(() => {
    localStorage.setItem('consensus_engine_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('consensus_engine_history', JSON.stringify(history));
  }, [history]);

  const toggleTheme = () => {
    setSettings(prev => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const startDebate = (newConfig: DebateConfig) => {
    abortControllerRef.current = false;
    setConfig(newConfig);
    setMessages([{
      id: 'init',
      agentId: 'system',
      agentName: 'System',
      role: 'System' as any,
      content: settings.language === 'zh' ? `协议启动: ${newConfig.mode}` : `Protocol Active: ${newConfig.mode}`,
      timestamp: Date.now(),
      type: 'system'
    }]);
    setStatus('running');
    setCurrentRound(1);
    setCurrentAgentIndex(0);
    setError(null);
    // Auto hide UI elements to focus on content when debate starts
    setIsHeaderVisible(false);
    setIsFooterVisible(false);
  };

  const loadHistory = (debate: DebateHistory) => {
    setConfig(debate.config);
    setMessages(debate.messages);
    setStatus('completed');
    setError(null);
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || status === 'running' || status === 'synthesizing') return;

    const userMsg: Message = {
      id: Date.now().toString(),
      agentId: 'user',
      agentName: '用户',
      role: 'User' as any,
      content: userInput,
      timestamp: Date.now(),
      type: 'user'
    };

    setMessages(prev => [...prev, userMsg, {
      id: Date.now().toString() + '-sys',
      agentId: 'system',
      agentName: 'System',
      role: 'System' as any,
      content: settings.language === 'zh' ? `收到用户反馈，专家组重新审理中...` : `Feedback received, experts re-evaluating...`,
      timestamp: Date.now(),
      type: 'system'
    }]);
    setUserInput('');
    setError(null);
    abortControllerRef.current = false;
    
    setStatus('running');
    setCurrentRound(prev => (config && prev <= config.rounds ? config.rounds + 1 : prev + 1));
    setCurrentAgentIndex(0);
    // Hide footer again after sending to focus on output
    setIsFooterVisible(false);
  };

  const stopDebate = () => {
    abortControllerRef.current = true;
    setStatus('completed');
    setMessages(prev => [...prev, {
      id: 'stop-' + Date.now(),
      agentId: 'system',
      agentName: 'System',
      role: 'System' as any,
      content: '讨论已由用户手动中止。',
      timestamp: Date.now(),
      type: 'system'
    }]);
    setIsHeaderVisible(true);
    setIsFooterVisible(true);
  };

  useEffect(() => {
    if (status !== 'running' || !config || abortControllerRef.current) return;

    const runTurn = async () => {
      try {
        const agentId = config.selectedAgents[currentAgentIndex];
        const agent = AGENTS.find(a => a.id === agentId);
        if (!agent) throw new Error("Agent not found");

        const { content, thinking } = await generateAgentResponse(
          agent, 
          config.topic, 
          messages, 
          settings.customPrompts[agent.id],
          settings.globalModel,
          config.mode,
          settings.language === 'zh'
        );
        
        if (abortControllerRef.current) return;

        const newMessage: Message = {
          id: Math.random().toString(36).substr(2, 9),
          agentId: agent.id,
          agentName: agent.name,
          role: agent.role,
          content,
          thinking,
          timestamp: Date.now(),
          type: 'debate'
        };

        setMessages(prev => [...prev, newMessage]);

        if (currentAgentIndex < config.selectedAgents.length - 1) {
          setCurrentAgentIndex(prev => prev + 1);
        } else {
          const isFollowUpRound = currentRound > config.rounds;
          if (!isFollowUpRound && currentRound < config.rounds) {
            setCurrentRound(prev => prev + 1);
            setCurrentAgentIndex(0);
          } else {
            setStatus('synthesizing');
            const synthesis = await generateFinalConsensus(
              config.topic, 
              messages,
              'gemini-3-pro-preview',
              settings.language === 'zh'
            );
            
            if (abortControllerRef.current) return;

            const summaryMsg: Message = {
              id: `summary-${Date.now()}`,
              agentId: 'synthesizer',
              agentName: '首席协调官',
              role: 'Synthesizer' as any,
              content: synthesis,
              timestamp: Date.now(),
              type: 'summary'
            };
            
            setMessages(prev => [...prev, summaryMsg]);
            setStatus('completed');
            setIsHeaderVisible(true);
            setIsFooterVisible(true);

            const debateId = history.find(h => h.topic === config.topic)?.id || Date.now().toString();
            const newHistoryItem: DebateHistory = {
              id: debateId,
              topic: config.topic,
              timestamp: Date.now(),
              messages: [...messages, summaryMsg],
              config
            };
            
            setHistory(prev => {
              const filtered = prev.filter(h => h.id !== debateId);
              return [newHistoryItem, ...filtered].slice(0, 20);
            });
          }
        }
      } catch (err: any) {
        if (!abortControllerRef.current) {
          setError(err.message || "Protocol Error Occurred.");
          setStatus('error');
          setIsHeaderVisible(true);
          setIsFooterVisible(true);
        }
      }
    };

    runTurn();
  }, [status, currentAgentIndex, currentRound]);

  const activeAgent = config && status === 'running' ? AGENTS.find(a => a.id === config.selectedAgents[currentAgentIndex]) : null;

  return (
    <div className="min-h-screen bg-[var(--bg-main)] dark:bg-[var(--bg-main)] flex flex-row transition-colors duration-500 text-[var(--text-primary)] relative overflow-hidden">
      
      {/* Sidebar - History */}
      <aside className={`flex flex-col border-r border-[var(--border)] bg-[var(--bg-sidebar)] overflow-hidden shrink-0 z-50 transition-all duration-500 ease-in-out ${isSidebarVisible ? 'w-72 p-6' : 'w-0 p-0 opacity-0'}`}>
        <div className="mb-8 flex items-center justify-between min-w-[240px]">
          <h3 className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-0">记录集</h3>
          <button 
            onClick={() => { setStatus('idle'); setMessages([]); setConfig(null); setError(null); }}
            className="p-1.5 hover:bg-[rgba(120,120,120,0.1)] rounded-full transition-colors text-[var(--text-secondary)]"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar min-w-[240px]">
          {history.length === 0 && (
            <div className="text-center py-12 opacity-30">
              <p className="text-[10px] text-[var(--text-secondary)] font-bold uppercase tracking-widest">空空如也</p>
            </div>
          )}
          {history.map(item => (
            <button
              key={item.id}
              onClick={() => loadHistory(item)}
              className={`w-full text-left p-4 rounded-xl border border-transparent hover:bg-[rgba(120,120,120,0.05)] transition-all group active:scale-[0.98] ${config?.topic === item.topic ? 'bg-[rgba(0,122,255,0.05)] border-[var(--accent)]/10' : ''}`}
            >
              <p className={`text-[13px] font-semibold truncate mb-1.5 leading-snug group-hover:text-[var(--accent)] transition-colors ${config?.topic === item.topic ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>{item.topic}</p>
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-[var(--text-secondary)] font-bold uppercase tracking-tighter">{new Date(item.timestamp).toLocaleDateString()}</span>
                <span className="text-[9px] font-black uppercase tracking-widest text-[var(--accent)]/60">{item.config.mode.slice(0, 4)}</span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        
        {/* Toggle Sidebar Button (Floating) */}
        <button 
          onClick={() => setIsSidebarVisible(!isSidebarVisible)}
          className={`fixed left-4 bottom-20 z-[60] w-10 h-10 bg-[var(--bg-surface)] border border-[var(--border)] rounded-full shadow-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent)] transition-all duration-300 ${isSidebarVisible ? 'opacity-40 hover:opacity-100' : 'opacity-100'}`}
          title={isSidebarVisible ? "收起记录" : "展开记录"}
        >
          <svg className={`w-5 h-5 transition-transform duration-500 ${isSidebarVisible ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>

        {/* Nav Header */}
        <header className={`px-8 py-3.5 flex items-center justify-between shrink-0 glass z-50 transition-all duration-500 ease-in-out transform ${isHeaderVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 absolute inset-x-0 top-0 pointer-events-none'}`}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[var(--accent)] text-white rounded-xl flex items-center justify-center text-xl font-extrabold shadow-lg">C</div>
            <div className="flex flex-col">
              <h1 className="text-base font-extrabold tracking-tight text-[var(--text-primary)] leading-none mb-0.5">Consensus Engine</h1>
              <p className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em]">Sovereign Intelligence v5.2</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowModeGuide(true)}
              className="px-4 py-2 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[rgba(120,120,120,0.1)] rounded-full border border-transparent flex items-center gap-2 transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              协议手册
            </button>
            <button 
              onClick={toggleTheme}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[rgba(120,120,120,0.1)] transition-all text-[var(--text-secondary)]"
              title="切换主题"
            >
              {settings.theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              )}
            </button>
            <button 
              onClick={() => setShowSettings(true)}
              className="px-4 py-2 text-[11px] font-bold text-[var(--text-primary)] bg-[var(--bg-surface)] rounded-full border border-[var(--border)] shadow-sm flex items-center gap-2 group transition-all hover:border-[var(--accent)]"
            >
              <svg className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
              设置
            </button>
            <button 
              onClick={() => setIsHeaderVisible(false)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[rgba(120,120,120,0.1)] transition-all text-[var(--text-secondary)]"
              title="沉浸阅读"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 11l7-7 7 7M5 19l7-7 7 7" /></svg>
            </button>
          </div>
        </header>

        {/* Floating Restore Header Tab */}
        {!isHeaderVisible && (
          <div 
            className="fixed top-0 inset-x-0 h-2 z-[60] group cursor-pointer"
            onClick={() => setIsHeaderVisible(true)}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-[var(--accent)] text-white px-4 py-1 rounded-b-lg text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              恢复顶部栏
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 flex flex-col min-h-0 relative bg-[var(--bg-main)]">
          {status === 'idle' ? (
            <div className="flex-1 overflow-y-auto px-8 py-16 scroll-smooth">
              <div className="max-w-4xl mx-auto w-full flex flex-col items-center">
                <div className="mb-16 text-center animate-in fade-in slide-in-from-top-4 duration-700">
                  <h2 className="text-5xl font-extrabold text-[var(--text-primary)] mb-6 tracking-tight leading-tight">启动深度共识辩论</h2>
                  <p className="text-[var(--text-secondary)] text-lg font-medium leading-relaxed max-w-xl mx-auto">
                    输入复杂议题，调用多个专业智能体。通过多轮逻辑博弈与观点对冲，为您呈现最深思熟虑的综合方案。
                  </p>
                </div>
                <SetupForm onStart={startDebate} disabled={false} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col flex-1 overflow-hidden relative">
              {/* Active Info Bar */}
              <div className={`px-8 py-4 border-b border-[var(--border)] flex items-center justify-between sticky top-0 z-40 glass transition-all duration-500 ${!isHeaderVisible ? 'border-none' : ''}`}>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse shadow-[0_0_8px_var(--accent)]"></span>
                    <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em]">{config?.mode}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] truncate max-w-2xl">
                    {config?.topic}
                  </h3>
                </div>
                <div className="flex items-center gap-6 shrink-0">
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-0.5">进程</span>
                    <span className="text-sm font-bold text-[var(--accent)] tracking-tight">
                      {currentRound > (config?.rounds || 0) ? '综合评估' : `Round ${currentRound}/${config?.rounds}`}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {(status === 'completed' || status === 'error') && (
                      <button 
                        onClick={() => { setStatus('idle'); setConfig(null); setMessages([]); setError(null); setIsHeaderVisible(true); setIsFooterVisible(true); }}
                        className="w-10 h-10 bg-[var(--bg-surface)] text-[var(--text-secondary)] rounded-xl flex items-center justify-center hover:border-[var(--accent)] border border-[var(--border)] transition-all"
                        title="重置"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      </button>
                    )}
                    {status === 'running' && (
                      <button 
                        onClick={stopDebate}
                        className="w-10 h-10 bg-red-500/10 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                        title="终止"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" /></svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Scroll Area */}
              <div 
                ref={scrollRef}
                className={`flex-1 px-8 py-10 overflow-y-auto scroll-smooth space-y-8 max-w-5xl mx-auto w-full custom-scrollbar transition-all duration-500 ${!isHeaderVisible ? 'mt-4' : ''}`}
              >
                {messages.map((msg) => (
                  <div key={msg.id} className={msg.type === 'user' ? 'flex justify-end mb-4' : ''}>
                    {msg.type === 'user' ? (
                      <div className="bg-[var(--accent)] text-white rounded-2xl rounded-tr-sm px-6 py-4 text-base font-semibold shadow-lg max-w-[80%] leading-relaxed border border-[var(--accent)]/10">
                        {msg.content}
                      </div>
                    ) : (
                      <ChatMessage message={msg} />
                    )}
                  </div>
                ))}
                
                {/* Activity Indicator */}
                {status === 'running' && activeAgent && (
                  <div className="flex flex-col items-start mb-12 animate-in fade-in duration-500">
                    <div className="flex items-center gap-2 mb-3 px-2">
                      <div className={`w-2 h-2 rounded-full ${activeAgent.color.split(' ')[0]} shadow-md animate-pulse`}></div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                        {activeAgent.name} 正在实时审议...
                      </span>
                    </div>
                    <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl rounded-tl-sm px-6 py-4 w-32 flex justify-center gap-2 shadow-sm">
                      <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                      <div className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Area */}
              <div className={`px-8 py-6 bg-[var(--bg-surface)] border-t border-[var(--border)] shrink-0 z-40 transition-all duration-500 ease-in-out transform relative ${isFooterVisible ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 absolute inset-x-0 bottom-0 pointer-events-none'}`}>
                {/* Collapse Footer Button */}
                <button 
                  onClick={() => setIsFooterVisible(false)}
                  className="absolute -top-10 right-8 w-8 h-8 bg-[var(--bg-surface)] border border-[var(--border)] rounded-full shadow-sm flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent)] transition-all"
                  title="隐藏回复框"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 13l-7 7-7-7M19 5l-7 7-7-7" /></svg>
                </button>

                <form onSubmit={handleFollowUp} className="flex gap-3 max-w-5xl mx-auto items-center">
                  <div className="flex-1 relative">
                    <input 
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      placeholder={status === 'running' ? "辩论正在激战中..." : "输入您的观点，让专家组重新审议..."}
                      disabled={status === 'running' || status === 'synthesizing'}
                      className="w-full pl-6 pr-6 py-4 bg-[var(--bg-main)] border border-[var(--border)] focus:border-[var(--accent)] rounded-2xl text-[15px] font-semibold outline-none text-[var(--text-primary)] transition-all placeholder:text-[var(--text-secondary)] placeholder:opacity-50"
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={!userInput.trim() || status === 'running' || status === 'synthesizing'}
                    className="h-[56px] px-8 bg-[var(--accent)] hover:opacity-90 disabled:opacity-20 text-white rounded-2xl font-bold text-sm uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center gap-2 shrink-0"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9-2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    提交
                  </button>
                </form>
              </div>

              {/* Floating Restore Footer Tab */}
              {!isFooterVisible && (status === 'completed' || status === 'error' || status === 'idle') && (
                <div 
                  className="fixed bottom-0 inset-x-0 h-4 z-[60] group cursor-pointer"
                  onClick={() => setIsFooterVisible(true)}
                >
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[var(--accent)] text-white px-6 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-all duration-300 shadow-xl border border-white/20">
                    呼出控制台
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal 
          settings={settings}
          onSave={(newSettings) => {
            setSettings(newSettings);
            setShowSettings(false);
          }}
          onClose={() => setShowSettings(false)}
          onReset={() => {
            if (confirm('确定要恢复出厂设置吗？')) {
              setSettings(DEFAULT_SETTINGS);
              setShowSettings(false);
            }
          }}
        />
      )}

      {/* Mode Guide Modal */}
      {showModeGuide && (
        <ModeGuide 
          onSelect={(m) => {
            if (status === 'idle') {
               // If in setup mode, selecting directly might be handled by the SetupForm.
               // But we also show the modal from the Header, so we might want to handle it here too.
            }
            setShowModeGuide(false);
          }}
          onClose={() => setShowModeGuide(false)}
        />
      )}
    </div>
  );
};

export default App;
