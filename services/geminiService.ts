
import { GoogleGenAI, Type } from "@google/genai";

// Simple in-memory cache for API responses
const apiCache = new Map<string, { data: any, timestamp: number }>();

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour (reduced API calls for free tier)

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || 'placeholder_key' });

// Helper function to check if cache is still valid
const isCacheValid = (timestamp: number): boolean => {
  return Date.now() - timestamp < CACHE_DURATION;
};

export const generateRoadmap = async (topic: string): Promise<any> => {
  // Check if API key is configured
  if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'placeholder_key' || import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return {
      title: "AI Roadmap Unavailable",
      description: "Please configure a valid Gemini API key to generate AI-powered learning roadmaps.",
      tasks: []
    };
  }

  const cacheKey = `roadmap_${topic.toLowerCase().trim()}`;
  
  // Check cache first
  const cached = apiCache.get(cacheKey);
  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a professional IVS Learning Hub roadmap for: ${topic}.
      Focus on 'Role-Based Navigation' - learning to become a specialist.
      Format: High-octane, logical, project-oriented.
      Provide exactly 6 key milestones.
      For each milestone, include: difficulty (Beginner, Intermediate, Advanced), duration (e.g. '2 hours'), and a brief pro-tip.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    description: "Categorize the task. Use 'Tools & Utilities' for setup or debugging tasks."
                  },
                  level: { type: Type.STRING, enum: ["Beginner", "Intermediate", "Advanced"] },
                  duration: { type: Type.STRING },
                  details: { type: Type.STRING }
                },
                required: ["text", "category", "level", "duration"]
              }
            }
          },
          required: ["title", "description", "tasks"]
        }
      }
    });

    const result = JSON.parse(response.text);
    
    // Cache the result
    apiCache.set(cacheKey, { data: result, timestamp: Date.now() });
    
    return result;
  } catch (error: any) {
    console.error("Error generating roadmap:", error);
    if (error.message?.includes('API key not valid')) {
      return {
        title: "AI Roadmap Unavailable",
        description: "AI service is currently unavailable. Please check the API key configuration.",
        tasks: []
      };
    }
    throw error;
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
) => {
  // Check if API key is configured
  if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'placeholder_key' || import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return "Aivy is currently offline. Please configure a valid Gemini API key to enable AI chat features.";
  }

  // Create a unique cache key based on the message and recent history
  const historyContext = history.slice(-3).map(msg => msg.text).join('|');
  const cacheKey = `chat_${message.substring(0, 20).toLowerCase().replace(/\s+/g, '_')}_${historyContext.substring(0, 30)}_${userContext?.role || 'learner'}`;

  // Check cache first
  const cached = apiCache.get(cacheKey);
  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  // Build user context string for system prompt (optimized for speed)
  let userContextStr = '';
  if (userContext) {
    const roleLabel = userContext.role === 'learner' ? 'HỌC VIÊN' :
                      userContext.role === 'educator' ? 'GIÁO VIÊN' :
                      'QUẢN TRỊ';

    userContextStr = `\n\n=== USER: ${roleLabel} ===\n`;
    if (userContext.displayName) userContextStr += `${userContext.displayName}\n`;

    // Add profile preferences if available (optimized)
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

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `BAN LÀ AIVY - TRỢ LÝ AI IVS LEARNING HUB. Vui vẻ, tích cực, hỗ trợ học tập.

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

LUÔN KẾT THÚC BỞI GỢI Ý HÀNH ĐỘNG!`,
      }
    });

    const result = await chat.sendMessage({ message });

    // Cache the result
    apiCache.set(cacheKey, { data: result.text, timestamp: Date.now() });

    return result.text;
  } catch (error: any) {
    console.error("Error chatting with Aivy:", error);
    if (error.message?.includes('API key not valid')) {
      return "Aivy is having connection issues. Please check the API key configuration.";
    }
    if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED') || error.message?.includes('quota')) {
      return "Aivy đang bận quá, hãy thử lại sau vài phút nhé! (Quota exceeded)";
    }
    if (error.message?.includes('rate limit')) {
      return "Aivy đang xử lý quá nhiều yêu cầu, hãy thử lại sau nhé!";
    }
    return "Xin lỗi, Aivy gặp sự cố kỹ thuật. Hãy thử lại sau!";
  }
};

export const getTaskResources = async (taskText: string) => {
  const cacheKey = `resources_${taskText.toLowerCase().substring(0, 30).replace(/\s+/g, '_')}`;
  
  // Check cache first
  const cached = apiCache.get(cacheKey);
  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Find the official documentation and best practices for: "${taskText}". Provide a 1-sentence executive summary.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Resource",
        uri: chunk.web?.uri || ""
      }))
      .filter(link => link.uri !== "") || [];

    const result = {
      text: response.text || "No details found.",
      links: links.slice(0, 3)
    };
    
    // Cache the result
    apiCache.set(cacheKey, { data: result, timestamp: Date.now() });
    
    return result;
  } catch (error: any) {
    console.error("Error getting task resources:", error);
    if (error.message?.includes('429') || error.message?.includes('RESOURCE_EXHAUSTED') || error.message?.includes('quota')) {
      return {
        text: "Hiện tại AI đang bận, hãy thử lại sau nhé!",
        links: []
      };
    }
    return {
      text: "Không thể tải tài liệu học tập lúc này.",
      links: []
    };
  }
};

// Function to clear expired cache entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of apiCache.entries()) {
    if (!isCacheValid(value.timestamp)) {
      apiCache.delete(key);
    }
  }
}, 60000); // Clean up every minute
