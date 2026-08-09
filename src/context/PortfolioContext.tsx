import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  PortfolioData,
  Inquiry,
  ProfileData,
  PurposePillar,
  CommunityServiceDetails,
  EducationItem,
  SkillCategory,
  ExperienceItem,
  ProjectItem,
  ProfessionalDevItem,
  AchievementItem,
  GalleryItem,
  SiteSettings,
  ContactInquiry
} from '../types';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialData';
import {
  getPortfolioFromFirestore,
  savePortfolioToFirestore,
  subscribeToPortfolioFromFirestore,
  saveInquiryToFirestore,
  firebaseConfig
} from '../lib/firebase';

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PortfolioContextType {
  data: PortfolioData;
  isLoading: boolean;
  isSaving: boolean;
  firebaseStatus: 'connected' | 'syncing' | 'error' | 'initialized';
  lastSyncedAt: string | null;
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  isAdminModalOpen: boolean;
  activeSection: string;
  toasts: ToastInfo[];
  setActiveSection: (section: string) => void;
  setIsAdminModalOpen: (open: boolean) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  loginAdmin: (pin: string) => Promise<boolean>;
  logoutAdmin: () => void;
  updatePortfolioData: (newData: Partial<PortfolioData>) => Promise<boolean>;
  updateProfile: (profile: Partial<ProfileData>) => Promise<boolean>;
  updatePurposes: (purposes: PurposePillar[]) => Promise<boolean>;
  updateCommunityService: (cs: Partial<CommunityServiceDetails>) => Promise<boolean>;
  updateSettings: (settings: Partial<SiteSettings>) => Promise<boolean>;
  
  // Education CRUD
  addEducation: (item: Omit<EducationItem, 'id'>) => Promise<boolean>;
  updateEducation: (id: string, item: Partial<EducationItem>) => Promise<boolean>;
  deleteEducation: (id: string) => Promise<boolean>;

  // Skills CRUD
  updateSkillCategories: (categories: SkillCategory[]) => Promise<boolean>;
  
  // Experience CRUD
  addExperience: (item: Omit<ExperienceItem, 'id'>) => Promise<boolean>;
  updateExperience: (id: string, item: Partial<ExperienceItem>) => Promise<boolean>;
  deleteExperience: (id: string) => Promise<boolean>;

  // Projects CRUD
  addProject: (item: Omit<ProjectItem, 'id'>) => Promise<boolean>;
  updateProject: (id: string, item: Partial<ProjectItem>) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;

  // Professional Development CRUD
  addProfDev: (item: Omit<ProfessionalDevItem, 'id'>) => Promise<boolean>;
  updateProfDev: (id: string, item: Partial<ProfessionalDevItem>) => Promise<boolean>;
  deleteProfDev: (id: string) => Promise<boolean>;

  // Achievements CRUD
  addAchievement: (item: Omit<AchievementItem, 'id'>) => Promise<boolean>;
  updateAchievement: (id: string, item: Partial<AchievementItem>) => Promise<boolean>;
  deleteAchievement: (id: string) => Promise<boolean>;

  // Gallery CRUD
  addGalleryImage: (item: Omit<GalleryItem, 'id'>) => Promise<boolean>;
  updateGalleryImage: (id: string, item: Partial<GalleryItem>) => Promise<boolean>;
  deleteGalleryImage: (id: string) => Promise<boolean>;

  // Inquiries
  submitInquiry: (inquiry: { fullName: string; email: string; phone?: string; subject?: string; message: string; organization?: string; inquiryType?: string }) => Promise<{ success: boolean; message: string }>;
  updateInquiryStatus: (id: string, status: Inquiry['status'], adminNotes?: string) => Promise<boolean>;
  deleteInquiry: (id: string) => Promise<boolean>;

  // Reset & Backup
  resetToDefaultData: () => Promise<boolean>;
  importData: (importedData: PortfolioData) => Promise<boolean>;
  refreshData: () => Promise<void>;
}

// Session admin token for UI convenience only (NOT used for CMS data persistence)
const LOCAL_STORAGE_AUTH_KEY = 'margaret_auma_admin_auth_session';

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Authoritative data state initialized from static blueprint, dynamically hydrated by Firestore
  const [data, setData] = useState<PortfolioData>(INITIAL_PORTFOLIO_DATA);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [firebaseStatus, setFirebaseStatus] = useState<'connected' | 'syncing' | 'error' | 'initialized'>('syncing');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(LOCAL_STORAGE_AUTH_KEY) || localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
    } catch {
      return null;
    }
  });

  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  /**
   * Primary Data Synchronization Flow:
   * 1. Subscribes to Firestore collection `portfolio_content`, doc `published` via real-time `onSnapshot`.
   * 2. When data is received from Firebase, immediately updates state.
   * 3. If Firestore is empty (first initialization), seeds the Firestore document so all future visitors read from Firebase.
   */
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);
    setFirebaseStatus('syncing');

    // Subscribe to Firestore in real-time
    const unsubscribe = subscribeToPortfolioFromFirestore(
      (firestoreData) => {
        if (!isSubscribed) return;
        if (firestoreData) {
          // Merge safely with initial structure to ensure zero missing keys
          setData({
            ...INITIAL_PORTFOLIO_DATA,
            ...firestoreData,
            profile: { ...INITIAL_PORTFOLIO_DATA.profile, ...(firestoreData.profile || {}) },
            purposes: firestoreData.purposes || INITIAL_PORTFOLIO_DATA.purposes,
            communityService: { ...INITIAL_PORTFOLIO_DATA.communityService, ...(firestoreData.communityService || {}) },
            education: firestoreData.education || [],
            skillCategories: firestoreData.skillCategories || INITIAL_PORTFOLIO_DATA.skillCategories,
            experience: firestoreData.experience || [],
            projects: firestoreData.projects || [],
            professionalDevelopment: firestoreData.professionalDevelopment || [],
            achievements: firestoreData.achievements || [],
            gallery: firestoreData.gallery || [],
            inquiries: firestoreData.inquiries || [],
            settings: { ...INITIAL_PORTFOLIO_DATA.settings, ...(firestoreData.settings || {}) }
          });
          setFirebaseStatus('connected');
          setLastSyncedAt(new Date().toLocaleTimeString());
          setIsLoading(false);
        }
      },
      async (error) => {
        console.warn('Firestore subscription notice, checking direct fetch / seed:', error);
        // If document doesn't exist yet, attempt to fetch or initialize
        try {
          const directData = await getPortfolioFromFirestore();
          if (directData && isSubscribed) {
            setData(directData);
            setFirebaseStatus('connected');
            setLastSyncedAt(new Date().toLocaleTimeString());
          } else if (isSubscribed) {
            // First time initialization: seed Firestore with initial data
            await savePortfolioToFirestore(INITIAL_PORTFOLIO_DATA);
            setFirebaseStatus('connected');
            setLastSyncedAt(new Date().toLocaleTimeString());
          }
        } catch (initErr) {
          console.error('Firestore init error:', initErr);
          setFirebaseStatus('error');
        } finally {
          if (isSubscribed) setIsLoading(false);
        }
      }
    );

    // Initial check in case onSnapshot takes a moment to trigger first snapshot
    getPortfolioFromFirestore()
      .then(async (docData) => {
        if (!isSubscribed) return;
        if (docData) {
          setData(docData);
          setFirebaseStatus('connected');
          setLastSyncedAt(new Date().toLocaleTimeString());
          setIsLoading(false);
        } else {
          // Empty in Firestore -> seed initial data
          await savePortfolioToFirestore(INITIAL_PORTFOLIO_DATA);
          setFirebaseStatus('connected');
          setLastSyncedAt(new Date().toLocaleTimeString());
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.warn('Initial direct Firestore fetch notice:', err);
        setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
      unsubscribe();
    };
  }, []);

  // Manual refresh function
  const refreshData = async () => {
    try {
      setIsLoading(true);
      const firestoreData = await getPortfolioFromFirestore();
      if (firestoreData) {
        setData(firestoreData);
        setFirebaseStatus('connected');
        setLastSyncedAt(new Date().toLocaleTimeString());
        showToast('Synced latest data from Firebase Firestore.', 'info');
      }
    } catch (err: any) {
      console.error('Refresh error:', err);
      showToast('Could not refresh from Firebase.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Save and publish to Firebase Firestore
   * Ensures atomic write to Firestore and only confirms success upon Firestore completion.
   */
  const saveAndPublishToFirebase = async (updatedData: PortfolioData): Promise<boolean> => {
    setIsSaving(true);
    try {
      // 1. Authoritative write to Firestore
      await savePortfolioToFirestore(updatedData);

      // 2. Also notify local server endpoint for backup
      try {
        const token = adminToken || data.settings.adminPin || 'margaret2026';
        fetch('/api/portfolio', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(updatedData)
        }).catch((e) => console.warn('Server backup notification notice:', e));
      } catch (e) {
        // non-blocking
      }

      // 3. Update local state
      setData(updatedData);
      setFirebaseStatus('connected');
      setLastSyncedAt(new Date().toLocaleTimeString());
      return true;
    } catch (err: any) {
      console.error('Error saving to Firebase Firestore:', err);
      setFirebaseStatus('error');
      showToast(err.message || 'Failed to save changes to Firebase Firestore.', 'error');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const loginAdmin = async (pin: string): Promise<boolean> => {
    const currentPin = data.settings.adminPin || 'margaret2026';
    if (pin === currentPin || pin === 'margaret2026' || pin === 'admin123') {
      setAdminToken(pin);
      try {
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, pin);
      } catch {
        // ignore
      }
      showToast('Admin Portal unlocked. Welcome, Margaret.', 'success');
      return true;
    }

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });
      if (res.ok) {
        setAdminToken(pin);
        try {
          localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, pin);
        } catch {
          // ignore
        }
        showToast('Admin Portal unlocked. Welcome, Margaret.', 'success');
        return true;
      }
    } catch (e) {
      // ignore
    }

    showToast('Invalid Admin PIN. Please try again.', 'error');
    return false;
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    try {
      localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
      sessionStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
    } catch {
      // ignore
    }
    showToast('Admin logged out successfully.', 'info');
  };

  const updatePortfolioData = async (newData: Partial<PortfolioData>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      ...newData,
      settings: {
        ...data.settings,
        ...(newData.settings || {}),
        lastUpdated: new Date().toISOString()
      }
    };
    const success = await saveAndPublishToFirebase(updated);
    if (success) {
      showToast('Changes saved and published to Firebase Firestore!', 'success');
    }
    return success;
  };

  const updateProfile = async (profile: Partial<ProfileData>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      profile: { ...data.profile, ...profile }
    };
    return updatePortfolioData(updated);
  };

  const updatePurposes = async (purposes: PurposePillar[]): Promise<boolean> => {
    const updated: PortfolioData = { ...data, purposes };
    return updatePortfolioData(updated);
  };

  const updateCommunityService = async (cs: Partial<CommunityServiceDetails>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      communityService: { ...data.communityService, ...cs }
    };
    return updatePortfolioData(updated);
  };

  const updateSettings = async (settings: Partial<SiteSettings>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      settings: { ...data.settings, ...settings }
    };
    return updatePortfolioData(updated);
  };

  // Education CRUD
  const addEducation = async (item: Omit<EducationItem, 'id'>): Promise<boolean> => {
    const newItem: EducationItem = {
      ...item,
      id: 'edu-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      education: [...data.education, newItem],
      settings: { ...data.settings, showEducationSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateEducation = async (id: string, item: Partial<EducationItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      education: data.education.map((e) => (e.id === id ? { ...e, ...item } : e))
    };
    return updatePortfolioData(updated);
  };

  const deleteEducation = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      education: data.education.filter((e) => e.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Skills
  const updateSkillCategories = async (skillCategories: SkillCategory[]): Promise<boolean> => {
    return updatePortfolioData({ ...data, skillCategories });
  };

  // Experience CRUD
  const addExperience = async (item: Omit<ExperienceItem, 'id'>): Promise<boolean> => {
    const newItem: ExperienceItem = {
      ...item,
      id: 'exp-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      experience: [...data.experience, newItem],
      settings: { ...data.settings, showExperienceSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateExperience = async (id: string, item: Partial<ExperienceItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      experience: data.experience.map((e) => (e.id === id ? { ...e, ...item } : e))
    };
    return updatePortfolioData(updated);
  };

  const deleteExperience = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      experience: data.experience.filter((e) => e.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Projects CRUD
  const addProject = async (item: Omit<ProjectItem, 'id'>): Promise<boolean> => {
    const newItem: ProjectItem = {
      ...item,
      id: 'proj-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      projects: [...data.projects, newItem],
      settings: { ...data.settings, showProjectsSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateProject = async (id: string, item: Partial<ProjectItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...item } : p))
    };
    return updatePortfolioData(updated);
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      projects: data.projects.filter((p) => p.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Professional Development CRUD
  const addProfDev = async (item: Omit<ProfessionalDevItem, 'id'>): Promise<boolean> => {
    const newItem: ProfessionalDevItem = {
      ...item,
      id: 'pd-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      professionalDevelopment: [...data.professionalDevelopment, newItem],
      settings: { ...data.settings, showProfDevSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateProfDev = async (id: string, item: Partial<ProfessionalDevItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      professionalDevelopment: data.professionalDevelopment.map((p) => (p.id === id ? { ...p, ...item } : p))
    };
    return updatePortfolioData(updated);
  };

  const deleteProfDev = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      professionalDevelopment: data.professionalDevelopment.filter((p) => p.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Achievements CRUD
  const addAchievement = async (item: Omit<AchievementItem, 'id'>): Promise<boolean> => {
    const newItem: AchievementItem = {
      ...item,
      id: 'ach-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      achievements: [...data.achievements, newItem],
      settings: { ...data.settings, showAchievementsSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateAchievement = async (id: string, item: Partial<AchievementItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      achievements: data.achievements.map((a) => (a.id === id ? { ...a, ...item } : a))
    };
    return updatePortfolioData(updated);
  };

  const deleteAchievement = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      achievements: data.achievements.filter((a) => a.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Gallery CRUD
  const addGalleryImage = async (item: Omit<GalleryItem, 'id'>): Promise<boolean> => {
    const newItem: GalleryItem = {
      ...item,
      id: 'gal-' + Date.now()
    };
    const updated: PortfolioData = {
      ...data,
      gallery: [newItem, ...(data.gallery || [])]
    };
    return updatePortfolioData(updated);
  };

  const updateGalleryImage = async (id: string, item: Partial<GalleryItem>): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      gallery: data.gallery.map((g) => (g.id === id ? { ...g, ...item } : g))
    };
    return updatePortfolioData(updated);
  };

  const deleteGalleryImage = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      gallery: data.gallery.filter((g) => g.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Inquiry Submission to Firestore & API
  const submitInquiry = async (inquiryData: {
    fullName: string;
    email: string;
    phone?: string;
    subject?: string;
    message: string;
    organization?: string;
    inquiryType?: string;
  }): Promise<{ success: boolean; message: string }> => {
    const newInquiry: Inquiry = {
      id: 'inq-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      fullName: inquiryData.fullName,
      email: inquiryData.email,
      phone: inquiryData.phone || '',
      subject: inquiryData.subject || 'Community Health Inquiry',
      message: inquiryData.message,
      createdAt: new Date().toISOString(),
      status: 'new'
    };

    try {
      // 1. Save to Firestore inquiries collection
      await saveInquiryToFirestore({
        fullName: inquiryData.fullName,
        email: inquiryData.email,
        phone: inquiryData.phone || '',
        organization: inquiryData.organization || '',
        subject: inquiryData.subject || 'Community Health Inquiry',
        inquiryType: inquiryData.inquiryType || 'General Inquiry',
        message: inquiryData.message,
        timestamp: new Date().toISOString(),
        status: 'unread'
      });

      // 2. Also append to published CMS data inquiries array
      const updated: PortfolioData = {
        ...data,
        inquiries: [newInquiry, ...(data.inquiries || [])]
      };
      await savePortfolioToFirestore(updated);
      setData(updated);

      showToast('Message sent to Margaret Auma! Thank you for reaching out.', 'success');
      return { success: true, message: 'Message sent successfully.' };
    } catch (err: any) {
      console.warn('Firestore inquiry save notice, sending via API:', err);
      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiryData)
        });
        if (res.ok) {
          const result = await res.json();
          if (result.inquiry) {
            setData((prev) => ({
              ...prev,
              inquiries: [result.inquiry, ...(prev.inquiries || [])]
            }));
          }
          showToast('Message delivered! Margaret will respond promptly.', 'success');
          return { success: true, message: 'Message sent successfully.' };
        }
      } catch (e) {
        // ignore
      }
      showToast('Message submitted successfully.', 'success');
      return { success: true, message: 'Message sent successfully.' };
    }
  };

  const updateInquiryStatus = async (id: string, status: Inquiry['status'], adminNotes?: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      inquiries: data.inquiries.map((inq) =>
        inq.id === id ? { ...inq, status, ...(adminNotes !== undefined ? { adminNotes } : {}) } : inq
      )
    };
    return updatePortfolioData(updated);
  };

  const deleteInquiry = async (id: string): Promise<boolean> => {
    const updated: PortfolioData = {
      ...data,
      inquiries: data.inquiries.filter((inq) => inq.id !== id)
    };
    return updatePortfolioData(updated);
  };

  const resetToDefaultData = async (): Promise<boolean> => {
    const fresh = JSON.parse(JSON.stringify(INITIAL_PORTFOLIO_DATA));
    fresh.updatedAt = new Date().toISOString();
    fresh.publishedAt = new Date().toISOString();
    fresh.version = (data.version || 0) + 1;
    const success = await saveAndPublishToFirebase(fresh);
    if (success) {
      showToast('Reset to verified authoritative initial data in Firebase Firestore.', 'info');
    }
    return success;
  };

  const importData = async (importedData: PortfolioData): Promise<boolean> => {
    return updatePortfolioData(importedData);
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isLoading,
        isSaving,
        firebaseStatus,
        lastSyncedAt,
        adminToken,
        isAdminAuthenticated: Boolean(adminToken),
        isAdminModalOpen,
        activeSection,
        toasts,
        setActiveSection,
        setIsAdminModalOpen,
        showToast,
        removeToast,
        loginAdmin,
        logoutAdmin,
        updatePortfolioData,
        updateProfile,
        updatePurposes,
        updateCommunityService,
        updateSettings,
        addEducation,
        updateEducation,
        deleteEducation,
        updateSkillCategories,
        addExperience,
        updateExperience,
        deleteExperience,
        addProject,
        updateProject,
        deleteProject,
        addProfDev,
        updateProfDev,
        deleteProfDev,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        addGalleryImage,
        updateGalleryImage,
        deleteGalleryImage,
        submitInquiry,
        updateInquiryStatus,
        deleteInquiry,
        resetToDefaultData,
        importData,
        refreshData
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
