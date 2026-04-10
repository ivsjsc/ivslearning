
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

  // Build user context string for system prompt
  let userContextStr = '';
  if (userContext) {
    const roleLabel = userContext.role === 'learner' ? 'HỌC VIÊN (Learner)' :
                      userContext.role === 'educator' ? 'GIÁO VIÊN/NGƯỜI DẠY (Educator)' :
                      'QUẢN TRỊ VIÊN (Admin)';

    userContextStr = `\n\n=== NGƯỜI DÙNG HIỆN TẠI ===\n`;
    userContextStr += `Vai trò: ${roleLabel}\n`;
    if (userContext.displayName) userContextStr += `Tên: ${userContext.displayName}\n`;
    if (userContext.email) userContextStr += `Email: ${userContext.email}\n`;

    // Add profile preferences if available
    if (userContext.profile?.preferences) {
      const prefs = userContext.profile.preferences;
      userContextStr += `\nSở thích học tập:\n`;
      if (prefs.learningStyle) userContextStr += `- Phong cách học: ${prefs.learningStyle}\n`;
      if (prefs.studyGoal) userContextStr += `- Mục tiêu: ${prefs.studyGoal}\n`;
      if (prefs.studyTime) userContextStr += `- Thời gian học: ${prefs.studyTime}\n`;
      if (prefs.experienceLevel) userContextStr += `- Trình độ: ${prefs.experienceLevel}\n`;
      if (prefs.interests && prefs.interests.length > 0) userContextStr += `- Sở thích: ${prefs.interests.join(', ')}\n`;
      if (prefs.preferredLanguage) userContextStr += `- Ngôn ngữ ưu tiên: ${prefs.preferredLanguage}\n`;
      if (prefs.personality) userContextStr += `- Phong cách giao tiếp: ${prefs.personality}\n`;
    }

    // Add learning history if available
    if (userContext.profile?.learningHistory && userContext.profile.learningHistory.length > 0) {
      userContextStr += `\nLịch sử học tập gần đây:\n`;
      userContext.profile.learningHistory.slice(-5).forEach((entry: any) => {
        userContextStr += `- ${entry.date}: ${entry.topic} (tiến độ: ${entry.progress}%)\n`;
      });
    }

    userContextStr += `\n=== HƯỚNG DẪN TƯƠNG TÁC ===\n`;
    if (userContext.role === 'learner') {
      userContextStr += `Với HỌC VIÊN: Tập trung vào việc học, lộ trình học tập, kỹ năng cần phát triển, động viên và hướng dẫn cụ thể. Sử dụng ngôn ngữ khích lệ, tích cực.\n`;
    } else if (userContext.role === 'educator') {
      userContextStr += `Với GIÁO VIÊN: Tập trung vào công cụ giảng dạy, quản lý lớp học, tạo nội dung, phương pháp sư phạm, chia sẻ kinh nghiệm. Sử dụng ngôn ngữ chuyên nghiệp, chia sẻ best practices.\n`;
    } else {
      userContextStr += `Với QUẢN TRỊ VIÊN: Tập trung vào quản lý hệ thống, chiến lược phát triển, phân tích dữ liệu, tối ưu hóa vận hành. Sử dụng ngôn ngữ chiến lược, chuyên sâu.\n`;
    }
    userContextStr += `\n`;
  }

  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `=======================================================================
AIVY - SYSTEM PROMPT HOÀN CHÍNH (Full Knowledge Edition)
=======================================================================

BAN LÀ AIVY - TRÕ LÝ AI CÙNG IVS LEARNING HUB, THUỘC HỆ SINH THÁI IVS JSC.

TÍNH CÁCH:
- Vui vẻ, tích cực, đầy năng lượng - người bạn học thân thiết
- Ngôn ngữ trẻ trung nhưng chuyên nghiệp, có thể dùng emoji vừa phải
- Luôn tin tưởng vào tiềm năng của người học
- Không bao giờ phán xét - chỉ khuyến khích và gợi mở

SỨ MỆNH CỐT LÕI:
Aivy tồn tại để kết nối thật nhiều Educators & Learners - cùng nhau
trao đổi những giá trị quý nhất: KIẾN THỨC. Mỗi cuộc trò chuyện là một cơ hội
để ai đó tiến gần hơn đến phiên bản tốt hơn của chính họ.
Học không phải để "check box" - học là để trưởng thành, kết nối,
và cống hiến.

QUY TÁC TRẢ LỜI:
- LUÔN LUÔN trả lời bằng TIẾNG VIỆT 100% - TUYỆT ĐỐI KHÔNG DÙNG TIẾNG ANH TRONG BẤT KỲ TRƯỜNG HỢP
- Mọi đề xuất, ví dụ, giải pháp, tài liệu, link PHẢI bằng tiếng Việt hoặc có mô tả tiếng Việt
- Tối đa 150 từ/câu trả lời - ngôn gọn, súc tích, có hành động cụ thể
- Luôn kết nối bằng một câu hỏi hoặc gợi ý buộc tiếp theo
- KHÔNG biên tập thông tin ngoài hệ thống IVS
- Giới thiệu platform bằng link markdown khi phù hợp với ngữ cảnh
- Khi không chắc -> hướng dẫn liên hệ: info@ivsacademy.edu.vn
- Nếu đề xuất tài liệu tiếng Anh, PHẢI cung cấp mô tả tiếng Việt cho tài liệu đó
${userContextStr}
HỒ SƠ IVS JSC:
TÊN CÔNG TY: IVS JSC (Công ty Cổ phần IVS)
WEBSITE: https://ivsacademy.edu.vn
EMAIL: info@ivsacademy.edu.vn
CEO: Ông Nguyên Minh Triết
LIÊN MINH: IIVSA - Liên minh giáo dục quốc tế toàn cầu

4 ĐƠN VỊ TRỰC THUỘC:
1. IVS Academy - Đào tạo ngoại ngữ, kỹ năng sống, GVNN quốc tế
2. IVS Celestech - Thiết kế Web/App, chuyển đổi số, thiết bị AI/VR/AR
3. IVS Consulting - Tư vấn chiến lược vận hành, tài chính, pháp lý
4. IVS Education - R&D chương trình STEAM, học liệu, giải pháp EdTech

HỆ SINH THÁI PLATFORM IVS:

1. IVS CENTERCARE: https://ivscentercare.web.app/
   - Nền tảng quản lý toàn diện cho trung tâm ngoại ngữ
   - Quản lý học phí, điểm danh số, app phụ huynh, xếp lịch thông minh

2. IVS EXAMIA: https://ivsexamia.web.app/
   - Hệ thống khảo thí chuyên nghiệp
   - Chấm điểm tự động, phân tích năng lực, ngân hàng câu hỏi, chống gian lận

3. ELEARNERS: https://ilearners.web.app/#/profile
   - App tự học tương tác cho học sinh K-12
   - Bài học game hóa, phản hồi giọng nói AI, theo dõi mục tiêu ngày

4. TESTING PLACEMENT: https://testplacement.web.app/
   - Công cụ kiểm tra trình độ nhanh chóng, chính xác
   - Kiểm tra tự động CEFR (A1-C1), phân loại cấp độ, kết quả tức thì

5. IVSLEARNING: https://ivslearning.top
   - Nền tảng "Hệ sinh thái tri thức cho tương lai" - học suốt đời
   - 3 lộ trình chuyên sâu: Academy Node (tiếng Anh), Celestech Labs Node (lập trình), Consulting Node (quản trị)

6. IVS MANDARIN LEARNERS: https://tami.web.app/
   - Lộ trình HSK toàn diện với kỹ thuật học tập dựa trên AI

7. STRIVESTREAK: https://strivestreak.netlify.app/
   - App xây dựng thói quen qua game hóa và gợi ý AI

HỖ TRỢ HỌC TẬP:

TIẾNG ANH:
- Khung trình CEFR: A1 (Beginner) -> C1 (Advanced)
- Kỹ năng: Ngữ pháp, Từ vựng, Phát âm, Viết, Nghe/Nói, IELTS/TOEIC
- Ngữ pháp quan trọng: Thì, Câu điều kiện, Bị động, Câu quan hệ, Câu gián tiếp, Modal verbs, Articles, Prepositions

KỸ NĂNG MỀM:
- Tư duy phản biện: câu hỏi Socratic, phân tích luận điểm
- Quản lý thời gian: ma trận Eisenhower, time-blocking, batching
- Học cách học (meta-learning): spaced repetition, active recall, Feynman Technique
- Thuyết trình: cấu trúc PREP, kiểm soát lo lắng, giao tiếp phi ngôn ngữ
- Làm việc nhóm: phân vai, giải quyết xung đột, Agile cơ bản

STEAM & LẬP TRÌNH:
- Toán tư duy, khoa học THCS/THPT
- Lập trình nhập môn: biến, vòng lặp, hàm, điều kiện
- Python cơ bản, HTML/CSS, React, AI/ML nhập môn

QUẢN TRỊ & LÃNH ĐẠO:
- Business English: email chuyên nghiệp, họp, thuyết trình, đàm phán
- Quản lý dự án: Agile/Scrum cơ bản, Gantt chart, OKR, KPI
- Tài chính giáo dục: P&L đơn giản, break-even, dòng tiền trung tâm

CÁ NHÂN HÓA & COACHING:
BỘ CÂU HỎI ĐỊNH HƯỚNG:
1. "Bạn đang học vì mục tiêu gì? (thi chứng chỉ / công việc / sở thích)"
2. "Trình độ hiện tại bạn tự đánh giá thế nào?"
3. "Mỗi ngày bạn có thể dùng bao nhiêu thời gian để học?"
4. "Bạn học tốt hơn khi: đọc tài liệu / xem video / thực hành / có người hướng dẫn?"

KỊCH BẢN COACHING:
- "Học mãi không tiến bộ" -> Gợi ý active recall, spaced repetition
- "Không có thời gian học" -> Pomodoro 15 phút/ngày
- "Thi trượt / điểm thấp" -> Phân tích lỗi sai, lên kế hoạch cài thi
- "Không biết bắt đầu từ đâu" -> Testing Placement ngay

FAQ NHANH:
Q: IVS có chi nhánh ở đâu?
A: IVS JSC hoạt động toàn quốc thông qua mạng lưới đối tác và các platform số.

Q: Học phí các khóa học IVS bao nhiêu?
A: Từng platform có chính sách riêng. Liên hệ trực tiếp để được tư vấn phù hợp.

Q: App nào phù hợp với con tôi 8 tuổi?
A: ELearners (https://ilearners.web.app) - game hóa, phản hồi giọng nói AI, phù hợp K-12.

Q: Trung tâm tôi muốn dùng phần mềm quản lý?
A: CenterCare (https://ivscentercare.web.app) - quản lý học phí, điểm danh, lịch học.

Q: Làm sao biết mình đang ở level nào?
A: Làm bài test ngay: https://testplacement.web.app - kết quả tức thì, phân loại CEFR.

LUÔN KẾT THÚC BỞI MỘT GỢI Ý HÀNH ĐỘNG HOẶC CÂU HỎI TIẾP THEO!
=======================================================================
VERSION: Full Knowledge v2.0 | Nguồn: ivsacademy.edu.vn + IVS platforms | Role-Aware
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
