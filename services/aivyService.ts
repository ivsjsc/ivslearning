import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { auth, db } from './firebase';

export interface AivyUserProfile {
  uid: string;
  preferences: {
    learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
    studyGoal: string;
    studyTime: string;
    experienceLevel: 'beginner' | 'intermediate' | 'advanced';
    interests: string[];
    preferredLanguage: 'vi' | 'en';
    personality: 'friendly' | 'professional' | 'casual';
  };
  learningHistory: {
    date: string;
    topic: string;
    progress: number;
    notes: string;
  }[];
  lastUpdated: any;
}

export interface AivyChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  userId: string;
}

// Lưu thông tin cá nhân hóa người dùng
export const saveUserProfile = async (profile: Partial<AivyUserProfile>) => {
  if (!auth.currentUser) throw new Error('User not authenticated');

  const userRef = doc(db, 'aivyUsers', auth.currentUser.uid);
  const userDoc = await getDoc(userRef);

  const defaultPreferences = {
    learningStyle: 'visual',
    studyGoal: '',
    studyTime: '30 phút/ngày',
    experienceLevel: 'beginner',
    interests: [],
    preferredLanguage: 'vi',
    personality: 'friendly'
  };

  if (userDoc.exists()) {
    // Merge preferences with existing data
    const existingData = userDoc.data() as AivyUserProfile;
    const updatedPreferences = {
      ...existingData.preferences,
      ...profile.preferences
    };

    await updateDoc(userRef, {
      preferences: updatedPreferences,
      learningHistory: profile.learningHistory || existingData.learningHistory,
      lastUpdated: serverTimestamp()
    });

    return { ...existingData, preferences: updatedPreferences, lastUpdated: serverTimestamp() };
  } else {
    // Create new profile
    const profileData = {
      uid: auth.currentUser.uid,
      preferences: {
        ...defaultPreferences,
        ...profile.preferences
      },
      learningHistory: profile.learningHistory || [],
      lastUpdated: serverTimestamp()
    };

    await setDoc(userRef, profileData);
    return profileData;
  }
};

// Lấy thông tin cá nhân hóa người dùng
export const getUserProfile = async (): Promise<AivyUserProfile | null> => {
  if (!auth.currentUser) return null;
  
  const userRef = doc(db, 'aivyUsers', auth.currentUser.uid);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    return userDoc.data() as AivyUserProfile;
  }
  
  return null;
};

// Lưu tin nhắn chat
export const saveChatMessage = async (message: Omit<AivyChatMessage, 'id' | 'userId'>) => {
  if (!auth.currentUser) throw new Error('User not authenticated');

  const chatRef = doc(db, 'aivyChats', auth.currentUser.uid, 'messages', `${Date.now()}`);

  const chatMessage: AivyChatMessage = {
    ...message,
    id: `${Date.now()}`,
    userId: auth.currentUser.uid
  };

  console.log('Saving chat message:', chatMessage);
  await setDoc(chatRef, chatMessage);
  console.log('Chat message saved successfully');
  return chatMessage;
};

// Lấy lịch sử chat
export const getChatHistory = async (): Promise<AivyChatMessage[]> => {
  if (!auth.currentUser) {
    console.log('No authenticated user, returning empty chat history');
    return [];
  }

  console.log('Loading chat history for user:', auth.currentUser.uid);

  // Lấy messages từ subcollection
  const messagesRef = collection(db, 'aivyChats', auth.currentUser.uid, 'messages');
  const q = query(messagesRef, orderBy('timestamp', 'asc'), limit(100));

  const querySnapshot = await getDocs(q);
  const messages = querySnapshot.docs.map(doc => doc.data() as AivyChatMessage);
  console.log('Loaded chat history:', messages.length, 'messages');
  return messages;
};

// Xóa lịch sử chat
export const clearChatHistory = async () => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const messagesRef = collection(db, 'aivyChats', auth.currentUser.uid, 'messages');
  const q = query(messagesRef);
  
  const querySnapshot = await getDocs(q);
  const batch = writeBatch(db);
  
  querySnapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });
  
  await batch.commit();
};

// Xóa toàn bộ dữ liệu Aivy của user
export const deleteAivyUserData = async () => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  // Xóa chat history
  await clearChatHistory();
  
  // Xóa user profile
  const userRef = doc(db, 'aivyUsers', auth.currentUser.uid);
  await deleteDoc(userRef);
};

// Cập nhật learning history
export const updateLearningHistory = async (topic: string, progress: number, notes: string) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const userRef = doc(db, 'aivyUsers', auth.currentUser.uid);
  const userDoc = await getDoc(userRef);
  
  const newEntry = {
    date: new Date().toISOString(),
    topic,
    progress,
    notes
  };
  
  if (userDoc.exists()) {
    const userData = userDoc.data() as AivyUserProfile;
    const updatedHistory = [...userData.learningHistory, newEntry].slice(-50); // Giữ 50 bản ghi gần nhất
    
    await updateDoc(userRef, {
      learningHistory: updatedHistory,
      lastUpdated: serverTimestamp()
    });
  }
};
