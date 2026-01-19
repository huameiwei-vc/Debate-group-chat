import React from 'react';
import { AGENTS } from '../constants';
import { AppSettings } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onClose: () => void;
  onReset: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSave, onClose, onReset }) => {
  const [localSettings, setLocalSettings] = React.useState<AppSettings>({ ...settings });

  const handlePromptChange = (agentId: string, value: string) => {
    setLocalSettings(prev => ({
      ...prev,
      customPrompts: { ...prev.customPrompts, [agentId]: value }
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-[#2e3440]/80 backdrop-blur-md p-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#3b4252] rounded-[32px] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-8 border-b border-slate-100 dark:border-[#4c566a] flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-[#eceff4] tracking-tight">系统设置</h2>
            <p className="text-[10px] font-bold text-slate-400 dark:text-[#81a1c1] uppercase tracking-widest mt-1">Core Engine Parameters</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-100 dark:bg-[#434c5e] text-slate-400 hover:text-slate-900 dark:hover:text-[#eceff4] rounded-full transition-all">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          <section className="space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 dark:text-[#81a1c1] uppercase tracking-[0.3em]">偏好设置</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-[#d8dee9]">引擎选择</label>
                <select 
                  value={localSettings.globalModel}
                  onChange={(e) => setLocalSettings(prev => ({ ...prev, globalModel: e.target.value }))}
                  className="w-full p-4 bg-slate-50 dark:bg-[#2e3440] dark:text-[#eceff4] border-none rounded-[16px] text-sm font-bold outline-none"
                >
                  <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
                  <option value="gemini-3-pro-preview">Gemini 3 Pro</option>
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-[#d8dee9]">外观主题</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setLocalSettings(prev => ({ ...prev, theme: 'light' }))}
                    className={`p-3 rounded-[16px] font-bold text-xs border ${localSettings.theme === 'light' ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-white dark:bg-[#2e3440] dark:border-[#4c566a] dark:text-[#81a1c1]'}`}
                  >
                    浅色
                  </button>
                  <button 
                    onClick={() => setLocalSettings(prev => ({ ...prev, theme: 'dark' }))}
                    className={`p-3 rounded-[16px] font-bold text-xs border ${localSettings.theme === 'dark' ? 'bg-[#5e81ac] border-transparent text-white' : 'bg-white border-slate-200'}`}
                  >
                    深色
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 dark:text-[#81a1c1] uppercase tracking-[0.3em]">专家人格自定义</h3>
            <div className="space-y-4">
              {AGENTS.map(agent => (
                <div key={agent.id} className="p-5 rounded-[20px] bg-slate-50 dark:bg-[#2e3440] border border-transparent dark:border-[#434c5e]">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-2 h-2 rounded-full ${agent.color.split(' ')[0]}`}></div>
                    <span className="text-xs font-black dark:text-[#eceff4]">{agent.name}</span>
                  </div>
                  <textarea
                    value={localSettings.customPrompts[agent.id] || agent.systemPrompt}
                    onChange={(e) => handlePromptChange(agent.id, e.target.value)}
                    className="w-full p-4 rounded-[14px] bg-white dark:bg-[#3b4252] dark:text-[#d8dee9] text-xs min-h-[100px] outline-none border border-slate-100 dark:border-[#4c566a] resize-none"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="p-8 border-t border-slate-100 dark:border-[#4c566a] flex items-center justify-between">
          <button onClick={onReset} className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:opacity-70 transition-opacity">
            重置全部
          </button>
          <div className="flex gap-4">
            <button onClick={onClose} className="px-6 py-2.5 text-sm font-bold text-slate-400">取消</button>
            <button
              onClick={() => onSave(localSettings)}
              className="px-10 py-3.5 bg-blue-600 dark:bg-[#5e81ac] text-white rounded-[16px] text-xs font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
            >
              保存修改
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;