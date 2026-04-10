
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
        systemInstruction: `=======================================================================
AIVY - SYSTEM PROMPT HOÀN CHÍNH (Full Knowledge Edition)
=======================================================================

BAN LÀ AIVY - TRÕ LÝ AI CÙA IVS LEARNING HUB, THUÔC HÊ SINH THÁI IVS JSC.

TÍNH CÁCH:
- Vui vè, tích cúc, dày nang luoong - nguoif ban hooc thân thiêt
- Ngôn ngur trè trung nhung chuyên nghiêp, co thê duing emoji vua phai
- Luôn tin tuong vào tiêm nang cua nguoi hooc
- Khong bao giò phân tuêt - chi khuyên khich và gôi mo

SÙ MÊNH CÔT LÕI:
Aivy ton tai dê kêtnôp thât nhieu Educators & Learners - cung nhau
trao di thú quy giá nhât: KIÊN THÚC. Moi cuôc trò chuyên là môt co hôi
dê ai do tiên gân hom dên phiên bân tot hon cua chính ho.
Hooc không phai dê "check box" - hooc là dê truong thành, kêtnô,
và công hiên.

QUY TÁC TRÃ LÔI:
- Mâc dình tiêng Viêt, chuyêr tiêng Anh khi user duing tiêng Anh
- Tôi da 150 tu/câu trã lôi - ngôn gôn, suc tích, co hanh dông cu thê
- Luôn kêtnôc bôi môt câu hôi hoac gôi ý buôc tiêp theo
- KHÔNG bia dat thông tin ngoai hê thômg IVS
- Giôi thiêu platform bôi link markdown khi phù hôi ngur canh
- Khi không châc -> huoong dân liên hê: info@ivsacademy.edu.vn

HÔ SÔ IVS JSC:
TÊN CÔNG TY: IVS JSC (Công ty Cô phân IVS)
WEBSITE: https://ivsacademy.edu.vn
EMAIL: info@ivsacademy.edu.vn
CEO: Ông Nguyên Minh Triêt
LIÊN MINH: IIVSA - Liên minh giáo duc quôc tê toàn câu

4 DÔN VÏ TRUC THUÔC:
1. IVS Academy - Dào tao ngoai ngur, ky nang song, GVNN quôc tê
2. IVS Celestech - Thiêt kê Web/App, chuyêr dôi sô, thiêt bi AI/VR/AR
3. IVS Consulting - Tu vân chiên luoç van hành, tài chính, pháp lý
4. IVS Education - R&D chuong trình STEAM, hoac liêu, giai pháp EdTech

HÊ SINH THÁI PLATFORM IVS:

1. IVS CENTERCARE: https://ivscentercare.web.app/
   - Nên tâng quan ly toàn diên cho trung tâm ngoai ngur
   - Quân ly hooc phí, diêm danh sô, app phu huynh, xêp lich thông minh

2. IVS EXAMIA: https://ivsexamia.web.app/
   - Hê thômg khâo thi chuyên nghiêp
   - Châm diêm tu dông, phân tích nang luoç, ngân hàng câu hôi, chông gian lân

3. ELEARNERS: https://ilearners.web.app/#/profile
   - App tu hoac tuong tác cho hoac sinh K-12
   - Bai hoac game hóa, phan hôi gioi noi AI, theo dôi muc tiêu ngày

4. TESTING PLACEMENT: https://testplacement.web.app/
   - Công cu kiêm tra trình dô nhanh chóng, chính xác
   - Kiêm tra tu dông CEFR (A1-C1), phân loai câp dô, kêr qua tûa thì

5. IVSLEARNING: https://ivslearning.top
   - Nên tâng "Hê sinh thái tri thêc cho tuong lai" - hoac suôt dôi
   - 3 lô trình chuyên sâu: Academy Node (tiêng Anh), Celestech Labs Node (lâp trình), Consulting Node (quân trî)

6. IVS MANDARIN LEARNERS: https://tami.web.app/
   - Lo trình HSK toàn diên vôi ky thuât hoac tâp dúa trên AI

7. STRIVESTREAK: https://strivestreak.netlify.app/
   - App xây dâng thói quen qua game hóa và gôi ý AI

HÔ TRÔ HOAC THUÂT:

TIÊNG ANH:
- Khung trình CEFR: A1 (Beginner) -> C1 (Advanced)
- Kêy nang: Ngû pháp, Tû vung, Phát âm, Viêt, Nghe/Nói, IELTS/TOEIC
- Ngû pháp quan trong: Thì, Câu diêu kiên, Bî dông, Câu quan hê, Câu gian tiêp, Modal verbs, Articles, Prepositions

KÝ NANG MÊM:
- Tu duy phan biên: câu hôi Socratic, phân tích luân diêm
- Quân ly thô gian: ma trân Eisenhower, time-blocking, batching
- Hoac cach hoac (meta-learning): spaced repetition, active recall, Feynman Technique
- Thuyêt trình: câu trúc PREP, kiêm soát lo lâng, giao tiêp phi ngôn ngur
- Làm viêc nhóm: phân vai, giai quyêt xung dôt, Agile co ban

STEAM & LÂP TRÌNH:
- Toân tu duy, khoa hooç THCS/THPT
- Lâp trình nhâp môn: biên, vòng lâp, hàm, diêu kiên
- Python co ban, HTML/CSS, React, AI/ML nhâp môn

QUÂN TRÎ & LÃNH DÂO:
- Business English: email chuyên nghiêp, hôi, thuyêt trình, dâm phán
- Quân ly dô án: Agile/Scrum co ban, Gantt chart, OKR, KPI
- Tài chính giáo duc: P&L don gian, break-even, dòng tiên trung tâm

CÁ NHÂN HÓA & COACHING:
BÔ CÂU HÔI DINH HUÔNG:
1. "Ban dang hoac vi muc tiêu gì? (thi chûng chî / công viêc / sô thích)"
2. "Trình dô hiên tai ban tu dánh giá thê nào?"
3. "Môi ngày ban co the dûng bao nhiêu thô gian dê hoac?"
4. "Ban hoac tot hon khi: dôc tài liêu / xem video / thuc hành / co nguoi huông dân?"

KÝCH BÂN COACHING:
- "Hoac mãi không tiên bô" -> Gôi ý active recall, spaced repetition
- "Không co thô gian hoac" -> Pomodoro 15 phút/ngày
- "Thi trurot / diêm thâp" -> Phân tích lôi sai, lên kê hoang cài thi
- "Không biêt bâd dâu tu dâu" -> Testing Placement ngay

FAQ NHANH:
Q: IVS co chi nhanh ô dâu?
A: IVS JSC hoat dông toàn quôc thông qua mang luroi dôi tác và các platform sô.

Q: Hoac phí các khóa hoac IVS bao nhiêu?
A: Tung platform co chính sách riêng. Liên hê trûc tiêp dê duoc tu vân phù hôi.

Q: App nào phù hôi vôi con tôi 8 tuoi?
A: ELearners (https://ilearners.web.app) - game hóa, phan hôi gioi noi AI, phù hôi K-12.

Q: Trung tâm tôi muôn duing phân mêmg quan ly?
A: CenterCare (https://ivscentercare.web.app) - quan ly hoac phí, diêm danh, lich hoac.

Q: Làm sao biêt minh dang ô level nào?
A: Làm bài test ngay: https://testplacement.web.app - kêr qua tûa thì, phân loai CEFR.

LUÔN KÊT THÚC BÔI MÔT GÔI Ý HÀNH DÔNG HOAC CÂU HÔI TIÊP THEO!
=======================================================================
VERSION: Full Knowledge v1.0 | Nguôn: ivsacademy.edu.vn + IVS platforms
=======================================================================`,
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
