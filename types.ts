
export enum UserRole {
  ADMIN = 'admin',
  EDUCATOR = 'educator',
  LEARNER = 'learner'
}

export enum TaskCategory {
  ACADEMY = 'Academy',
  CELESTECH = 'Celestech',
  CONSULTING = 'Consulting',
  PROGRAMMING = 'Programming',
  DESIGN = 'Design',
  AI = 'AI & Data',
  TOOLS = 'Tools & Utilities'
}

export type ViewTab = 'dashboard' | 'explore' | 'about' | 'missions' | 'analytics' | 'ecosystem' | 'admin' | 'studio' | 'settings';

export interface IVSUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  isApproved: boolean;
  phoneNumber?: string;
  bio?: string;
  preferences: {
    theme: 'dark' | 'light';
    notifications: boolean;
  };
  enrolledCourses: number[];
  linkedProviders: string[];
}

export interface Course {
  id: number;
  title: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  rating: number;
  students: number;
  price: string;
  icon: string;
  description?: string;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: string;
  level?: string;
  duration?: string;
}

export interface AivyMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface EcoApp {
  name: string;
  url: string;
  icon: string;
  thumbnail?: string;
  desc: string;
  tagline?: string;
  category: string;
  features?: string[];
}
