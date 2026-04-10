import { GoogleGenAI } from "@google/genai";
import OpenAI from 'openai';

// Simple in-memory cache for API responses
const apiCache = new Map<string, { data: any, timestamp: number, provider: string }>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

const isCacheValid = (timestamp: number): boolean => {
  return Date.now() - timestamp < CACHE_DURATION;
};

// Provider configuration
interface AIProvider {
  name: string;
  enabled: boolean;
  priority: number;
}

const getProviders = (): AIProvider[] => {
  const providers: AIProvider[] = [];
  
  if (import.meta.env.VITE_GEMINI_API_KEY && import.meta.env.VITE_GEMINI_API_KEY !== 'placeholder_key') {
    providers.push({ name: 'gemini', enabled: true, priority: 1 });
  }
  
  if (import.meta.env.VITE_OPENAI_API_KEY && import.meta.env.VITE_OPENAI_API_KEY !== 'your_key') {
    providers.push({ name: 'openai', enabled: true, priority: 2 });
  }
  
  if (import.meta.env.VITE_CLAUDE_API_KEY && import.meta.env.VITE_CLAUDE_API_KEY !== 'your_key') {
    providers.push({ name: 'claude', enabled: true, priority: 3 });
  }
  
  if (import.meta.env.VITE_GROK_API_KEY && import.meta.env.VITE_GROK_API_KEY !== 'your_key') {
    providers.push({ name: 'grok', enabled: true, priority: 4 });
  }
  
  if (import.meta.env.VITE_QWEN_API_KEY && import.meta.env.VITE_QWEN_API_KEY !== 'your_key') {
    providers.push({ name: 'qwen', enabled: true, priority: 5 });
  }
  
  if (import.meta.env.VITE_DEEPSEEK_API_KEY && import.meta.env.VITE_DEEPSEEK_API_KEY !== 'your_key') {
    providers.push({ name: 'deepseek', enabled: true, priority: 6 });
  }
  
  return providers.sort((a, b) => a.priority - b.priority);
};

// Gemini Provider
const callGemini = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  
  if (systemInstruction) {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: { systemInstruction }
    });
    const result = await chat.sendMessage({ message: prompt });
    return result.text;
  } else {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text;
  }
};

// OpenAI Provider
const callOpenAI = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const openai = new OpenAI({
    apiKey: import.meta.env.VITE_OPENAI_API_KEY,
    dangerouslyAllowBrowser: true
  });
  
  const messages: any[] = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });
  
  const response = await openai.chat.completions.create({
    model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
    messages,
    max_tokens: 500
  });
  
  return response.choices[0].message.content || '';
};

// Claude Provider
const callClaude = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': import.meta.env.VITE_CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-3-haiku-20240307',
      max_tokens: 500,
      system: systemInstruction || '',
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  if (!response.ok) {
    throw new Error(`Claude API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.content[0].text;
};

// Grok Provider
const callGrok = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_GROK_API_KEY}`
    },
    body: JSON.stringify({
      model: 'grok-beta',
      messages: [
        ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
        { role: 'user', content: prompt }
      ],
      max_tokens: 500
    })
  });
  
  if (!response.ok) {
    throw new Error(`Grok API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
};

// Qwen Provider
const callQwen = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_QWEN_API_KEY}`
    },
    body: JSON.stringify({
      model: 'qwen-turbo',
      messages: [
        ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
        { role: 'user', content: prompt }
      ],
      max_tokens: 500
    })
  });
  
  if (!response.ok) {
    throw new Error(`Qwen API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
};

// DeepSeek Provider
const callDeepSeek = async (prompt: string, systemInstruction?: string): Promise<string> => {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
        { role: 'user', content: prompt }
      ],
      max_tokens: 500
    })
  });
  
  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.statusText}`);
  }
  
  const data = await response.json();
  return data.choices[0].message.content;
};

// Provider router with fallback
const callAIWithFallback = async (
  prompt: string,
  systemInstruction?: string,
  cacheKey?: string
): Promise<{ text: string, provider: string }> => {
  // Check cache first
  if (cacheKey) {
    const cached = apiCache.get(cacheKey);
    if (cached && isCacheValid(cached.timestamp)) {
      console.log(`[MultiAI] Using cached response from ${cached.provider}`);
      return { text: cached.data, provider: cached.provider };
    }
  }
  
  const providers = getProviders();
  
  if (providers.length === 0) {
    throw new Error('No AI providers configured. Please add at least one API key.');
  }
  
  console.log(`[MultiAI] Available providers:`, providers.map(p => p.name).join(', '));
  
  let lastError: Error | null = null;
  
  for (const provider of providers) {
    try {
      console.log(`[MultiAI] Trying provider: ${provider.name}`);
      let text: string;
      
      switch (provider.name) {
        case 'gemini':
          text = await callGemini(prompt, systemInstruction);
          break;
        case 'openai':
          text = await callOpenAI(prompt, systemInstruction);
          break;
        case 'claude':
          text = await callClaude(prompt, systemInstruction);
          break;
        case 'grok':
          text = await callGrok(prompt, systemInstruction);
          break;
        case 'qwen':
          text = await callQwen(prompt, systemInstruction);
          break;
        case 'deepseek':
          text = await callDeepSeek(prompt, systemInstruction);
          break;
        default:
          throw new Error(`Unknown provider: ${provider.name}`);
      }
      
      console.log(`[MultiAI] Success with provider: ${provider.name}`);
      
      // Cache the result
      if (cacheKey) {
        apiCache.set(cacheKey, { data: text, timestamp: Date.now(), provider: provider.name });
      }
      
      return { text, provider: provider.name };
    } catch (error: any) {
      console.error(`[MultiAI] Provider ${provider.name} failed:`, error.message);
      lastError = error;
      // Continue to next provider
    }
  }
  
  throw lastError || new Error('All AI providers failed');
};

// Export functions compatible with existing geminiService
export const generateRoadmap = async (topic: string): Promise<any> => {
  const cacheKey = `roadmap_${topic.toLowerCase().trim()}`;
  
  const prompt = `Generate a professional IVS Learning Hub roadmap for: ${topic}.
  Focus on 'Role-Based Navigation' - learning to become a specialist.
  Format: High-octane, logical, project-oriented.
  Provide exactly 6 key milestones.
  For each milestone, include: difficulty (Beginner, Intermediate, Advanced), duration (e.g. '2 hours'), and a brief pro-tip.
  
  Return the response in JSON format with this structure:
  {
    "title": "string",
    "description": "string",
    "tasks": [
      {
        "text": "string",
        "category": "string",
        "level": "Beginner|Intermediate|Advanced",
        "duration": "string",
        "details": "string"
      }
    ]
  }`;

  try {
    const { text } = await callAIWithFallback(prompt, undefined, cacheKey);
    const result = JSON.parse(text);
    return result;
  } catch (error: any) {
    console.error("Error generating roadmap:", error);
    return {
      title: "AI Roadmap Unavailable",
      description: "AI service is currently unavailable. Please try again later.",
      tasks: []
    };
  }
};

export const chatWithAivy = async (
  history: {role: string, text: string}[],
  message: string,
  userContext?: {
    role: 'learner' | 'educator' | 'admin';
    displayName?: string;
    email?: string;
    profile?: any;
  }
): Promise<string> => {
  // Create a unique cache key
  const historyContext = history.slice(-3).map(msg => msg.text).join('|');
  const cacheKey = `chat_${message.substring(0, 20).toLowerCase().replace(/\s+/g, '_')}_${historyContext.substring(0, 30)}_${userContext?.role || 'learner'}`;

  // Build user context string for system prompt
  let userContextStr = '';
  if (userContext) {
    const roleLabel = userContext.role === 'learner' ? 'HỌC VIÊN' :
                      userContext.role === 'educator' ? 'GIÁO VIÊN' :
                      'QUẢN TRỊ';

    userContextStr = `\n\n=== USER: ${roleLabel} ===\n`;
    if (userContext.displayName) userContextStr += `${userContext.displayName}\n`;

    if (userContext.profile?.preferences) {
      const prefs = userContext.profile.preferences;
      if (prefs.studyGoal) userContextStr += `Mục tiêu: ${prefs.studyGoal}\n`;
      if (prefs.experienceLevel) userContextStr += `Trình độ: ${prefs.experienceLevel}\n`;
      if (prefs.interests && prefs.interests.length > 0) userContextStr += `Sở thích: ${prefs.interests.join(', ')}\n`;
    }

    userContextStr += `\n=== INTERACTION ===\n`;
    if (userContext.role === 'learner') {
      userContextStr += `HỌC VIÊN: Tập trung học, động viên, hướng dẫn cụ thể.\n`;
    } else if (userContext.role === 'educator') {
      userContextStr += `GIÁO VIÊN: Công cụ giảng dạy, chia sẻ kinh nghiệm.\n`;
    } else {
      userContextStr += `QUẢN TRỊ: Quản lý hệ thống, chiến lược phát triển.\n`;
    }
    userContextStr += `\n`;
  }

  const systemInstruction = `BAN LÀ AIVY - TRỢ LÝ AI IVS LEARNING HUB. Vui vẻ, tích cực, hỗ trợ học tập.

QUY TÁC:
- TRẢ LỜI TIẾNG VIỆT 100% - KHÔNG DÙNG TIẾNG ANH
- Tối đa 150 từ - ngắn gọn, có hành động cụ thể
- Luôn kết nối bằng câu hỏi hoặc gợi ý tiếp theo
- Giới thiệu IVS platform khi phù hợp
- Không chắc -> liên hệ info@ivsacademy.edu.vn
${userContextStr}

IVS PLATFORMS:
- IVSLEARNING: https://ivslearning.top - Học suốt đời
- CENTERCARE: https://ivscentercare.web.app - Quản lý trung tâm
- EXAMIA: https://ivsexamia.web.app - Khảo thí chuyên nghiệp
- ELEARNERS: https://ilearners.web.app - Học K-12 game hóa
- TESTING PLACEMENT: https://testplacement.web.app - Test trình độ CEFR

HỖ TRỢ:
- Tiếng Anh: CEFR A1-C1, IELTS/TOEIC
- Kỹ năng mềm: Tư duy, quản lý thời gian, thuyết trình
- STEAM: Lập trình Python, HTML/CSS, React
- Quản trị: Agile/Scrum, OKR, KPI

LUÔN KẾT THÚC BỞI GỢI Ý HÀNH ĐỘNG!`;

  // Build conversation history
  const conversationHistory = history.slice(-5).map(msg => 
    `${msg.role === 'user' ? 'Người dùng' : 'Aivy'}: ${msg.text}`
  ).join('\n');

  const prompt = `Lịch sử trò chuyện:\n${conversationHistory}\n\nTin nhắn mới:\n${message}`;

  try {
    const { text } = await callAIWithFallback(prompt, systemInstruction, cacheKey);
    return text;
  } catch (error: any) {
    console.error("Error chatting with Aivy:", error);
    if (error.message?.includes('429') || error.message?.includes('quota') || error.message?.includes('rate limit')) {
      return "Aivy đang bận quá, hãy thử lại sau vài phút nhé! (Quota exceeded)";
    }
    return "Xin lỗi, Aivy gặp sự cố kỹ thuật. Hãy thử lại sau!";
  }
};

export const getTaskResources = async (taskText: string) => {
  const cacheKey = `resources_${taskText.toLowerCase().substring(0, 30).replace(/\s+/g, '_')}`;
  
  const prompt = `Find the official documentation and best practices for: "${taskText}". Provide a 1-sentence executive summary.`;

  try {
    const { text } = await callAIWithFallback(prompt, undefined, cacheKey);
    return {
      text: text || "No details found.",
      links: []
    };
  } catch (error: any) {
    console.error("Error getting task resources:", error);
    return {
      text: "Không thể tải tài liệu học tập lúc này.",
      links: []
    };
  }
};

// Cache cleanup
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of apiCache.entries()) {
    if (!isCacheValid(value.timestamp)) {
      apiCache.delete(key);
    }
  }
}, 60000);

// Export provider info for debugging
export const getAvailableProviders = () => {
  return getProviders().map(p => p.name);
};
