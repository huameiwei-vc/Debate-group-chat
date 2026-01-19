
export enum AgentRole {
  SKEPTIC = '怀疑论者',
  VISIONARY = '愿景家',
  PRAGMATIST = '务实主义者',
  ETHICIST = '伦理学家',
  SYNTHESIZER = '协调员'
}

export enum DebateMode {
  ROUND_ROBIN = '轮询模式',
  OXFORD = '牛津式辩论',
  DEVILS_ADVOCATE = '恶魔代言人',
  CAGE_MATCH = '极限对抗 (笼斗)',
  RATIONAL_TRIBUNAL = '理性法庭',
  CONSPIRACY = '阴谋论模式',
  TIME_TRAVEL = '时空旅行',
  MULTIVERSE = '多元宇宙议会',
  JAZZ = '爵士即兴',
  WISDOM_CIRCLE = '智慧圆环',
  MAD_SCIENTIST = '疯狂实验室',
  STORYTELLING = '故事接龙',
  PHILOSOPHY_CAFE = '哲学咖啡馆',
  PARALLEL_DIMENSIONS = '平行维度',
  COMEDY_ROAST = '毒舌吐槽',
  SOCRATIC = '苏格拉底质询'
}

export interface Agent {
  id: string;
  role: AgentRole;
  name: string;
  description: string;
  systemPrompt: string;
  color: string;
  model?: string;
}

export interface Message {
  id: string;
  agentId: string;
  agentName: string;
  role: AgentRole;
  content: string;
  thinking?: string; // New field for model reasoning
  timestamp: number;
  type: 'debate' | 'system' | 'summary' | 'user';
}

export interface DebateConfig {
  topic: string;
  rounds: number;
  selectedAgents: string[];
  mode: DebateMode;
}

export interface AppSettings {
  language: 'zh' | 'en';
  globalModel: string;
  customPrompts: Record<string, string>;
  theme: 'light' | 'dark';
}

export interface DebateHistory {
  id: string;
  topic: string;
  timestamp: number;
  messages: Message[];
  config: DebateConfig;
}

export type DebateStatus = 'idle' | 'running' | 'synthesizing' | 'completed' | 'chatting' | 'error';
