
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRoadmap = async (topic: string): Promise<any> => {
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

  return JSON.parse(response.text);
};

export const chatWithAivy = async (history: {role: string, text: string}[], message: string) => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: "You are Aivy, the AI Assistant for IVS Learning Hub. You are cheeky, helpful, and high-performance. You specialize in EdTech, React, and Developer Roadmaps. Keep responses punchy and use technical metaphors. Never use more than 3 sentences.",
    }
  });
  
  const result = await chat.sendMessage({ message });
  return result.text;
};

export const getTaskResources = async (taskText: string) => {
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

  return {
    text: response.text || "No details found.",
    links: links.slice(0, 3)
  };
};
