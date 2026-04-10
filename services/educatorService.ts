import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  serverTimestamp,
  addDoc,
  deleteDoc,
  orderBy
} from 'firebase/firestore';
import { auth, db } from './firebase';

export interface EducatorApplication {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  organization?: string;
  bio?: string;
  expertise: string[];
  website?: string;
  socialLinks?: {
    linkedin?: string;
    facebook?: string;
    youtube?: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: any;
  reviewedAt?: any;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface Course {
  id: string;
  educatorId: string;
  educatorName: string;
  educatorPhoto?: string;
  title: string;
  description: string;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  price: number;
  currency: string;
  duration: number; // in hours
  language: string;
  thumbnail?: string;
  videoPreview?: string;
  curriculum: {
    title: string;
    lessons: {
      title: string;
      description: string;
      duration: number;
      videoUrl?: string;
      materials?: string[];
    }[];
  }[];
  learningObjectives: string[];
  targetAudience: string[];
  prerequisites: string[];
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
  submittedAt: any;
  publishedAt?: any;
  approvedAt?: any;
  approvedBy?: string;
  rejectionReason?: string;
  enrollmentCount: number;
  rating: number;
  reviewCount: number;
  tags: string[];
}

// Submit Educator Application
export const submitEducatorApplication = async (application: Omit<EducatorApplication, 'uid' | 'status' | 'submittedAt'>) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const applicationRef = doc(db, 'educatorApplications', auth.currentUser.uid);
  
  const applicationData: EducatorApplication = {
    uid: auth.currentUser.uid,
    status: 'pending',
    submittedAt: serverTimestamp(),
    ...application
  };
  
  await setDoc(applicationRef, applicationData);
  return applicationData;
};

// Get Educator Application Status
export const getEducatorApplication = async (): Promise<EducatorApplication | null> => {
  if (!auth.currentUser) return null;
  
  const applicationRef = doc(db, 'educatorApplications', auth.currentUser.uid);
  const applicationDoc = await getDoc(applicationRef);
  
  if (applicationDoc.exists()) {
    return applicationDoc.data() as EducatorApplication;
  }
  
  return null;
};

// Get All Pending Applications (Admin)
export const getPendingApplications = async (): Promise<EducatorApplication[]> => {
  const applicationsRef = collection(db, 'educatorApplications');
  const q = query(applicationsRef, where('status', '==', 'pending'), orderBy('submittedAt', 'desc'));
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data() as EducatorApplication);
};

// Approve Application
export const approveEducatorApplication = async (uid: string, adminId: string) => {
  const applicationRef = doc(db, 'educatorApplications', uid);
  const userRef = doc(db, 'users', uid);
  
  await updateDoc(applicationRef, {
    status: 'approved',
    reviewedAt: serverTimestamp(),
    reviewedBy: adminId
  });
  
  await updateDoc(userRef, {
    role: 'educator',
    educatorApprovedAt: serverTimestamp()
  });
};

// Reject Application
export const rejectEducatorApplication = async (uid: string, adminId: string, reason: string) => {
  const applicationRef = doc(db, 'educatorApplications', uid);
  
  await updateDoc(applicationRef, {
    status: 'rejected',
    reviewedAt: serverTimestamp(),
    reviewedBy: adminId,
    rejectionReason: reason
  });
};

// Create Course
export const createCourse = async (course: Omit<Course, 'id' | 'educatorId' | 'educatorName' | 'educatorPhoto' | 'status' | 'submittedAt' | 'enrollmentCount' | 'rating' | 'reviewCount'>) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const coursesRef = collection(db, 'courses');
  
  const courseData = {
    educatorId: auth.currentUser.uid,
    educatorName: auth.currentUser.displayName || 'Educator',
    educatorPhoto: auth.currentUser.photoURL || undefined,
    status: 'draft',
    submittedAt: serverTimestamp(),
    enrollmentCount: 0,
    rating: 0,
    reviewCount: 0,
    ...course
  };
  
  const docRef = await addDoc(coursesRef, courseData);
  return { ...courseData, id: docRef.id } as Course;
};

// Update Course
export const updateCourse = async (courseId: string, updates: Partial<Course>) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const courseRef = doc(db, 'courses', courseId);
  await updateDoc(courseRef, updates);
};

// Submit Course for Review
export const submitCourseForReview = async (courseId: string) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const courseRef = doc(db, 'courses', courseId);
  
  await updateDoc(courseRef, {
    status: 'pending',
    submittedAt: serverTimestamp()
  });
};

// Get Educator's Courses
export const getEducatorCourses = async (): Promise<Course[]> => {
  if (!auth.currentUser) return [];
  
  const coursesRef = collection(db, 'courses');
  const q = query(coursesRef, where('educatorId', '==', auth.currentUser.uid), orderBy('submittedAt', 'desc'));
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data() as Course, id: doc.id }));
};

// Get All Pending Courses (Admin)
export const getPendingCourses = async (): Promise<Course[]> => {
  const coursesRef = collection(db, 'courses');
  const q = query(coursesRef, where('status', '==', 'pending'), orderBy('submittedAt', 'desc'));
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ ...doc.data() as Course, id: doc.id }));
};

// Approve Course
export const approveCourse = async (courseId: string, adminId: string) => {
  const courseRef = doc(db, 'courses', courseId);
  
  await updateDoc(courseRef, {
    status: 'published',
    approvedAt: serverTimestamp(),
    approvedBy: adminId,
    publishedAt: serverTimestamp()
  });
};

// Reject Course
export const rejectCourse = async (courseId: string, adminId: string, reason: string) => {
  const courseRef = doc(db, 'courses', courseId);
  
  await updateDoc(courseRef, {
    status: 'rejected',
    approvedBy: adminId,
    rejectionReason: reason
  });
};

// Delete Course
export const deleteCourse = async (courseId: string) => {
  if (!auth.currentUser) throw new Error('User not authenticated');
  
  const courseRef = doc(db, 'courses', courseId);
  await deleteDoc(courseRef);
};

// Get Published Courses
export const getPublishedCourses = async (): Promise<Course[]> => {
  const coursesRef = collection(db, 'courses');
  const q = query(coursesRef, where('status', '==', 'published'), orderBy('publishedAt', 'desc'));
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
    const data = doc.data();
    return { ...data, id: doc.id } as Course;
  });
};

// Get Course by ID
export const getCourseById = async (courseId: string): Promise<Course | null> => {
  const courseRef = doc(db, 'courses', courseId);
  const courseDoc = await getDoc(courseRef);
  
  if (courseDoc.exists()) {
    return { ...courseDoc.data() as Course, id: courseDoc.id };
  }
  
  return null;
};
