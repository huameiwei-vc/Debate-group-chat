
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Agent, DebateMode } from "../types";

/**
 * Extracts content and optional thinking/reasoning from Gemini response parts.
 */
const extractContent = (response: GenerateContentResponse) => {
  // Use .text property directly as per guidelines
  const content = response.text || "";
  let thinking = "";
  
  // Attempt to find thinking/reasoning parts if available in candidates
  const candidate = response.candidates?.[0];
  if (candidate?.content?.parts) {
    for (const part of candidate.content.parts) {
      // Accessing thought if it exists in the part object
      if ((part as any).thought) {
        thinking += (part as any).thought;
      }
    }
  }
  
  return { content, thinking };
};

export const generateAgentResponse = async (
  agent: Agent,
  topic: string,
  history: Message[],
  customPrompt?: string,
  modelName: string = "gemini-3-flash-preview",
  mode: DebateMode = DebateMode.ROUND_ROBIN,
  forceChinese: boolean = true
): Promise<{ content: string; thinking: string }> => {
  // Always initialize GoogleGenAI right before the call with the API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const systemBase = customPrompt || agent.systemPrompt;
  const languageInstruction = forceChinese 
    ? "请始终使用简体中文回复。使用 Markdown 格式（标题、列表、加粗）来排版。必须提供完整的、不被截断的回复。" 
    : "Respond using Markdown. Provide a full, non-truncated response.";

  const isGemini3 = modelName.includes('gemini-3') || modelName.includes('gemini-2.5');

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `
              当前主题: ${topic}
              辩论模式: ${mode}
              你的身份: ${systemBase}
              
              ${languageInstruction}
              
              规则说明:
              1. 严格遵守当前辩论模式的风格。
              2. 深入审阅之前的对话，点名回应其他专家的论点，展现深度碰撞。
              3. 论点要犀利且详实。单次发言目标为 400-800 字。严禁在结尾处截断，请务必写完你的论证。
              4. 如果对话中包含“用户提问”，请针对用户的观点进行重点回击或支持。
              
              对话历史:
              ${history.slice(-15).map(m => `[${m.agentName} (${m.role})]: ${m.content}`).join('\n\n')}
              
              你的回应:
            `
          }
        ]
      }
    ],
    config: {
      temperature: 0.85,
      topP: 0.95,
      // When maxOutputTokens is set, thinkingBudget must be set and smaller than maxOutputTokens
      maxOutputTokens: 4096,
      ...(isGemini3 ? { thinkingConfig: { thinkingBudget: 2048 } } : {})
    }
  });

  return extractContent(response);
};

export const generateFinalConsensus = async (
  topic: string,
  history: Message[],
  modelName: string = "gemini-3-pro-preview",
  forceChinese: boolean = true
): Promise<string> => {
  // Always initialize GoogleGenAI right before the call with the API key from process.env
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const languageInstruction = forceChinese 
    ? "请始终使用简体中文撰写共识报告。使用 Markdown 格式（标题、列表、引用、表格）。" 
    : "Write a consensus report in English using Markdown.";

  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `
              任务：作为首席协调官，撰写最终共识综合报告。
              主题：${topic}
              
              ${languageInstruction}

              对话全记录：
              ${history.map(m => `[${m.agentName}]: ${m.content}`).join('\n\n')}
              
              要求：
              1. 结构化总结辩论过程中的核心碰撞。
              2. 明确列出已达成的共识点与仍存在的分歧点。
              3. 综合各方视角，给出一个前瞻性的最终建议。
              4. 回复必须详尽，单次发言 800-1500 字，禁止中途截断。
            `
          }
        ]
      }
    ],
    config: {
      temperature: 0.7,
      // When maxOutputTokens is set, thinkingBudget must be set and smaller than maxOutputTokens
      maxOutputTokens: 8192,
      thinkingConfig: { thinkingBudget: 4096 }
    }
  });

  // Accessing .text property directly as it returns the string output
  return response.text || "生成报告失败。";
};
