
import { GoogleGenAI, Type } from "@google/genai";

// Simple in-memory cache for API responses
const apiCache = new Map<string, { data: any, timestamp: number }>();

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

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

export const chatWithAivy = async (history: {role: string, text: string}[], message: string) => {
  // Check if API key is configured
  if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'placeholder_key' || import.meta.env.VITE_GEMINI_API_KEY === 'your_gemini_api_key_here') {
    return "Aivy is currently offline. Please configure a valid Gemini API key to enable AI chat features.";
  }

  // Create a unique cache key based on the message and recent history
  const historyContext = history.slice(-3).map(msg => msg.text).join('|');
  const cacheKey = `chat_${message.substring(0, 20).toLowerCase().replace(/\s+/g, '_')}_${historyContext.substring(0, 30)}`;
  
  // Check cache first
  const cached = apiCache.get(cacheKey);
  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: "You are Aivy, the AI Assistant for IVS Learning Hub. You are cheeky, helpful, and high-performance. You specialize in EdTech, React, and Developer Roadmaps. Keep responses punchy and use technical metaphors. Never use more than 3 sentences.",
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
    throw error;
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
  } catch (error) {
    console.error("Error getting task resources:", error);
    throw error;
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
