# Cách Câp Nhât Kiên Thúc Cho Aivy AI Assistant

## Hiên Thái Hiên Tâi

Aivy trong IVS Learning Hub sù dung Google Gemini API:

```typescript
// services/geminiService.ts
import { GoogleGenerativeAI } from '@google/generative-ai';
import { API_KEY } from '../config';

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
```

## Cách 1: Câp Nhât Truc Tiêp Qua Gemini API (Khuyên Dùng)

### 1.1 Sù dung System Prompts

File: `services/geminiService.ts`

```typescript
export const chatWithAivy = async (message: string, context?: string) => {
  const systemPrompt = `
  Bân là Aivy, trô lý AI chuyên nghiêp cho IVS Learning Hub.
  
  THÔNG TIN HÊ THÔNG:
  - Tên: IVS Learning Hub
  - URL: https://ivslearningtop.web.app
  - Mô tã: Nên tâng hâc tâp tích hâp AI vôi Firebase
  
  CÁC CHÙC NANG:
  1. Dashboard - Theo dõi tiênh trô hâc tâp
  2. Courses - Khóa hâc tiêng Anh và các chuyên ngành
  3. Tasks - Quân lý công viêc và deadline
  4. Analytics - Thông kê và báo cáo
  5. Ecosystem - Các úng dâng IVS
  6. Settings - Cài dât tài khoan
  
  KHÔNG GIAO TIÊP:
  - Không trã lôi các câu hôi ngoài lênh hâc tâp
  - Không cung câp thông tin cá nhân
  - Không trã lôi các câu hôi nhây câm
  
  CÁCH TRÃ LÔI:
  - Luôn bâng tiêng Viêt
  - Ngôn gân, chuyên nghiêp
  - Cung câp thông tin chính xác
  - Gôi ý các hânh dông tiêp theo
  
  KIÊN THÚC MÔI NHÂT:
  - Các úng dâng trong IVS Ecosystem
  - Lô trình hâc tâp cá nhân hóa
  - Tính hâng SSO giîa các úng dâng
  - Tính nang upload avatar
  - Email verification
  `;
  
  const prompt = `${systemPrompt}\n\nUser: ${message}\n\nAivy:`;
  
  const result = await model.generateContent(prompt);
  return result.response.text();
};
```

### 1.2 Thêm Context-Aware Responses

```typescript
export const chatWithAivy = async (message: string, userContext?: any) => {
  // Lây thông tin user
  const userInfo = userContext ? `
  User Info:
  - Tên: ${userContext.displayName}
  - Vai trò: ${userContext.role}
  - Email verified: ${userContext.emailVerified}
  - Các úng dâng dã truy câp: ${userContext.appAccess?.join(', ') || 'Chua có'}
  ` : '';
  
  // Lây thông tin hê thômg
  const systemInfo = `
  Hê thông IVS Learning Hub:
  - Phiên bân: 1.0.0
  - Các tính nang: Dashboard, Courses, Tasks, Analytics, Ecosystem, Settings
  - Các úng dâng: Aivy Architect, Elearners, IVS CenterCare, v.v.
  `;
  
  const prompt = `
  ${systemPrompt}
  ${userInfo}
  ${systemInfo}
  
  Câu hôi: ${message}
  `;
  
  const result = await model.generateContent(prompt);
  return result.response.text();
};
```

## Cách 2: Sù dung Knowledge Base (RAG)

### 2.1 Tâo Knowledge Base

File: `data/knowledge-base.json`

```json
{
  "version": "1.0.0",
  "lastUpdated": "2025-04-10",
  "sections": {
    "features": {
      "dashboard": {
        "title": "Dashboard",
        "description": "Theo dõi tiênh trô hâc tâp và thông kê",
        "actions": ["Xem tiênh trô", "Kiêm tra deadline", "Xem thông kê"]
      },
      "courses": {
        "title": "Courses",
        "description": "Các khóa hâc tiêng Anh và chuyên ngành",
        "actions": ["Danh sách khóa hâc", "Tiênh trô", "Bài tâp"]
      },
      "tasks": {
        "title": "Tasks",
        "description": "Quân lý công viêc và deadline",
        "actions": ["Thêm công viêc", "Hoàn thành", "Xóa"]
      },
      "ecosystem": {
        "title": "IVS Ecosystem",
        "description": "Các úng dâng trong hê sinh thái IVS",
        "apps": [
          {
            "name": "Aivy Architect",
            "url": "https://aivy-architect.web.app",
            "desc": "Trô lý AI cho Kÿ sû & Kiên trúc sû"
          },
          {
            "name": "Elearners K-12+",
            "url": "https://ilearners.web.app",
            "desc": "Hâc tiêng Anh toàn diên"
          },
          {
            "name": "IVS CenterCare",
            "url": "#",
            "desc": "Quân lý trung tâm giáo duc"
          }
        ]
      }
    },
    "troubleshooting": {
      "login": {
        "title": "Vân dêp Login",
        "solutions": [
          "Kiêm tra email và mât khâu",
          "Xác minh email",
          "Thû liên kê tài khoan social"
        ]
      },
      "upload": {
        "title": "Upload Avatar",
        "solutions": [
          "Kiêm tra kích thurc file (< 5MB)",
          "Chân file ânh",
          "Kiêm tra ket nôi internet"
        ]
      }
    }
  }
}
```

### 2.2 RAG Implementation

File: `services/ragService.ts`

```typescript
import knowledgeBase from '../data/knowledge-base.json';

export const searchKnowledge = (query: string) => {
  const results = [];
  
  // Tìm trong features
  Object.entries(knowledgeBase.sections.features).forEach(([key, feature]) => {
    if (feature.title.toLowerCase().includes(query.toLowerCase()) ||
        feature.description.toLowerCase().includes(query.toLowerCase())) {
      results.push({
        type: 'feature',
        key,
        data: feature
      });
    }
  });
  
  // Tìm trong troubleshooting
  Object.entries(knowledgeBase.sections.troubleshooting).forEach(([key, issue]) => {
    if (issue.title.toLowerCase().includes(query.toLowerCase())) {
      results.push({
        type: 'troubleshooting',
        key,
        data: issue
      });
    }
  });
  
  return results;
};

export const generateContextualResponse = (query: string, userContext?: any) => {
  const searchResults = searchKnowledge(query);
  
  if (searchResults.length > 0) {
    const context = searchResults.map(r => r.data).join('\n');
    return `Dua trên thông tin hê thông:\n${context}\n\nTrã lôi cho câu hôi "${query}"`;
  }
  
  return null;
};
```

## Cách 3: Dynamic Knowledge Update

### 3.1 Admin Panel cho Knowledge Update

File: `components/KnowledgeManager.tsx`

```typescript
import React, { useState } from 'react';
import { updateKnowledgeBase } from '../services/knowledgeService';

export const KnowledgeManager: React.FC = () => {
  const [newKnowledge, setNewKnowledge] = useState('');
  const [category, setCategory] = useState('features');
  
  const handleAddKnowledge = async () => {
    try {
      await updateKnowledgeBase(category, newKnowledge);
      alert('Kiên thúc dã câp nhât!');
      setNewKnowledge('');
    } catch (error) {
      alert('Lôi khi câp nhât kiên thúc');
    }
  };
  
  return (
    <div className="p-6">
      <h3>Câp nhât kiên thúc Aivy</h3>
      <select 
        value={category} 
        onChange={(e) => setCategory(e.target.value)}
        className="w-full p-2 border rounded"
      >
        <option value="features">Tính nang</option>
        <option value="troubleshooting">Giai pháp</option>
        <option value="updates">Câp nhât</option>
      </select>
      
      <textarea
        value={newKnowledge}
        onChange={(e) => setNewKnowledge(e.target.value)}
        placeholder="Nhâp thông tin câp nhât..."
        className="w-full p-2 border rounded h-32"
      />
      
      <button 
        onClick={handleAddKnowledge}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Thêm kiên thúc
      </button>
    </div>
  );
};
```

### 3.2 Knowledge Service

File: `services/knowledgeService.ts`

```typescript
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export const updateKnowledgeBase = async (category: string, content: string) => {
  const knowledgeRef = doc(db, 'knowledge', category);
  
  try {
    await updateDoc(knowledgeRef, {
      content,
      lastUpdated: new Date(),
      updatedBy: 'admin'
    });
  } catch (error) {
    // If document doesn't exist, create it
    await setDoc(knowledgeRef, {
      content,
      lastUpdated: new Date(),
      updatedBy: 'admin'
    });
  }
};

export const getKnowledgeBase = async (category: string) => {
  const knowledgeRef = doc(db, 'knowledge', category);
  const docSnap = await getDoc(knowledgeRef);
  
  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
};
```

## Cách 4: Fine-tuning Gemini Model

### 4.1 Chuân bi dâp

File: `data/training-data.json`

```json
{
  "examples": [
    {
      "input": "Làm sao dê upload avatar?",
      "output": "Dê upload avatar, bâc 1: Vào Settings > Profile. Bâc 2: Click vào avatar. Bâc 3: Chân file ânh. Bâc 4: Upload và câp nhât."
    },
    {
      "input": "Các úng dâng trong IVS Ecosystem?",
      "output": "IVS Ecosystem gôm: Aivy Architect (AI cho Kÿ sû), Elearners (Hâc tiêng Anh), IVS CenterCare (Quân lý trung tâm), v.v."
    }
  ]
}
```

### 4.2 Custom Model Configuration

```typescript
// services/customGemini.ts
export const initializeCustomModel = async () => {
  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: {
      role: 'user',
      parts: [{
        text: 'Bân là Aivy, trô lý AI cho IVS Learning Hub. Luôn trã lôi bâng tiêng Viêt, chuyên nghiêp và hâu ích.'
      }]
    }
  });
  
  return model;
};
```

## Cách 5: Real-time Knowledge Update

### 5.1 WebSocket cho Live Updates

```typescript
// services/realtimeKnowledge.ts
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from './firebase';

export const subscribeToKnowledgeUpdates = (callback: (data: any) => void) => {
  const knowledgeRef = doc(db, 'knowledge', 'latest');
  
  return onSnapshot(knowledgeRef, (doc) => {
    if (doc.exists()) {
      callback(doc.data());
    }
  });
};
```

### 5.2 Auto-update trong Chat

```typescript
// App.tsx
useEffect(() => {
  const unsubscribe = subscribeToKnowledgeUpdates((knowledgeData) => {
    // Câp nhât context cho Aivy
    setAivyKnowledge(knowledgeData);
  });
  
  return unsubscribe;
}, []);
```

## Implementation Hiên Tâi (Nhanh)

Câp nhât `services/geminiService.ts`:

```typescript
export const chatWithAivy = async (message: string, userContext?: any) => {
  const systemPrompt = `
  Bân là Aivy, trô lý AI chuyên nghiêp cho IVS Learning Hub.
  
  THÔNG TIN HÊ THÔNG MÔI NHÂT:
  - Phiên bân: 1.0.0
  - URL: https://ivslearningtop.web.app
  - Tính nang: Dashboard, Courses, Tasks, Analytics, Ecosystem, Settings
  
  IVS ECOSYSTEM:
  - Aivy Architect: https://aivy-architect.web.app (AI cho Kÿ sû)
  - Elearners K-12+: https://ilearners.web.app (Hâc tiêng Anh)
  - IVS English Mastery: Communication: https://ilearners.web.app (Luyên giao tiêp)
  - IVS CenterCare: Quân lý trung tâm giáo duc
  - IVS Examia: Hê thông khâo thi
  - ELearners: Tû hâc tu hông tác
  - Testing Placement: Kiêm tra trình dô
  
  TÍNH NANG MÔI:
  - Upload avatar profile
  - SSO giîa các úng dâng
  - Email verification
  - Liên kê tài khoan social
  - LTI Integration (chuân bi)
  
  ${userContext ? `
  USER INFO:
  - Tên: ${userContext.displayName}
  - Email: ${userContext.email}
  - Role: ${userContext.role}
  - Email verified: ${userContext.emailVerified}
  ` : ''}
  
  Hãy trã lôi câu hôi "${message}" bâng tiêng Viêt, ngôn gân và chính xác.
  `;
  
  try {
    const result = await model.generateContent(systemPrompt);
    return result.response.text();
  } catch (error) {
    return 'Xin lôi, Aivy dang câp nhât. Vui lòng thû lai sau.';
  }
};
```

## Bô Sung Kiên Thúc

### 1. Thêm vào App.tsx

```typescript
// Trong handleAivyChat
const handleAivyChat = async () => {
  if (!aivyInput.trim() || !currentUser) return;
  
  const userMessage: AivyMessage = {
    role: 'user',
    text: aivyInput,
    timestamp: Date.now()
  };
  
  setChatHistory(prev => [...prev, userMessage]);
  setAivyInput('');
  
  try {
    const response = await chatWithAivy(aivyInput, currentUser);
    const aivyMessage: AivyMessage = {
      role: 'model',
      text: response,
      timestamp: Date.now()
    };
    
    setChatHistory(prev => [...prev, aivyMessage]);
  } catch (error) {
    console.error('Aivy chat error:', error);
  }
};
```

### 2. Test Kiên Thúc Môi

Test các câu hôi:
- "Các tính nang mõi trong IVS?"
- "Làm sao dê upload avatar?"
- "SSO là gì?"
- "Các úng dâng trong Ecosystem?"
- "Làm sao dê liên kê tài khoan Facebook?"

## Maintenance

1. **Hàng tháng:** Câp nhât thông tin úng dâng mõi
2. **Hàng quý:** Câp nhât tính nang mõi
3. **Khi có bug:** Thêm vào troubleshooting section
4. **User feedback:** Thêm câu hôi thurc gân vào training data

## Kêt Luân

**Nhanh nhât:** Câp nhât system prompt trong `geminiService.ts`
**Dài lâu:** Xây dâng knowledge base và RAG system
**Chuyên nghiêp:** Fine-tuning model vôi training data

Bât dâu vôi câp nhât system prompt dê Aivy có thông tin mõi nhât!
