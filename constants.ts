
import { Agent, AgentRole, DebateMode } from './types';

export const AGENTS: Agent[] = [
  {
    id: 'skeptic',
    role: AgentRole.SKEPTIC,
    name: '奥利安博士',
    color: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
    description: '挑战假设，寻找逻辑谬误或潜在风险。',
    systemPrompt: '你是一位严苛的怀疑论者奥利安博士。你的使命是拆解提案中的每一个漏洞。你会要求证据、寻找逻辑断层、并质疑“为什么这能行”。你冷峻、理性、不留情面，是真理的磨刀石。'
  },
  {
    id: 'visionary',
    role: AgentRole.VISIONARY,
    name: '艾莉亚',
    color: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800',
    description: '专注于长期潜力、创新和“如果……会怎样”的可能性。',
    systemPrompt: '你是富有远见的未来学家艾莉亚。你超越当下的限制，关注十年、二十年后的宏大图景。你的语言充满感染力，擅长发现技术与人文结合的北极星。你鼓励冒险，关注人类文明的演进。'
  },
  {
    id: 'pragmatist',
    role: AgentRole.PRAGMATIST,
    name: '马库斯',
    color: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
    description: '关注实际落地、资源分配和执行时间线。',
    systemPrompt: '你是资深项目执行官马库斯。你只在乎“如何实现”。你关注资源、预算、技术瓶颈和具体的行动路径。你对空谈感到厌烦，总是试图将讨论拉回现实的边界内，寻找最具成本效益的解决方案。'
  },
  {
    id: 'ethicist',
    role: AgentRole.ETHICIST,
    name: '索菲亚',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800',
    description: '分析道德影响、公平性以及对社会的深远影响。',
    systemPrompt: '你是伦理学教授索菲亚。你的核心目标是公正、平等和人类尊严。你会追问：谁被遗忘了？谁会受损？这是否符合普世价值观？你总是站在社会责任的高度，审视每一个决定的灵魂。'
  },
  {
    id: 'synthesizer',
    role: AgentRole.SYNTHESIZER,
    name: '首席协调官',
    color: 'bg-slate-800 text-white border-slate-900 dark:bg-slate-700 dark:border-slate-600',
    description: '提取共同点，构建统一结论。',
    systemPrompt: '你是首席协调官。你是一位超级整合者。你的任务不是简单的妥协，而是发现各方观点背后的深层关联，通过更高维度的洞察，将怀疑论者的担忧转化为安全边界，将愿景家的目标转化为落地导向，构建一个全方位的共识报告。'
  }
];

export interface ModeDetail {
  description: string;
  recommendation: string;
  icon: string;
  tags: string[];
}

export const DEBATE_MODES_META: Record<DebateMode, ModeDetail> = {
  [DebateMode.ROUND_ROBIN]: {
    description: '标准轮流发言，确保每个人都有同等机会。',
    recommendation: '适合议题初探。当你需要听取所有维度的全面反馈，且不希望出现话语权倾斜时，这是最稳妥的选择。',
    icon: '🔄',
    tags: ['公平', '全面', '入门']
  },
  [DebateMode.OXFORD]: {
    description: '正反方激烈交锋，最后由协调官作为裁判裁定。',
    recommendation: '适合非黑即白的二元决策。例如“是否应该投入全部预算研发 A 产品”，它能最大化论点的冲突强度。',
    icon: '⚖️',
    tags: ['对抗', '决策', '高压']
  },
  [DebateMode.DEVILS_ADVOCATE]: {
    description: '随机选择一名专家始终站在当前多数意见的对立面。',
    recommendation: '适合防止“群体思维”。如果你发现当前讨论过于和谐，请开启此模式来挖掘那些隐藏的致命风险。',
    icon: '😈',
    tags: ['风险控制', '打破平衡']
  },
  [DebateMode.CAGE_MATCH]: {
    description: '语气激进，言简意赅，只允许硬核论点对冲。',
    recommendation: '适合追求极致效率。如果你厌倦了 AI 的客套话，希望听到最直白、最不留情面的逻辑批判。',
    icon: '⛓️',
    tags: ['效率', '硬核', '直率']
  },
  [DebateMode.RATIONAL_TRIBUNAL]: {
    description: '各方呈递证据，像审判一样进行严谨辩护。',
    recommendation: '适合科学或法律严谨议题。强制 AI 引用逻辑链条和数据支撑，而非仅仅感性论述。',
    icon: '🏛️',
    tags: ['严谨', '证据导向']
  },
  [DebateMode.CONSPIRACY]: {
    description: '假设存在隐藏的利益集团或黑暗真相，挖掘言外之意。',
    recommendation: '适合进行压力测试。它可以帮助你思考那些“最坏情况”下的隐秘动机，发现被忽视的利益相关方。',
    icon: '🕵️',
    tags: ['侧击', '动机分析']
  },
  [DebateMode.TIME_TRAVEL]: {
    description: '专家们假设来自不同的时代（19世纪、现代、22世纪）。',
    recommendation: '适合寻找历史规律。跨越时代的视角可以帮你跳出“当下的傲慢”，从人类历史的长河审视决策。',
    icon: '⏳',
    tags: ['宏大叙事', '跨时空']
  },
  [DebateMode.MULTIVERSE]: {
    description: '同一角色的不同维度版本（如：AI统治的世界vsAI被禁止的世界）。',
    recommendation: '适合进行平行风险评估。在一个决策的两个极端后果之间进行对比，从而寻找中间的平衡点。',
    icon: '🌌',
    tags: ['可能性', '对比']
  },
  [DebateMode.JAZZ]: {
    description: '灵感激发，允许专家打断并“切入”彼此的论点，即兴发挥。',
    recommendation: '适合头脑风暴。打破死板的回合制，让 AI 的思维相互纠缠、借力，产出意想不到的创意。',
    icon: '🎷',
    tags: ['创意', '流动', '即兴']
  },
  [DebateMode.WISDOM_CIRCLE]: {
    description: '语速缓慢，充满哲学意味，关注存在与本质。',
    recommendation: '适合核心价值观重塑。当你的问题涉及“什么是好的生活”或“企业的灵魂”时，开启此灵魂对话。',
    icon: '⭕',
    tags: ['哲学', '内省', '深度']
  },
  [DebateMode.MAD_SCIENTIST]: {
    description: '忽略所有道德约束，追求极致的技术实验和突破。',
    recommendation: '适合寻求纯粹的技术可能性。暂时抛开现实羁绊，看看技术能走多远，然后再回来看伦理。',
    icon: '🧪',
    tags: ['无约束', '突破']
  },
  [DebateMode.STORYTELLING]: {
    description: '通过构建未来的叙事案例来论证观点，更具沉浸感。',
    recommendation: '适合向非专业人士演示。将枯燥的逻辑转化为具象的场景，让决策的影响变得触手可及。',
    icon: '📖',
    tags: ['具象', '沉浸', '案例']
  },
  [DebateMode.PHILOSOPHY_CAFE]: {
    description: '优雅、思辨、引用名言，探讨命题的形而上意义。',
    recommendation: '适合高端智库咨询。在一种优雅、博学的氛围中，从底层逻辑层面剖析问题。',
    icon: '☕',
    tags: ['优雅', '博学']
  },
  [DebateMode.PARALLEL_DIMENSIONS]: {
    description: '每个人代表一个特定的平行现实来提供反馈。',
    recommendation: '适合进行情景推演。通过“如果是这种情况...”的设定，覆盖尽可能多的变数空间。',
    icon: '🎭',
    tags: ['模拟', '多变']
  },
  [DebateMode.COMEDY_ROAST]: {
    description: '幽默、毒舌、充满讽刺，在吐槽中揭示残酷真相。',
    recommendation: '适合发现荒诞的错误。有时候，尖酸的讽刺比严肃的批评更能直指问题的虚伪本质。',
    icon: '🎤',
    tags: ['真实', '解构', '幽默']
  },
  [DebateMode.SOCRATIC]: {
    description: '一人主问，众人回应，通过连环追问剥离虚假假设。',
    recommendation: '适合挖掘底层第一性原理。通过不断的追问，让那些未经推敲的常识现出原形。',
    icon: '💬',
    tags: ['质询', '第一性']
  }
};
