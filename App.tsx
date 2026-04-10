
import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  LayoutDashboard, Search, Target, BarChart3, Grid2X2, Sparkles, Zap, MessageSquare,
  X, Flame, Plus, ShieldCheck, Terminal, BookOpen, RefreshCcw, ChevronUp, MonitorPlay,
  Users, LogOut, Facebook, Globe, ExternalLink, Filter, User as UserIcon, ChevronDown,
  LogIn, Settings, Shield, Link as LinkIcon, Bell, Palette, Send, Camera, Mail, Phone, Fingerprint,
  Code2, BrainCircuit, GraduationCap, Briefcase, Rocket, Globe2
} from 'lucide-react';
import { Task, Course, ViewTab, AivyMessage, TaskCategory, UserRole, IVSUser } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  auth, db, storage, googleProvider, facebookProvider, syncUserToFirestore, signInWithGoogle
} from './services/firebase';
import {
  signInWithPopup, onAuthStateChanged, signOut, linkWithPopup, unlink, linkWithCredential,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
  sendPasswordResetEmail, sendEmailVerification, EmailAuthProvider
} from 'firebase/auth';
import { doc, updateDoc, collection, addDoc, query, where, getDocs, onSnapshot, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Lazy loaded components
const ProgressBar = lazy(() => import('./components/ProgressBar'));
const TaskItem = lazy(() => import('./components/TaskItem'));
const StatsDashboard = lazy(() => import('./components/StatsDashboard'));
const CourseCard = lazy(() => import('./components/CourseCard'));
const VirtualTaskList = lazy(() => import('./components/VirtualTaskList'));

import { generateRoadmap, chatWithAivy } from './services/multiAIService';
import {
  saveUserProfile,
  getUserProfile,
  clearChatHistory,
  deleteAivyUserData,
  saveChatMessage,
  getChatHistory,
  type AivyUserProfile
} from './services/aivyService';
import ErrorBoundary from './components/ErrorBoundary';
import LoadingSpinner from './components/LoadingSpinner';
import Skeleton from './components/Skeleton';
import OptimizedImage from './components/OptimizedImage';
import AuthMenu from './components/AuthMenu';
import AboutPage from './components/AboutPage';

const LEARNING_NODES = [
  {
    id: 'academy',
    title: 'IVS Academy',
    subtitle: 'Language & STEM',
    desc: 'Tiếng Anh giao tiếp chuẩn quốc tế, Robotics và tư duy logic cho thế hệ mới.',
    icon: <GraduationCap size={32} />,
    color: 'from-emerald-500/20 to-teal-500/20',
    borderColor: 'group-hover:border-emerald-500/50',
    accent: 'text-emerald-400'
  },
  {
    id: 'celestech',
    title: 'Celestech Labs',
    subtitle: 'Development & AI',
    desc: 'Làm chủ React, Python và Kỹ nghệ AI với các dự án thực tế "high-octane".',
    icon: <Code2 size={32} />,
    color: 'from-blue-500/20 to-indigo-500/20',
    borderColor: 'group-hover:border-blue-500/50',
    accent: 'text-blue-400'
  },
  {
    id: 'consulting',
    title: 'IVS Consulting',
    subtitle: 'Strategic Growth',
    desc: 'Kỹ năng lãnh đạo, quản trị dự án và tối ưu hóa vận hành doanh nghiệp 4.0.',
    icon: <Briefcase size={32} />,
    color: 'from-orange-500/20 to-rose-500/20',
    borderColor: 'group-hover:border-orange-500/50',
    accent: 'text-orange-400'
  }
];

const IVS_ECOSYSTEM = [
  {
    name: "Aivy Architect",
    url: "https://aivy-architect.web.app",
    icon: "🏛️",
    desc: "Trợ lý AI chuyên nghiệp tích hợp kiến thức Kỹ sư & Kiến trúc sư. Hỗ trợ phân tích kết cấu, tối ưu không gian và phác họa ý tưởng 3D.",
    category: "Specialized"
  },
  {
    name: "AIVY English Testing Placement",
    url: "https://aivy-testing.web.app",
    icon: "📝",
    desc: "Nền tảng kiểm tra và đánh giá trình độ tiếng Anh tích hợp trí tuệ nhân tạo Aivy.",
    category: "Learning"
  },
  {
    name: "Auto-fill with AI",
    url: "https://cv-w-aivy.web.app",
    icon: "🧾",
    tagline: "Upload your existing CV (PDF, DOCX) to get started.",
    desc: "Tự động điền thông tin và tối ưu hóa CV từ file PDF/DOCX hiện có bằng trí tuệ nhân tạo để bắt đầu nhanh chóng.",
    category: "Creative"
  },
  {
    name: "StaySmart",
    url: "https://homestayeasy.web.app/",
    icon: "🏘️",
    tagline: "Nhà trọ IVS",
    desc: "Nền tảng quản lý và tìm kiếm phòng trọ thông minh, tối ưu trải nghiệm cho người thuê và chủ nhà.",
    category: "Management"
  },
  {
    name: "Elearners K-12+",
    url: "https://ilearners.web.app/",
    icon: "🎓",
    tagline: "App học tiếng Anh Elearners K-12+",
    desc: "Nền tảng học tiếng Anh toàn diện cho học sinh từ mầm non đến trung học và người đi làm.",
    category: "Learning"
  },
  {
    name: "IVS English Mastery: Communication",
    url: "https://ilearners.web.app/",
    icon: "/images/logo/elearners.png",
    thumbnail: "/images/logo/elearners.png",
    tagline: "Luyện giao tiếp tiếng Anh chuyên sâu",
    desc: "Ứng dụng luyện giao tiếp tiếng Anh với các bài tập thực tế, hội thoại và tình huống giao tiếp đa dạng.",
    category: "Learning"
  },
  // Educational Center Apps
  {
    name: "IVS CenterCare",
    url: "#",
    icon: "🏢",
    tagline: "Platform #1",
    desc: "Nền tảng quản trị toàn diện đồng bộ dữ liệu học viên, lịch học, học phí và báo cáo vận hành thời gian thực.",
    features: ["Quản lý Học phí", "Điểm danh Số", "Đồng bộ App Phụ huynh", "Xếp lịch Thông minh"],
    category: "Education Center"
  },
  {
    name: "IVS Examia",
    url: "#",
    icon: "📊",
    tagline: "Platform #2",
    desc: "Hệ thống khảo thí chuyên nghiệp cho trung tâm ngoại ngữ, cung cấp giải pháp toàn diện cho thi giữa kỳ, cuối kỳ và thi thử quốc tế.",
    features: ["Chấm điểm Tự động", "Phân tích Năng lực", "Ngân hàng Câu hỏi", "Chống gian lận"],
    category: "Education Center"
  },
  {
    name: "ELearners",
    url: "#",
    icon: "📚",
    tagline: "Platform #3",
    desc: "Ứng dụng tự học tương tác cho học sinh K-12 với lộ trình cá nhân hóa, kết nối việc học tại trung tâm và tại nhà.",
    features: ["Bài học Game hóa", "Phản hồi Giọng nói AI", "Theo dõi Mục tiêu Ngày", "Hệ thống Phần thưởng"],
    category: "Education Center"
  },
  {
    name: "Testing Placement",
    url: "#",
    icon: "🎯",
    tagline: "Platform #4",
    desc: "Công cụ kiểm tra trình độ đầu vào chính xác, tối ưu hóa việc phân loại lớp.",
    features: ["Kiểm tra Tự động", "Phân loại Cấp độ", "Kết quả Tức thì", "Xuất Báo cáo"],
    category: "Education Center"
  },
  {
    name: "IVS KinderLink",
    url: "https://ivskinderlink.web.app/",
    icon: "🧸",
    desc: "Hệ thống quản lý mầm non kết nối tương tác giữa nhà trường và phụ huynh thời gian thực.",
    category: "Management"
  },
  {
    name: "TAMI",
    url: "https://tami.web.app/",
    icon: "🌍",
    tagline: "Chào mừng bạn đến với TAMI!",
    desc: "Ứng dụng học tập kết hợp văn hóa và ngôn ngữ chuyên sâu cho mọi trình độ.",
    category: "Learning"
  },
  {
    name: "IVS Testing Placement",
    url: "https://testingplacement.web.app/",
    icon: "🧪",
    tagline: "Đánh giá trình độ tiếng Anh chuyên nghiệp • Kết nối với ELearners",
    desc: "Đánh giá trình độ tiếng Anh chuyên nghiệp và kết nối trực tiếp với lộ trình học tập tại ELearners.",
    category: "Learning"
  },
  {
    name: "Vethoi",
    url: "https://vethoi.web.app/",
    icon: "🚗",
    tagline: "App demo book xe.",
    desc: "Ứng dụng demo đặt xe trực tuyến, tối ưu hóa quá trình di chuyển và quản lý chuyến đi.",
    category: "Management"
  },
  {
    name: "Ledger2gether",
    url: "https://ledger2gether.web.app/",
    icon: "👛",
    tagline: "Sổ chung",
    desc: "Ứng dụng quản lý chi tiêu nhóm minh bạch, phù hợp cho gia đình hoặc hội nhóm chung phòng.",
    category: "Management"
  },
  {
    name: "Cocoa AI",
    url: "https://cocoa-ai.web.app/",
    icon: "🧠",
    tagline: "Cocoa AI tâm lý học,",
    desc: "Ứng dụng hỗ trợ tâm lý học sử dụng AI để thấu hiểu, phân tích và tư vấn cảm xúc cho người dùng.",
    category: "Specialized"
  },
  {
    name: "MoonFlow",
    url: "https://moonflow.web.app/",
    icon: "🌙",
    tagline: "Theo dõi chu kỳ kinh nguyệt",
    desc: "Trình theo dõi chu kỳ kinh nguyệt và sức khỏe phụ nữ thông minh, bảo mật và tinh tế.",
    category: "Specialized"
  },
  {
    name: "Luv Yoga",
    url: "https://luv-yoga.web.app/",
    icon: "🧘",
    tagline: "App cho trung tâm Yoga",
    desc: "Hệ thống quản lý trung tâm Yoga, đặt lịch tập và theo dõi tiến trình của từng học viên.",
    category: "Creative"
  },
  {
    name: "NurseFlow",
    url: "https://nursefl0w.web.app/",
    icon: "🩺",
    tagline: "App cho sinh viên điều dưỡng",
    desc: "Công cụ hỗ trợ chuyên dụng quản lý công việc và học tập cho sinh viên ngành điều dưỡng.",
    category: "Specialized"
  }
];

const ECO_CATEGORIES = ["All", "Learning", "Management", "Specialized", "Creative", "Media", "Education Center"];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useLocalStorage<ViewTab>('ivs_active_tab', 'dashboard');
  const [tasks, setTasks] = useLocalStorage<Task[]>('ivs_tasks', []);
  const [chatHistory, setChatHistory] = useState<AivyMessage[]>([]);
  const [currentUser, setCurrentUser] = useState<IVSUser | null>(null);
  const [ecoFilter, setEcoFilter] = useState("All");
  const [loadingAuth, setLoadingAuth] = useState(true);
  
  const [isAivyOpen, setIsAivyOpen] = useState(false);
  const [isAuthMenuOpen, setIsAuthMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authDisplayName, setAuthDisplayName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [aivyInput, setAivyInput] = useState("");
  const [topic, setTopic] = useState("");
  const [generating, setGenerating] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [isLinkEmailModalOpen, setIsLinkEmailModalOpen] = useState(false);
  const [linkEmail, setLinkEmail] = useState("");
  const [linkPassword, setLinkPassword] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  
  // Aivy Settings State
  const [aivyUserProfile, setAivyUserProfile] = useState<AivyUserProfile | null>(null);
  const [showAivySettings, setShowAivySettings] = useState(false);
  const [aivyPreferences, setAivyPreferences] = useState({
    learningStyle: 'visual' as 'visual' | 'auditory' | 'kinesthetic' | 'reading',
    studyGoal: '',
    studyTime: '30 phút/ngày',
    experienceLevel: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    interests: [] as string[],
    preferredLanguage: 'vi' as 'vi' | 'en',
    personality: 'friendly' as 'friendly' | 'professional' | 'casual'
  });
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const authMenuRef = useRef<HTMLDivElement>(null);

  // Helper to render icon (emoji or image)
  const renderIcon = (icon: string, thumbnail?: string) => {
    if (thumbnail && (thumbnail.startsWith('/') || thumbnail.startsWith('http'))) {
      return <img src={thumbnail} alt="" className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-500 rounded-xl" />;
    }
    if (icon.startsWith('/') || icon.startsWith('http')) {
      return <img src={icon} alt="" className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-500 rounded-xl" />;
    }
    return <span className="text-4xl group-hover:scale-110 transition-transform duration-500">{icon}</span>;
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          try {
            const userData = await syncUserToFirestore(user);
            setCurrentUser(userData as IVSUser);
          } catch (syncError: any) {
            console.error('Sync error, but login succeeded:', syncError);
            // Set basic user data even if sync fails
            setCurrentUser({
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'IVS Member',
              photoURL: user.photoURL || '',
              role: UserRole.LEARNER,
              isApproved: true,
              createdAt: new Date(),
              preferences: { theme: 'dark', notifications: true },
              enrolledCourses: [],
              linkedProviders: user.providerData.map(p => p.providerId)
            } as IVSUser);
          }

          // Load chat history from Firestore
          try {
            const firestoreChatHistory = await getChatHistory();
            // Convert Firestore format to app format and sort by timestamp
            const appChatHistory = firestoreChatHistory
              .map(msg => ({
                role: msg.role as 'user' | 'model',
                text: msg.text,
                timestamp: msg.timestamp
              }))
              .sort((a, b) => a.timestamp - b.timestamp);
            setChatHistory(appChatHistory);
          } catch (chatError) {
            console.error('Failed to load chat history from Firestore:', chatError);
            // Keep existing localStorage chat history as fallback
          }
        } else {
          setCurrentUser(null);
          setChatHistory([]); // Clear chat history when user logs out
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        setCurrentUser(null);
      }
      setLoadingAuth(false);
    });
    return unsubscribe;
  }, []);

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    try {
      const result = provider === 'google'
        ? await signInWithGoogle()
        : await signInWithPopup(auth, facebookProvider);
      if (result.user) {
        try {
          await syncUserToFirestore(result.user);
        } catch (syncError: any) {
          console.error('Sync error, but login succeeded:', syncError);
          // Continue even if sync fails - user is logged in
        }
        setIsAuthMenuOpen(false);
      }
    } catch (error: any) {
      let errorMsg = 'Neural Link failed';

      if (error.code === 'auth/popup-closed-by-user') {
        errorMsg = 'Neural Link was cancelled';
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMsg = 'Domain not authorized. Please contact admin.';
      } else if (error.code === 'auth/popup-blocked') {
        errorMsg = 'Popup blocked. Please allow popups and try again.';
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        errorMsg = 'Tài khoản này đã liên kết với phương thức đăng nhập khác. Vui lòng sử dụng phương thức đó.';
      } else if (error.code === 'auth/cancelled-popup-request') {
        errorMsg = 'Đăng nhập bị hủy. Vui lòng thử lại.';
      } else if (error.message.includes('Missing or insufficient permissions')) {
        errorMsg = 'Login succeeded but data sync failed. Please try again.';
      } else {
        errorMsg = 'Neural Link failed: ' + error.message;
      }

      console.error('Social login error:', error);
      alert(errorMsg);
    }
  };

  const handleLinkAccount = async (provider: 'google' | 'facebook') => {
    if (!auth.currentUser) return;
    try {
      const targetProvider = provider === 'google' ? googleProvider : facebookProvider;
      await linkWithPopup(auth.currentUser, targetProvider);
      try {
        const userData = await syncUserToFirestore(auth.currentUser);
        setCurrentUser(userData as IVSUser);
      } catch (syncError: any) {
        console.error('Sync error after linking, but link succeeded:', syncError);
        // Continue even if sync fails - account is linked
      }
      alert("Liên kết thành công!");
    } catch (error: any) {
      let errorMsg = 'Liên kết thất bại';

      if (error.code === 'auth/cancelled-popup-request') {
        errorMsg = 'Đã hủy liên kết. Vui lòng thử lại.';
      } else if (error.code === 'auth/popup-closed-by-user') {
        errorMsg = 'Đã hủy liên kết. Vui lòng thử lại.';
      } else if (error.code === 'auth/popup-blocked') {
        errorMsg = 'Popup bị chặn. Vui lòng cho phép popup và thử lại.';
      } else if (error.code === 'auth/credential-already-in-use') {
        errorMsg = 'Tài khoản này đã được liên kết.';
      } else if (error.code === 'auth/provider-already-linked') {
        errorMsg = 'Phương thức này đã được liên kết.';
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        errorMsg = 'Tài khoản này đã liên kết với phương thức khác.';
      } else {
        errorMsg = 'Liên kết thất bại: ' + error.message;
      }

      console.error('Account linking error:', error);
      alert(errorMsg);
    }
  };

  const handleLinkEmailPassword = async () => {
    if (!auth.currentUser || !linkEmail || !linkPassword) {
      alert("Vui lòng nhập email và mật khẩu");
      return;
    }
    try {
      // Check if user already has email from Google
      const hasGoogleEmail = auth.currentUser?.providerData.some(p => p.providerId === 'google.com' && p.email === linkEmail);
      
      if (hasGoogleEmail) {
        // User has email from Google, need to add password instead
        alert("Email này đã được liên kết từ Google. Vui lòng sử dụng tính năng đặt lại mật khẩu trong phần cài đặt.");
        return;
      }
      
      // Link new email/password
      const credential = EmailAuthProvider.credential(linkEmail, linkPassword);
      await linkWithCredential(auth.currentUser, credential);
      
      // Check if email is already verified
      if (!auth.currentUser?.emailVerified) {
        try {
          await sendEmailVerification(auth.currentUser);
          alert("Email đã liên kết thành công!\n\nVui lòng kiểm tra email xác minh ở:\n- Hộp thư chính (Inbox)\n- Thư rác (Spam/Junk)\n- Thư quảng cáo (Promotions)");
        } catch (verifyError: any) {
          console.error('Email verification error:', verifyError);
          alert("Email đã liên kết thành công! (Không thể gửi email xác minh, có thể email đã được xác minh)");
        }
      } else {
        alert("Email đã liên kết thành công!");
      }
      
      const userData = await syncUserToFirestore(auth.currentUser);
      setCurrentUser(userData as IVSUser);
      setIsLinkEmailModalOpen(false);
      setLinkEmail("");
      setLinkPassword("");
    } catch (error: any) {
      if (error.code === 'auth/provider-already-linked') {
        alert("Email này đã được liên kết với tài khoản khác. Vui lòng sử dụng email khác.");
      } else if (error.code === 'auth/email-already-in-use') {
        alert("Email này đã được sử dụng bởi tài khoản khác.");
      } else {
        alert("Liên kết email thất bại: " + error.message);
      }
    }
  };


  const handleUnlinkAccount = async (providerId: string) => {
    if (!auth.currentUser || (currentUser?.linkedProviders.length || 0) <= 1) {
      alert("Cannot unlink the only login method.");
      return;
    }
    try {
      await unlink(auth.currentUser, providerId);
      const userData = await syncUserToFirestore(auth.currentUser);
      setCurrentUser(userData as IVSUser);
    } catch (error: any) {
      alert("Unlink failed: " + error.message);
    }
  };

  const handleUpdateProfile = async (updates: Partial<IVSUser>) => {
    if (!currentUser) return;
    setSyncing(true);
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, updates);
      setCurrentUser({ ...currentUser, ...updates });
    } catch (error) {
      console.error("Update failed", error);
    } finally {
      setTimeout(() => setSyncing(false), 500);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthInfo("");
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Vui lòng nhập email và mật khẩu.");
      return;
    }

    try {
      if (authMode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        if (authDisplayName.trim()) {
          await updateProfile(credential.user, { displayName: authDisplayName.trim() });
        }
        await syncUserToFirestore(
          auth.currentUser || credential.user,
          { displayName: authDisplayName.trim() || credential.user.displayName || 'IVS Member' }
        );
        if (!credential.user.emailVerified) {
          await sendEmailVerification(credential.user);
          setAuthInfo("Đã gửi email xác thực. Vui lòng kiểm tra hộp thư.");
        }
      } else {
        const credential = await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        await syncUserToFirestore(credential.user);
        if (!credential.user.emailVerified) {
          setAuthInfo("Tài khoản chưa xác thực email. Bạn vẫn có thể dùng app, nhưng nên xác thực để bảo mật hơn.");
        }
      }

      setIsAuthMenuOpen(false);
      setAuthEmail("");
      setAuthPassword("");
      setAuthDisplayName("");
      setActiveTab('dashboard');
    } catch (error: any) {
      const code = error?.code || '';
      if (code === 'auth/email-already-in-use') {
        setAuthError('Email này đã được đăng ký.');
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('Email hoặc mật khẩu không đúng.');
      } else if (code === 'auth/weak-password') {
        setAuthError('Mật khẩu phải có ít nhất 6 ký tự.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Email/Password chưa được bật trong Firebase Console.');
      } else {
        setAuthError(error?.message || 'Đăng nhập thất bại.');
      }
    }
  };

  const handlePasswordReset = async () => {
    setAuthError("");
    setAuthInfo("");
    if (!authEmail.trim()) {
      setAuthError("Nhập email trước khi yêu cầu đặt lại mật khẩu.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, authEmail.trim());
      setAuthInfo("Đã gửi email đặt lại mật khẩu.");
    } catch (error: any) {
      setAuthError(error?.message || "Không thể gửi email đặt lại mật khẩu.");
    }
  };

  const handleResendVerification = async () => {
    setAuthError("");
    setAuthInfo("");
    const user = auth.currentUser;
    if (!user) {
      setAuthError("Bạn cần đăng nhập để gửi lại email xác thực.");
      return;
    }
    try {
      await sendEmailVerification(user);
      setAuthInfo("Đã gửi lại email xác thực. Vui lòng kiểm tra: Inbox, Thư rác (Spam), Thư quảng cáo.");
      
      // Reload user to check if email is now verified
      await user.reload();
      if (user.emailVerified) {
        const userData = await syncUserToFirestore(user);
        setCurrentUser(userData as IVSUser);
      }
    } catch (error: any) {
      setAuthError(error?.message || "Không thể gửi lại email xác thực.");
    }
  };

  const handleReloadAuth = async () => {
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      const userData = await syncUserToFirestore(auth.currentUser);
      setCurrentUser(userData as IVSUser);
      alert("Đã reload trạng thái xác thực!");
    } catch (error: any) {
      alert("Không thể reload: " + error.message);
    }
  };

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file ảnh');
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      alert('Kích thước file không được vượt quá 5MB');
      return;
    }

    setUploadingImage(true);
    try {
      // Create a reference to the file in Firebase Storage
      const storageRef = ref(storage, `avatars/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
      
      // Upload the file
      await uploadBytes(storageRef, file);
      
      // Get the download URL
      const downloadURL = await getDownloadURL(storageRef);
      
      // Update Firebase Auth profile
      await updateProfile(auth.currentUser, { photoURL: downloadURL });
      
      // Update Firestore user data
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, { photoURL: downloadURL });
      
      // Update local state
      setCurrentUser(prev => prev ? { ...prev, photoURL: downloadURL } : null);
      
      alert('Đã cập nhật ảnh profile thành công!');
    } catch (error: any) {
      console.error('Image upload error:', error);
      alert('Không thể upload ảnh: ' + error.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // Aivy Settings Handlers
  const handleLoadAivyProfile = async () => {
    try {
      const profile = await getUserProfile();
      if (profile && profile.preferences) {
        setAivyUserProfile(profile);
        setAivyPreferences(profile.preferences);
      } else {
        // Set default preferences if profile doesn't exist
        const defaultPrefs = {
          learningStyle: 'visual' as const,
          studyGoal: '',
          studyTime: '30 phút/ngày',
          experienceLevel: 'beginner' as const,
          interests: [] as string[],
          preferredLanguage: 'vi' as const,
          personality: 'friendly' as const
        };
        setAivyPreferences(defaultPrefs);
      }
    } catch (error) {
      console.error('Error loading Aivy profile:', error);
    }
  };

  const handleSaveAivyPreferences = async () => {
    try {
      await saveUserProfile({ preferences: aivyPreferences });
      alert('Đã lưu cài đặt Aivy thành công!');
      setShowAivySettings(false);
    } catch (error: any) {
      console.error('Error saving Aivy preferences:', error);
      alert('Không thể lưu cài đặt: ' + error.message);
    }
  };

  const handleClearAivyChat = async () => {
    if (!confirm('Bạn có chắc muốn xóa toàn bộ lịch sử chat với Aivy?')) return;
    
    try {
      await clearChatHistory();
      setChatHistory([]);
      alert('Đã xóa lịch sử chat thành công!');
    } catch (error: any) {
      console.error('Error clearing chat history:', error);
      alert('Không thể xóa lịch sử chat: ' + error.message);
    }
  };

  const handleDeleteAivyData = async () => {
    if (!confirm('Bạn có chắc muốn xóa toàn bộ dữ liệu Aivy? Hành động này không thể hoàn tác!')) return;
    
    try {
      await deleteAivyUserData();
      setAivyUserProfile(null);
      setAivyPreferences({
        learningStyle: 'visual',
        studyGoal: '',
        studyTime: '30 phút/ngày',
        experienceLevel: 'beginner',
        interests: [],
        preferredLanguage: 'vi',
        personality: 'friendly'
      });
      alert('Đã xóa toàn bộ dữ liệu Aivy thành công!');
    } catch (error: any) {
      console.error('Error deleting Aivy data:', error);
      alert('Không thể xóa dữ liệu: ' + error.message);
    }
  };

  const handleToggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleUpdateTask = (id: string, newText: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, text: newText } : t));
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    if (!currentUser) {
      setIsAuthMenuOpen(true);
      return;
    }
    setGenerating(true);
    try {
      const result = await generateRoadmap(topic);
      const newTasks: Task[] = result.tasks.map((task: any, idx: number) => ({
        id: `task-${Date.now()}-${idx}`,
        text: task.text,
        category: task.category,
        level: task.level,
        duration: task.duration,
        completed: false
      }));
      setTasks(newTasks);
      setActiveTab('missions');
    } catch (error) {
      console.error("Failed to generate roadmap:", error);
    } finally {
      setGenerating(false);
    }
  };

  const handleAivyChat = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!aivyInput.trim()) return;
    const userMsg: AivyMessage = { role: 'user', text: aivyInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    const currentInput = aivyInput;
    setAivyInput("");
    try {
      // Save user message to Firestore
      try {
        await saveChatMessage({ role: 'user', text: currentInput, timestamp: Date.now() });
      } catch (firestoreError) {
        console.error('Failed to save user message to Firestore:', firestoreError);
      }

      // Build user context for Aivy
      let userContext;
      if (currentUser) {
        // Load user profile from Firestore for Aivy context
        try {
          const aivyProfile = await getUserProfile();
          userContext = {
            role: currentUser.role === UserRole.LEARNER ? 'learner' as const :
                   currentUser.role === UserRole.EDUCATOR ? 'educator' as const :
                   'admin' as const,
            displayName: currentUser.displayName,
            email: currentUser.email,
            profile: aivyProfile
          };
        } catch (profileError) {
          console.error('Failed to load Aivy profile:', profileError);
          // Fallback to basic user info
          userContext = {
            role: currentUser.role === UserRole.LEARNER ? 'learner' as const :
                   currentUser.role === UserRole.EDUCATOR ? 'educator' as const :
                   'admin' as const,
            displayName: currentUser.displayName,
            email: currentUser.email
          };
        }
      }

      const reply = await chatWithAivy(
        chatHistory.map(h => ({ role: h.role, text: h.text })),
        currentInput,
        userContext
      );
      const modelMsg: AivyMessage = { role: 'model', text: reply || "Protocol timeout.", timestamp: Date.now() };
      setChatHistory(prev => [...prev, modelMsg]);

      // Save model message to Firestore
      try {
        await saveChatMessage({ role: 'model', text: modelMsg.text, timestamp: Date.now() });
      } catch (firestoreError) {
        console.error('Failed to save model message to Firestore:', firestoreError);
      }
    } catch (error) {
      console.error("Aivy error:", error);
    }
  };

  const progressPercent = tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0;

  const navigation = [
    { id: 'dashboard', label: 'Trang Chủ', icon: LayoutDashboard, public: true },
    { id: 'explore', label: 'Khám Phá', icon: Search, public: true },
    { id: 'about', label: 'Về Chúng Tôi', icon: BookOpen, public: true },
    { id: 'missions', label: 'Nhiệm Vụ', icon: Target, public: false, role: UserRole.LEARNER },
    { id: 'studio', label: 'Studio', icon: MonitorPlay, public: false, role: UserRole.EDUCATOR },
    { id: 'analytics', label: 'Thống Kê', icon: BarChart3, public: false, role: UserRole.LEARNER },
    { id: 'ecosystem', label: 'Hệ Sinh Thái', icon: Grid2X2, public: true },
    { id: 'settings', label: 'Cài Đặt', icon: Settings, public: false, role: UserRole.LEARNER }
  ].filter(nav => nav.public || (currentUser && (currentUser.role === UserRole.ADMIN || !nav.role || nav.role === currentUser.role)));

  if (loadingAuth) return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center font-black italic text-orange-500">
      <img src="/images/logo/logo-ivslearning-square.png" alt="IVS Learning" className="w-16 h-16 mb-6 animate-pulse" />
      <div className="text-2xl mb-6">IVS_CORE_LOADING...</div>
      <LoadingSpinner size="lg" className="text-orange-500" />
    </div>
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen text-slate-100 flex flex-col lg:flex-row font-sans pb-20 lg:pb-0 relative overflow-hidden">
      <style>{`
        @keyframes completion-pop {
          0% { transform: scale(0.6) translateZ(0); opacity: 0; }
          70% { transform: scale(1.2) translateZ(0); opacity: 1; }
          100% { transform: scale(1) translateZ(0); opacity: 1; }
        }
        .completion-pop-animation {
          animation: completion-pop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          will-change: transform;
        }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.03); border-radius: 10px; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .node-glow:hover {
          box-shadow: 0 0 30px rgba(76, 94, 247, 0.1);
          transform: translateZ(0);
          will-change: transform, box-shadow;
        }
        .hover-translate-y-transition {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          will-change: transform;
        }
        .hover-translate-y-transition:hover {
          transform: translateY(-8px) translateZ(0);
        }
        .smooth-transition {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          will-change: auto;
        }
      `}</style>
      
      <div className="pointer-events-none absolute inset-0 mesh opacity-60" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />

      {/* Sidebar Navigation */}
      <aside className="w-72 border-r border-white/10 bg-slate-950/70 hidden lg:flex flex-col sticky top-0 h-screen backdrop-blur-2xl relative z-10">
        <div className="p-8 flex items-center justify-center">
          <img src="/images/logo/logo-ivslearning.png" alt="IVS Learning" className="h-20 w-full max-w-56 object-contain" />
        </div>
        <nav className="flex-1 px-4 space-y-1.5 mt-6">
          {navigation.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ViewTab)}
              className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                ? 'ivs-button-secondary text-white border border-orange-400/20 shadow-lg shadow-orange-500/10' 
                : 'nav-link hover:bg-white/5'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 flex flex-col relative z-10">
        {/* Header */}
        <header className="h-20 border-b border-white/10 bg-slate-950/55 backdrop-blur-2xl flex items-center justify-between px-6 md:px-10 sticky top-0 z-40">
          <div className="flex items-center gap-4 lg:hidden">
            <img src="/images/logo/logo-ivslearning.png" alt="IVS Learning" className="h-12 w-auto" />
          </div>
          <div className="hidden md:flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.42em] text-slate-400">{activeTab} system online</h2>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsAivyOpen(!isAivyOpen)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-2xl relative border border-white/10 group shadow-lg shadow-purple-500/25 hover:scale-105 transition-all"
            >
              <MessageSquare size={20} className="text-white" />
              {isAivyOpen && <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>}
            </button>
            <AuthMenu
              currentUser={currentUser}
              isOpen={isAuthMenuOpen}
              authMode={authMode}
              authEmail={authEmail}
              authPassword={authPassword}
              authDisplayName={authDisplayName}
              authError={authError}
              authInfo={authInfo}
              emailVerified={auth.currentUser?.emailVerified}
              onClose={() => setIsAuthMenuOpen(false)}
              onToggleOpen={() => setIsAuthMenuOpen(!isAuthMenuOpen)}
              onModeChange={setAuthMode}
              onEmailChange={setAuthEmail}
              onPasswordChange={setAuthPassword}
              onDisplayNameChange={setAuthDisplayName}
              onSubmit={handleEmailAuth}
              onPasswordReset={handlePasswordReset}
              onResendVerification={handleResendVerification}
              onGoogle={() => handleSocialLogin('google')}
              onFacebook={() => handleSocialLogin('facebook')}
              onProfile={() => { setActiveTab('settings'); setIsAuthMenuOpen(false); }}
              onLogout={handleLogout}
            />
            
            {/* Email Linking Modal */}
            {isLinkEmailModalOpen && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 w-full max-w-md relative">
                  <button 
                    onClick={() => setIsLinkEmailModalOpen(false)}
                    className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-2">Liên kết Email</h3>
                  <p className="text-slate-400 text-sm mb-6">Thêm email và mật khẩu để đăng nhập bằng tài khoản email/password</p>
                  
                  {auth.currentUser?.providerData.some(p => p.providerId === 'google.com') && (
                    <div className="mb-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl">
                      <p className="text-xs text-blue-400 font-semibold">
                        ⚠️ Email hiện tại: <span className="text-white">{auth.currentUser?.email}</span>
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Email từ Google đã được liên kết sẵn. Vui lòng sử dụng email khác nếu muốn thêm phương thức đăng nhập mới.
                      </p>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Email</label>
                      <input 
                        type="email" 
                        value={linkEmail}
                        onChange={(e) => setLinkEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Mật khẩu</label>
                      <input 
                        type="password" 
                        value={linkPassword}
                        onChange={(e) => setLinkPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all"
                      />
                    </div>
                    <button 
                      onClick={handleLinkEmailPassword}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:opacity-90 transition-opacity"
                    >
                      Liên kết Email
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="p-6 md:p-12 max-w-7xl mx-auto w-full relative z-10">
          {activeTab === 'dashboard' && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
              {/* Mission & Vision Banner */}
              <div className="glass-card p-8 md:p-14 rounded-[2.5rem] relative overflow-hidden shadow-2xl gradient-bg">
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 blur-[140px] rounded-full"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 blur-[140px] rounded-full"></div>
                <div className="relative z-10">
                  <p className="text-[10px] font-semibold text-orange-400 uppercase tracking-[0.52em] mb-4">Mã Tiêu & Định Hướng Phát Triển 2028</p>
                  <h3 className="text-3xl md:text-6xl font-black tracking-tight text-white leading-[0.92] mb-6 max-w-5xl">
                    <span className="text-gradient">IVS LEARNING</span> - Nền Tảng <br/> <span className="text-orange-400">Kết Nối Tri Thức</span> Cho Học Sinh Việt
                  </h3>
                  <p className="text-sm md:text-base text-slate-300 font-medium leading-relaxed max-w-3xl mb-8">
                    Chúng tôi sứ mệnh mang đến những khóa học đơn giản, chất lượng, dễ tiếp cận cho mọi học sinh và sinh viên Việt Nam. Mỗi người có đam mê đều có thể chia sẻ kiến thức và trở thành Educator.
                  </p>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 md:gap-4">
                      <div className="ivs-card px-4 py-3 backdrop-blur-md border-l-2 border-orange-500 text-center">
                        <p className="text-lg font-black text-orange-400 mb-1">500+</p>
                        <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">Khóa Hoc FREE</p>
                      </div>
                      <div className="ivs-card px-4 py-3 backdrop-blur-md border-l-2 border-blue-500 text-center">
                        <p className="text-lg font-black text-blue-400 mb-1">100K+</p>
                        <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">Hoc Viên</p>
                      </div>
                      <div className="ivs-card px-4 py-3 backdrop-blur-md border-l-2 border-purple-500 text-center">
                        <p className="text-lg font-black text-purple-400 mb-1">500+</p>
                        <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-widest">Educators</p>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-xs md:text-sm text-slate-400 font-medium italic">
                        Muc tiêu huóng dén nám 2028 - Kêu gôi cùng nhau phát triën nèn táng giáo duc vì tuóng lai
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Educator CTA */}
              <div className="bg-gradient-to-r from-orange-500/10 to-blue-500/10 border border-orange-500/20 rounded-[2rem] p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/20 blur-[80px] rounded-full"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                        <GraduationCap size={20} className="text-white" />
                      </div>
                      <h4 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white">
                        Trở Thành Educator
                      </h4>
                    </div>
                    <p className="text-slate-300 text-xs md:text-sm font-medium leading-relaxed mb-4 md:mb-6">
                      Bạn có đam mê muốn chia sẻ kiến thức? Đăng ký trở thành Educator ngay hôm nay! Quy trình xét duyệt đơn giản, minh bạch.
                    </p>
                    <button
                      onClick={() => {
                        if (!currentUser) {
                          setIsAuthMenuOpen(true);
                        } else {
                          // Open email client to send registration request
                          const subject = encodeURIComponent('Yêu cầu đăng ký trở thành Educator');
                          const body = encodeURIComponent(
                            `Chào đội ngũ IVS Learning,\n\n` +
                            `Tôi rất quan tâm đến việc trở thành Educator trên nền tảng IVS Learning.\n\n` +
                            `Thông tin cá nhân:\n` +
                            `- Họ và tên: ${currentUser.displayName || ''}\n` +
                            `- Email: ${currentUser.email || ''}\n` +
                            `- UID: ${currentUser.uid}\n\n` +
                            `Xin vui lòng cung cấp thêm thông tin về quy trình đăng ký và các bước tiếp theo.\n\n` +
                            `Cảm ơn và mong sớm nhận được phản hồi.\n\n` +
                            `Trân trọng,`
                          );
                          window.location.href = `mailto:triet@ivslearning.top?subject=${subject}&body=${body}`;
                        }
                      }}
                      className="ivs-button px-6 py-3 rounded-xl font-black uppercase text-xs md:text-sm tracking-widest flex items-center gap-2"
                    >
                      Đăng Ký Ngay <Rocket size={16} />
                    </button>
                  </div>
                  <div className="hidden md:block">
                    <img src="/images/logo/logo-ivslearnig-4educators.png" alt="Educator" className="w-32 h-32 md:w-48 md:h-48 object-contain opacity-60" />
                  </div>
                </div>
              </div>

              {/* Course Discovery */}
              <div className="space-y-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white">Tìm Khóa Học</h4>
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-[0.32em]">Khám phá các khóa học từ Educators Việt Nam</p>
                  </div>
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      placeholder="Tìm khóa học, Educator..."
                      className="ivs-input w-full md:w-80"
                    />
                    <button className="ivs-button px-6 py-3 rounded-xl flex items-center gap-2">
                      <Search size={16} /> Tìm Kiếm
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {LEARNING_NODES.map((node) => (
                    <div
                      key={node.id}
                      onClick={() => setActiveTab('explore')}
                      className={`feature-card group cursor-pointer p-8 rounded-[2rem] transition-all hover-translate-y-transition node-glow`}
                    >
                      <div className={`${node.accent} mb-6 transition-transform group-hover:scale-110 duration-500`}>
                        {node.icon}
                      </div>
                      <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.32em] mb-1">{node.subtitle}</h5>
                      <h3 className="text-2xl font-black uppercase tracking-tight text-white mb-4 text-gradient">{node.title}</h3>
                      <p className="text-xs text-slate-300/80 font-medium leading-relaxed mb-6">{node.desc}</p>
                      <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-slate-100 opacity-70 group-hover:opacity-100 transition-opacity">
                        Khám Phá <ChevronUp className="rotate-90" size={12} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats & Progress */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="ivs-card p-8 rounded-[2rem] backdrop-blur-md relative group overflow-hidden">
                  <h3 className="text-sm md:text-base font-black mb-8 flex items-center gap-3 uppercase tracking-[0.28em]"><Zap size={20} className="text-orange-400" /> AI Roadmapper</h3>
                  <form onSubmit={(e) => { e.preventDefault(); handleGenerate(); }} className="space-y-5">
                    <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Nhập từ khóa (ví dụ: AI, React)..." className="ivs-input py-5 px-8 text-sm font-semibold" />
                    <button onClick={handleGenerate} disabled={generating} className="ivs-button w-full py-5 rounded-2xl flex items-center justify-center gap-3 uppercase text-sm font-black disabled:opacity-50">
                      {generating ? <RefreshCcw size={20} className="animate-spin" /> : <Sparkles size={20} />}
                      {generating ? "Đang khởi tạo..." : "Tạo Lộ Trình"}
                    </button>
                  </form>
                  {!currentUser && <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setIsAuthMenuOpen(true)} className="ivs-button px-6 py-3 rounded-xl font-black text-[10px] tracking-[0.24em] uppercase">Identity Link Required</button>
                  </div>}
                </div>
                <Suspense fallback={
                  <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-2xl shadow-xl h-[180px] flex flex-col items-center justify-center space-y-4">
                    <LoadingSpinner size="md" className="text-slate-600" />
                    <Skeleton variant="text" className="w-24 h-4" />
                  </div>
                }>
                  <StatsDashboard tasks={tasks} />
                </Suspense>
              </div>
            </div>
          )}

          {activeTab === 'explore' && (
            <div className="space-y-10 animate-in fade-in duration-700">
              <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                  <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase leading-none">Learning Vault</h2>
                  <p className="text-slate-500 text-sm font-bold tracking-widest mt-2">NÓI TRI THÉC TOÀN CÀU * TRUY C P M</p>
                </div>
              </div>
              
              {/* Search and Filter Bar */}
              <div className="ivs-card p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Tìm kiếm khóa học..."
                      className="ivs-input w-full"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select className="ivs-input px-4 py-2">
                      <option>Tất cả cấp độ</option>
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                    <select className="ivs-input px-4 py-2">
                      <option>Tất cả danh mục</option>
                      <option>Academy</option>
                      <option>Celestech</option>
                      <option>Consulting</option>
                    </select>
                    <button className="ivs-button px-6">
                      <Search size={16} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <Suspense fallback={
                  <div className="bg-slate-900/30 border border-slate-800 rounded-2xl overflow-hidden h-80 flex flex-col">
                    <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                      <LoadingSpinner size="md" className="text-slate-600" />
                    </div>
                    <div className="p-5 flex flex-col flex-1 space-y-3">
                      <Skeleton variant="text" className="w-16 h-3 rounded" />
                      <Skeleton variant="text" className="h-5 rounded w-3/4" />
                      <div className="flex items-center gap-4 mt-auto pt-4">
                        <Skeleton variant="text" className="w-12 h-3 rounded" />
                        <Skeleton variant="rectangular" className="h-8 rounded-lg flex-1" />
                      </div>
                    </div>
                  </div>
                }>
                  <CourseCard course={{ id: 1, title: "IVS English Mastery: Communication", category: "Academy", level: "intermediate", rating: 4.9, students: 1200, price: "PREMIUM", icon: "🇬🇧" }} onEnroll={() => { if(!currentUser) setIsAuthMenuOpen(true); else setActiveTab('missions'); }} />
                </Suspense>
                <Suspense fallback={
                  <div className="bg-slate-900/30 border border-slate-800 rounded-2xl overflow-hidden h-80 flex flex-col">
                    <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                      <LoadingSpinner size="md" className="text-slate-600" />
                    </div>
                    <div className="p-5 flex flex-col flex-1 space-y-3">
                      <Skeleton variant="text" className="w-16 h-3 rounded" />
                      <Skeleton variant="text" className="h-5 rounded w-3/4" />
                      <div className="flex items-center gap-4 mt-auto pt-4">
                        <Skeleton variant="text" className="w-12 h-3 rounded" />
                        <Skeleton variant="rectangular" className="h-8 rounded-lg flex-1" />
                      </div>
                    </div>
                  </div>
                }>
                  <CourseCard course={{ id: 2, title: "High-Octane React & Next.js", category: "Celestech", level: "advanced", rating: 5.0, students: 850, price: "FREE", icon: "⚛️" }} onEnroll={() => { if(!currentUser) setIsAuthMenuOpen(true); else setActiveTab('missions'); }} />
                </Suspense>
                <Suspense fallback={
                  <div className="bg-slate-900/30 border border-slate-800 rounded-2xl overflow-hidden h-80 flex flex-col">
                    <div className="h-40 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                      <LoadingSpinner size="md" className="text-slate-600" />
                    </div>
                    <div className="p-5 flex flex-col flex-1 space-y-3">
                      <Skeleton variant="text" className="w-16 h-3 rounded" />
                      <Skeleton variant="text" className="h-5 rounded w-3/4" />
                      <div className="flex items-center gap-4 mt-auto pt-4">
                        <Skeleton variant="text" className="w-12 h-3 rounded" />
                        <Skeleton variant="rectangular" className="h-8 rounded-lg flex-1" />
                      </div>
                    </div>
                  </div>
                }>
                  <CourseCard course={{ id: 3, title: "Strategic HR Management", category: "Consulting", level: "beginner", rating: 4.8, students: 500, price: "PREMIUM", icon: "👔" }} onEnroll={() => { if(!currentUser) setIsAuthMenuOpen(true); else setActiveTab('missions'); }} />
                </Suspense>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
              <AboutPage />
            </div>
          )}

          {activeTab === 'settings' && currentUser && (
             <div className="animate-in fade-in duration-700 space-y-10">
              <div className="bg-slate-900/50 border border-white/5 p-8 rounded-[3rem] overflow-hidden">
                <div className="relative h-32 bg-gradient-to-r from-orange-600/20 to-blue-600/20 -mx-8 -mt-8 mb-16 border-b border-white/5 flex items-end px-8 pb-4">
                  <div className="flex items-end gap-6 translate-y-10">
                    <div className="relative group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfileImageUpload}
                        className="hidden"
                        id="profile-image-upload"
                      />
                      <label 
                        htmlFor="profile-image-upload"
                        className="relative group cursor-pointer"
                      >
                        <OptimizedImage 
                          src={currentUser.photoURL || '/images/team/default-avatar.png'} 
                          alt="User avatar" 
                          className="w-24 h-24 rounded-[2rem] border-4 border-slate-950 bg-slate-900 object-cover shadow-2xl" 
                          width={96}
                          height={96}
                          priority
                        />
                        <div className={`absolute inset-0 flex items-center justify-center bg-black/40 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity`}>
                          {uploadingImage ? (
                            <RefreshCcw size={24} className="text-white animate-spin" />
                          ) : (
                            <Camera size={24} className="text-white" />
                          )}
                        </div>
                      </label>
                    </div>
                    <div className="pb-2">
                      <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">{currentUser.displayName}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-2">
                          <Fingerprint size={12} /> Access Tier: {currentUser.role}
                        </p>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg ${auth.currentUser?.emailVerified ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-300'}`}>
                          {auth.currentUser?.emailVerified ? 'Email verified' : 'Email not verified'}
                        </span>
                        {!auth.currentUser?.emailVerified && (
                          <>
                            <button 
                              onClick={handleResendVerification}
                              className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 transition-colors"
                            >
                              Gửi lại
                            </button>
                            <button 
                              onClick={handleReloadAuth}
                              className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg bg-purple-500/15 text-purple-400 hover:bg-purple-500/25 transition-colors"
                            >
                              Reload
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="ml-auto pb-2">
                    {syncing ? (
                      <span className="text-[9px] font-black uppercase text-orange-500 flex items-center gap-2 animate-pulse">
                         <RefreshCcw size={12} className="animate-spin" /> Synchronizing...
                      </span>
                    ) : (
                      <span className="text-[9px] font-black uppercase text-emerald-500 flex items-center gap-2">
                        <ShieldCheck size={12} /> Neural Node Verified
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4">
                  <div className="space-y-8">
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
                        <UserIcon size={14} /> Neural Metadata
                      </h4>
                      <div className="space-y-4">
                        <div className="grid gap-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Identity Alias</label>
                          <input type="text" defaultValue={currentUser.displayName} onBlur={(e) => handleUpdateProfile({ displayName: e.target.value })} className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all" />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Avatar Terminal (URL)</label>
                          <input type="text" defaultValue={currentUser.photoURL || ''} onBlur={(e) => handleUpdateProfile({ photoURL: e.target.value })} placeholder="https://..." className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all" />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Phone Number</label>
                          <input type="tel" defaultValue={currentUser.phoneNumber || ''} onBlur={(e) => handleUpdateProfile({ phoneNumber: e.target.value })} placeholder="+84..." className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all" />
                        </div>
                        <div className="grid gap-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Bio</label>
                          <textarea defaultValue={currentUser.bio || ''} onBlur={(e) => handleUpdateProfile({ bio: e.target.value })} rows={4} placeholder="Giới thiệu ngắn về bạn..." className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-orange-500/50 outline-none transition-all resize-none" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-8">
                     <div className="p-8 bg-orange-500/[0.03] border border-orange-500/10 rounded-[2.5rem]">
                        <h4 className="text-sm font-black italic uppercase tracking-tighter text-orange-500 mb-4 flex items-center gap-2">
                           <Shield size={18} /> Distributed Security
                        </h4>
                        <p className="text-[11px] text-slate-400 font-medium leading-relaxed uppercase tracking-tight">
                           Hồ sơ của bạn được mã hóa và lưu trữ tại nút IVS (Firestore). Phân quyền tự động áp dụng trên toàn bộ hệ sinh thái IVS.
                        </p>
                     </div>
                     <div className="p-8 bg-slate-950/40 border border-white/5 rounded-[2.5rem] space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-[0.2em] text-slate-300">Account Summary</h4>
                        <div className="grid gap-3 text-sm">
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <span className="text-slate-400">Email</span>
                            <span className="font-semibold text-white break-all text-right">{currentUser.email}</span>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <span className="text-slate-400">Provider</span>
                            <span className="font-semibold text-white">{currentUser.linkedProviders?.join(', ') || 'email/password'}</span>
                          </div>
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <span className="text-slate-400">Notifications</span>
                            <span className="font-semibold text-white">{currentUser.preferences?.notifications ? 'On' : 'Off'}</span>
                          </div>
                        </div>
                     </div>
                     
                     {/* Account Linking Section */}
                     <div className="p-8 bg-gradient-to-br from-blue-500/[0.05] to-purple-500/[0.05] border border-blue-500/20 rounded-[2.5rem] space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-2">
                           <LinkIcon size={16} /> Linked Accounts
                        </h4>
                        <p className="text-[11px] text-slate-400 font-medium">
                           Liên kết các tài khoản social để đăng nhập bằng nhiều phương thức
                        </p>
                        
                        <div className="space-y-3">
                          {/* Email/Password Account */}
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                                <Mail size={16} className="text-slate-300" />
                              </div>
                              <span className="font-semibold text-white">Email/Password</span>
                            </div>
                            {auth.currentUser?.providerData.some(p => p.providerId === 'password') ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Đã liên kết</span>
                              </div>
                            ) : (
                              <button 
                                onClick={() => setIsLinkEmailModalOpen(true)}
                                className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider"
                              >
                                Liên kết Email
                              </button>
                            )}
                          </div>
                          
                          {/* Google Account */}
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                                <svg width="16" height="16" viewBox="0 0 24 24">
                                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                              </div>
                              <span className="font-semibold text-white">Google</span>
                            </div>
                            {currentUser.linkedProviders?.includes('google.com') || auth.currentUser?.providerData.some(p => p.providerId === 'google.com') ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Đã liên kết</span>
                                <button 
                                  onClick={() => handleUnlinkAccount('google.com')}
                                  className="text-xs font-bold text-red-400 hover:text-red-300 uppercase tracking-wider"
                                >
                                  Hủy
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => handleLinkAccount('google')}
                                className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider"
                              >
                                Liên kết
                              </button>
                            )}
                          </div>
                          
                          {/* Facebook Account */}
                          <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                                </svg>
                              </div>
                              <span className="font-semibold text-white">Facebook</span>
                            </div>
                            {currentUser.linkedProviders?.includes('facebook.com') || auth.currentUser?.providerData.some(p => p.providerId === 'facebook.com') ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Đã liên kết</span>
                                <button 
                                  onClick={() => handleUnlinkAccount('facebook.com')}
                                  className="text-xs font-bold text-red-400 hover:text-red-300 uppercase tracking-wider"
                                >
                                  Hủy
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => handleLinkAccount('facebook')}
                                className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wider"
                              >
                                Liên kết
                              </button>
                            )}
                          </div>
                        </div>
                     </div>
                     
                     {/* Aivy Settings Section */}
                     <div className="p-8 bg-gradient-to-br from-purple-500/[0.05] to-pink-500/[0.05] border border-purple-500/20 rounded-[2.5rem] space-y-4">
                        <h4 className="text-sm font-black uppercase tracking-[0.2em] text-purple-400 flex items-center gap-2">
                           <BrainCircuit size={16} /> Aivy AI Settings
                        </h4>
                        <p className="text-[11px] text-slate-400 font-medium">
                           Cá nhân hóa trải nghiệm chat với AI Aivy
                        </p>

                        {/* Main CTA Button */}
                        <button
                          onClick={() => setIsAivyOpen(true)}
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-lg shadow-purple-500/25"
                        >
                          <MessageSquare size={20} />
                          Chat với Aivy
                        </button>

                        <div className="space-y-3">
                          <button 
                            onClick={handleClearAivyChat}
                            className="w-full flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 hover:bg-white/10 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <MessageSquare size={16} className="text-purple-400" />
                              </div>
                              <span className="font-semibold text-white">Xóa lịch sử chat</span>
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Clear</span>
                          </button>
                          
                          <button 
                            onClick={() => {
                              setShowAivySettings(!showAivySettings);
                              if (!showAivySettings) handleLoadAivyProfile();
                            }}
                            className="w-full flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 hover:bg-white/10 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <Settings size={16} className="text-purple-400" />
                              </div>
                              <span className="font-semibold text-white">Cá nhân hóa Aivy</span>
                            </div>
                            <ChevronDown size={16} className={`text-slate-400 transition-transform ${showAivySettings ? 'rotate-180' : ''}`} />
                          </button>
                          
                          {showAivySettings && (
                            <div className="p-6 bg-slate-950/50 rounded-2xl space-y-4 border border-white/5">
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Kiểu học tập</label>
                                <select 
                                  value={aivyPreferences.learningStyle}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, learningStyle: e.target.value as any})}
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                >
                                  <option value="visual">Hình ảnh (Visual)</option>
                                  <option value="auditory">Nghe (Auditory)</option>
                                  <option value="kinesthetic">Vận động (Kinesthetic)</option>
                                  <option value="reading">Đọc (Reading)</option>
                                </select>
                              </div>
                              
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Mục tiêu học tập</label>
                                <input 
                                  type="text"
                                  value={aivyPreferences.studyGoal}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, studyGoal: e.target.value})}
                                  placeholder="Ví dụ: IELTS 6.0 trong 6 tháng"
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                />
                              </div>
                              
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Thời gian học mỗi ngày</label>
                                <select 
                                  value={aivyPreferences.studyTime}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, studyTime: e.target.value})}
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                >
                                  <option value="15 phút/ngày">15 phút/ngày</option>
                                  <option value="30 phút/ngày">30 phút/ngày</option>
                                  <option value="1 giờ/ngày">1 giờ/ngày</option>
                                  <option value="2 giờ/ngày">2 giờ/ngày</option>
                                  <option value="Tùy chỉnh">Tùy chỉnh</option>
                                </select>
                              </div>
                              
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Trình độ hiện tại</label>
                                <select 
                                  value={aivyPreferences.experienceLevel}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, experienceLevel: e.target.value as any})}
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                >
                                  <option value="beginner">Beginner (Mới bắt đầu)</option>
                                  <option value="intermediate">Intermediate (Trung cấp)</option>
                                  <option value="advanced">Advanced (Nâng cao)</option>
                                </select>
                              </div>
                              
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Ngôn ngữ phản hồi</label>
                                <select 
                                  value={aivyPreferences.preferredLanguage}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, preferredLanguage: e.target.value as any})}
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                >
                                  <option value="vi">Tiếng Việt</option>
                                  <option value="en">English</option>
                                </select>
                              </div>
                              
                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Phong cách Aivy</label>
                                <select
                                  value={aivyPreferences.personality}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, personality: e.target.value as any})}
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                >
                                  <option value="friendly">Thân thiện (Friendly)</option>
                                  <option value="professional">Chuyên nghiệp (Professional)</option>
                                  <option value="casual">Tự nhiên (Casual)</option>
                                </select>
                              </div>

                              <div className="grid gap-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Sở thích (ngăn cách bằng dấu phẩy)</label>
                                <input
                                  type="text"
                                  value={aivyPreferences.interests.join(', ')}
                                  onChange={(e) => setAivyPreferences({...aivyPreferences, interests: e.target.value.split(',').map(s => s.trim()).filter(s => s)})}
                                  placeholder="Ví dụ: lập trình, tiếng Anh, thiết kế"
                                  className="w-full bg-slate-950/50 border border-white/5 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-1 focus:ring-purple-500/50 outline-none transition-all"
                                />
                              </div>
                              
                              <button 
                                onClick={handleSaveAivyPreferences}
                                className="w-full bg-purple-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:bg-purple-600 transition-colors"
                              >
                                Lưu Cài Đặt
                              </button>
                            </div>
                          )}
                          
                          <button 
                            onClick={handleDeleteAivyData}
                            className="w-full flex items-center justify-between rounded-2xl bg-red-500/10 border border-red-500/20 px-4 py-3 hover:bg-red-500/20 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <LogOut size={16} className="text-red-400" />
                              </div>
                              <span className="font-semibold text-red-400">Xóa toàn bộ dữ liệu Aivy</span>
                            </div>
                            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Danger</span>
                          </button>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'missions' && (
            <div className="animate-in fade-in duration-700">
               {!currentUser ? (
                  <div className="p-20 text-center bg-slate-900/30 rounded-[3rem] border border-slate-800">
                    <Target size={64} className="mx-auto mb-6 text-slate-700" />
                    <h3 className="text-2xl font-black uppercase italic mb-4">Protocol Locked</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mb-8 font-medium">Please establish an Identity Link to access your personal Mission Control.</p>
                    <button onClick={() => setIsAuthMenuOpen(true)} className="bg-white text-black px-10 py-4 rounded-2xl font-black uppercase text-sm tracking-widest hover:opacity-90">Sign In Now</button>
                  </div>
               ) : (
                <div className="bg-slate-900/40 border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-xl">
                  <div className="p-8 md:p-10 border-b border-white/5 bg-slate-900/50 flex items-center justify-between">
                    <h2 className="text-xl md:text-3xl font-black italic tracking-tighter flex items-center gap-4 uppercase">
                      <Terminal className="text-orange-500" /> Mission Log
                    </h2>
                  </div>
                  <div className="divide-y divide-white/5">
                    {tasks.length === 0 ? (
                      <div className="p-24 text-center text-slate-700">
                        <BookOpen size={64} className="mx-auto mb-6 opacity-20" />
                        <p className="text-sm font-bold uppercase tracking-[0.3em]">No active protocols.</p>
                      </div>
                    ) : tasks.length > 20 ? ( // Use virtualized list for more than 20 tasks
                      <Suspense fallback={
                        <div className="divide-y divide-white/5">
                          {[...Array(5)].map((_, index) => (
                            <div key={index} className="p-4 md:p-5 border-b border-slate-800/50 bg-slate-800/20">
                              <div className="flex items-center gap-3">
                                <Skeleton variant="circular" className="w-6 h-6" />
                                <div className="flex-1 space-y-2">
                                  <Skeleton variant="text" className="h-4 w-3/4 rounded" />
                                  <div className="flex gap-2">
                                    <Skeleton variant="text" className="h-3 w-16 rounded" />
                                    <Skeleton variant="text" className="h-3 w-12 rounded" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      }>
                        <VirtualTaskList 
                          tasks={tasks} 
                          onToggle={handleToggleTask} 
                          onDelete={handleDeleteTask} 
                          onUpdate={handleUpdateTask} 
                        />
                      </Suspense>
                    ) : (
                      tasks.map(task => (
                        <Suspense key={task.id} fallback={
                          <div className="p-4 md:p-5 border-b border-slate-800/50 bg-slate-800/20">
                            <div className="flex items-center gap-3">
                              <Skeleton variant="circular" className="w-6 h-6" />
                              <div className="flex-1 space-y-2">
                                <Skeleton variant="text" className="h-4 w-3/4 rounded" />
                                <div className="flex gap-2">
                                  <Skeleton variant="text" className="h-3 w-16 rounded" />
                                  <Skeleton variant="text" className="h-3 w-12 rounded" />
                                </div>
                              </div>
                            </div>
                          </div>
                        }>
                          <TaskItem task={task} onToggle={handleToggleTask} onDelete={handleDeleteTask} onUpdate={handleUpdateTask} />
                        </Suspense>
                      ))
                    )}
                  </div>
                </div>
               )}
            </div>
          )}

          {activeTab === 'ecosystem' && (
            <div className="animate-in fade-in duration-700 space-y-10">
              <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                  <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase leading-none">IVS Ecosystem</h2>
                  <p className="text-slate-500 text-sm font-bold tracking-widest mt-2">MICRO-SERVICES • SSO READY</p>
                </div>
                <div className="flex gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
                  {ECO_CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => setEcoFilter(cat)} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${ecoFilter === cat ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20' : 'text-slate-500 hover:text-slate-300'}`}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              
              {(ecoFilter === "All" || ecoFilter === "Education Center") && (
                <div className="glass-card p-8 rounded-[2.5rem] border border-blue-500/30 bg-gradient-to-br from-blue-500/[0.1] to-purple-500/[0.1]">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center animate-pulse-slow">
                      <span className="text-2xl">🏫</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-gradient uppercase tracking-tight">Ứng dụng cho Trung tâm Giáo dục</h3>
                      <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Bộ ứng dụng quản lý trung tâm giáo dục IVS</p>
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Giải pháp dễ dùng cho trung tâm giáo dục: quản lý vận hành, khảo thí và học tập trên cùng một hệ thống.
                  </p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {ecoFilter === "All" ? (
                  <>
                    {/* Show Education Center apps first */}
                    {IVS_ECOSYSTEM.filter(app => app.category === 'Education Center').map((app, i) => (
                      <a key={`edu-${i}`} href={app.url} target="_blank" rel="noopener noreferrer" className="bg-gradient-to-br from-blue-500/[0.1] to-purple-500/[0.1] border-2 border-blue-500/50 p-8 rounded-[2.5rem] hover:border-blue-500 transition-all group relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-1">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity"><ExternalLink size={16} className="text-blue-500" /></div>
                        {renderIcon(app.icon, app.thumbnail)}
                        <h4 className="text-lg font-black group-hover:text-blue-400 transition-colors uppercase tracking-tight">{app.name}</h4>
                        {app.tagline && (
                          <p className="text-[11px] text-blue-400 mt-2 font-semibold">{app.tagline}</p>
                        )}
                        <p className="text-[11px] text-slate-500 mt-3 leading-relaxed font-medium line-clamp-2">{app.desc}</p>
                        {app.features && (
                          <div className="mt-4 space-y-2">
                            {app.features.map((feature, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-400">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                                {feature}
                              </div>
                            ))}
                          </div>
                        )}
                      </a>
                    ))}
                    {/* Show other apps */}
                    {IVS_ECOSYSTEM.filter(app => app.category !== 'Education Center').map((app, i) => (
                      <a key={`other-${i}`} href={app.url} target="_blank" rel="noopener noreferrer" className="bg-slate-900/50 border border-slate-800 p-8 rounded-[2.5rem] hover:border-orange-500 transition-all group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity"><ExternalLink size={16} className="text-orange-500" /></div>
                        {renderIcon(app.icon, app.thumbnail)}
                        <h4 className="text-lg font-black group-hover:text-orange-500 transition-colors uppercase tracking-tight">{app.name}</h4>
                        {app.tagline && (
                          <p className="text-[11px] text-slate-400 mt-2 font-semibold">{app.tagline}</p>
                        )}
                        <p className="text-[11px] text-slate-500 mt-3 leading-relaxed font-medium line-clamp-2">{app.desc}</p>
                      </a>
                    ))}
                  </>
                ) : (
                  // Filtered view
                  IVS_ECOSYSTEM.filter(app => ecoFilter === "All" || app.category === ecoFilter).map((app, i) => (
                    <a key={i} href={app.url} target="_blank" rel="noopener noreferrer" className={`bg-slate-900/50 border ${app.category === 'Education Center' ? 'border-blue-500/30' : 'border-slate-800'} p-8 rounded-[2.5rem] hover:${app.category === 'Education Center' ? 'border-blue-500' : 'border-orange-500'} transition-all group relative overflow-hidden ${app.category === 'Education Center' ? 'col-span-1 sm:col-span-2 lg:col-span-1' : ''}`}>
                      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity"><ExternalLink size={16} className={app.category === 'Education Center' ? 'text-blue-500' : 'text-orange-500'} /></div>
                      {renderIcon(app.icon, app.thumbnail)}
                      <h4 className={`text-lg font-black group-hover:${app.category === 'Education Center' ? 'text-blue-400' : 'text-orange-500'} transition-colors uppercase tracking-tight`}>{app.name}</h4>
                      {app.tagline && (
                        <p className="text-[11px] text-slate-400 mt-2 font-semibold">{app.tagline}</p>
                      )}
                      <p className="text-[11px] text-slate-500 mt-3 leading-relaxed font-medium line-clamp-2">{app.desc}</p>
                      {app.features && (
                        <div className="mt-4 space-y-2">
                          {app.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-[10px] text-slate-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                              {feature}
                            </div>
                          ))}
                        </div>
                      )}
                    </a>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="animate-in fade-in duration-700 space-y-10">
               <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
                  {[
                    { label: 'Module Progress', val: `${progressPercent}%`, color: 'text-emerald-400' },
                    { label: 'System Tier', val: currentUser?.role || 'Guest', color: 'text-blue-400' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-900/50 p-8 rounded-[2rem] border border-white/5">
                      <p className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-2">{stat.label}</p>
                      <h4 className={`text-2xl md:text-3xl font-black italic ${stat.color}`}>{stat.val}</h4>
                    </div>
                  ))}
               </div>
               <div className="bg-slate-900/40 border border-white/5 p-10 rounded-[3rem] h-96 flex items-center justify-center text-slate-700 font-black uppercase tracking-[0.5em]">[ Efficiency Vectors Active ]</div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-[#020617]/95 backdrop-blur-3xl border-t border-white/5 z-50 flex items-center justify-around px-4">
        {navigation.slice(0, 5).map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as ViewTab)} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === tab.id ? 'text-orange-500' : 'text-slate-500'}`}>
            <tab.icon size={22} className={activeTab === tab.id ? 'drop-shadow-[0_0_10px_rgba(249,115,22,0.6)]' : ''} />
            <span className="text-[8px] font-black uppercase tracking-widest">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Floating Aivy Button - Always visible */}
      {!isAivyOpen && (
        <button
          onClick={() => setIsAivyOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full shadow-2xl shadow-purple-500/30 hover:scale-110 transition-all group animate-bounce"
        >
          <MessageSquare size={24} className="text-white" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </span>
        </button>
      )}

      {/* Aivy Assistant Window */}
      {isAivyOpen && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-950 border-l border-white/10 z-[60] shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-slate-900/50 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="bg-orange-500 p-2 rounded-xl"><MessageSquare size={18} className="text-black" /></div>
              <div>
                <h3 className="font-black italic uppercase tracking-tighter">Aivy Assistant</h3>
                <p className="text-[8px] font-black text-emerald-400 tracking-widest uppercase">Protocol Active</p>
              </div>
            </div>
            <button onClick={() => setIsAivyOpen(false)} className="text-slate-500 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-xs font-bold leading-relaxed ${msg.role === 'user' ? 'bg-orange-500 text-black rounded-tr-none' : 'bg-slate-900 border border-white/10 text-slate-100 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleAivyChat} className="p-6 border-t border-white/10 bg-slate-900/50">
            <div className="relative">
              <input type="text" value={aivyInput} onChange={(e) => setAivyInput(e.target.value)} placeholder="Hỏi Aivy bất cứ điều gì..." className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/50 font-bold transition-all" />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-orange-500 p-2 rounded-xl hover:bg-orange-400"><Send size={16} className="text-black" /></button>
            </div>
          </form>
        </div>
      )}
    </div>
      </ErrorBoundary>
  );
};

export default App;
