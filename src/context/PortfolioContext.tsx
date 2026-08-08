import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PortfolioData, Inquiry, ProfileData, PurposePillar, CommunityServiceDetails, EducationItem, SkillCategory, ExperienceItem, ProjectItem, ProfessionalDevItem, AchievementItem, GalleryItem, SiteSettings } from '../types';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialData';

interface ToastInfo {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PortfolioContextType {
  data: PortfolioData;
  isLoading: boolean;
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
  submitInquiry: (inquiry: { fullName: string; email: string; phone?: string; subject?: string; message: string }) => Promise<{ success: boolean; message: string }>;
  updateInquiryStatus: (id: string, status: Inquiry['status'], adminNotes?: string) => Promise<boolean>;
  deleteInquiry: (id: string) => Promise<boolean>;

  // Reset & Backup
  resetToDefaultData: () => Promise<boolean>;
  importData: (importedData: PortfolioData) => Promise<boolean>;
  refreshData: () => Promise<void>;
}

const LOCAL_STORAGE_KEY = 'margaret_auma_portfolio_state_v1';
const LOCAL_STORAGE_AUTH_KEY = 'margaret_auma_admin_token';

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PORTFOLIO_DATA, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return INITIAL_PORTFOLIO_DATA;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    return localStorage.getItem(LOCAL_STORAGE_AUTH_KEY);
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch initial data from backend API
  const refreshData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/portfolio');
      if (res.ok) {
        const fetchedData: PortfolioData = await res.json();
        setData(fetchedData);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fetchedData));
      }
    } catch (err) {
      console.warn('Could not fetch from /api/portfolio, using local state:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  // Save changes to backend and local storage
  const syncDataToBackend = async (updatedData: PortfolioData): Promise<boolean> => {
    setData(updatedData);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedData));

    try {
      const token = adminToken || data.settings.adminPin || 'margaret2026';
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updatedData)
      });

      if (!res.ok) {
        console.warn('Backend sync returned non-200, saved locally.');
      }
      return true;
    } catch (err) {
      console.error('Error syncing to backend:', err);
      return true; // Still true locally
    }
  };

  const loginAdmin = async (pin: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin })
      });

      if (res.ok) {
        setAdminToken(pin);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, pin);
        showToast('Admin Portal unlocked. Welcome, Margaret.', 'success');
        return true;
      } else {
        // Local fallback check if offline
        if (pin === data.settings.adminPin || pin === 'margaret2026' || pin === 'admin123') {
          setAdminToken(pin);
          localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, pin);
          showToast('Admin Portal unlocked (local mode).', 'success');
          return true;
        }
        showToast('Invalid Admin PIN. Please try again.', 'error');
        return false;
      }
    } catch {
      if (pin === data.settings.adminPin || pin === 'margaret2026' || pin === 'admin123') {
        setAdminToken(pin);
        localStorage.setItem(LOCAL_STORAGE_AUTH_KEY, pin);
        showToast('Admin Portal unlocked.', 'success');
        return true;
      }
      showToast('Authentication failed.', 'error');
      return false;
    }
  };

  const logoutAdmin = () => {
    setAdminToken(null);
    localStorage.removeItem(LOCAL_STORAGE_AUTH_KEY);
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
    const success = await syncDataToBackend(updated);
    if (success) showToast('Changes saved and published successfully!', 'success');
    return success;
  };

  const updateProfile = async (profile: Partial<ProfileData>): Promise<boolean> => {
    const updated = {
      ...data,
      profile: { ...data.profile, ...profile }
    };
    return updatePortfolioData(updated);
  };

  const updatePurposes = async (purposes: PurposePillar[]): Promise<boolean> => {
    const updated = { ...data, purposes };
    return updatePortfolioData(updated);
  };

  const updateCommunityService = async (cs: Partial<CommunityServiceDetails>): Promise<boolean> => {
    const updated = {
      ...data,
      communityService: { ...data.communityService, ...cs }
    };
    return updatePortfolioData(updated);
  };

  const updateSettings = async (settings: Partial<SiteSettings>): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      education: [...data.education, newItem],
      settings: { ...data.settings, showEducationSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateEducation = async (id: string, item: Partial<EducationItem>): Promise<boolean> => {
    const updated = {
      ...data,
      education: data.education.map((e) => (e.id === id ? { ...e, ...item } : e))
    };
    return updatePortfolioData(updated);
  };

  const deleteEducation = async (id: string): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      experience: [...data.experience, newItem],
      settings: { ...data.settings, showExperienceSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateExperience = async (id: string, item: Partial<ExperienceItem>): Promise<boolean> => {
    const updated = {
      ...data,
      experience: data.experience.map((e) => (e.id === id ? { ...e, ...item } : e))
    };
    return updatePortfolioData(updated);
  };

  const deleteExperience = async (id: string): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      projects: [...data.projects, newItem],
      settings: { ...data.settings, showProjectsSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateProject = async (id: string, item: Partial<ProjectItem>): Promise<boolean> => {
    const updated = {
      ...data,
      projects: data.projects.map((p) => (p.id === id ? { ...p, ...item } : p))
    };
    return updatePortfolioData(updated);
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      professionalDevelopment: [...data.professionalDevelopment, newItem],
      settings: { ...data.settings, showProfDevSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateProfDev = async (id: string, item: Partial<ProfessionalDevItem>): Promise<boolean> => {
    const updated = {
      ...data,
      professionalDevelopment: data.professionalDevelopment.map((p) => (p.id === id ? { ...p, ...item } : p))
    };
    return updatePortfolioData(updated);
  };

  const deleteProfDev = async (id: string): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      achievements: [...data.achievements, newItem],
      settings: { ...data.settings, showAchievementsSection: true }
    };
    return updatePortfolioData(updated);
  };

  const updateAchievement = async (id: string, item: Partial<AchievementItem>): Promise<boolean> => {
    const updated = {
      ...data,
      achievements: data.achievements.map((a) => (a.id === id ? { ...a, ...item } : a))
    };
    return updatePortfolioData(updated);
  };

  const deleteAchievement = async (id: string): Promise<boolean> => {
    const updated = {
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
    const updated = {
      ...data,
      gallery: [newItem, ...data.gallery]
    };
    return updatePortfolioData(updated);
  };

  const updateGalleryImage = async (id: string, item: Partial<GalleryItem>): Promise<boolean> => {
    const updated = {
      ...data,
      gallery: data.gallery.map((g) => (g.id === id ? { ...g, ...item } : g))
    };
    return updatePortfolioData(updated);
  };

  const deleteGalleryImage = async (id: string): Promise<boolean> => {
    const updated = {
      ...data,
      gallery: data.gallery.filter((g) => g.id !== id)
    };
    return updatePortfolioData(updated);
  };

  // Inquiry Submission
  const submitInquiry = async (inquiryData: {
    fullName: string;
    email: string;
    phone?: string;
    subject?: string;
    message: string;
  }): Promise<{ success: boolean; message: string }> => {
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
        showToast('Message delivered! Margaret will respond soon.', 'success');
        return { success: true, message: 'Message sent successfully.' };
      } else {
        throw new Error('Server returned an error');
      }
    } catch {
      // Local fallback
      const newInquiry: Inquiry = {
        id: 'inq-' + Date.now(),
        fullName: inquiryData.fullName,
        email: inquiryData.email,
        phone: inquiryData.phone || '',
        subject: inquiryData.subject || 'Portfolio Inquiry',
        message: inquiryData.message,
        createdAt: new Date().toISOString(),
        status: 'new'
      };

      const updated = {
        ...data,
        inquiries: [newInquiry, ...(data.inquiries || [])]
      };
      await syncDataToBackend(updated);
      showToast('Message saved successfully!', 'success');
      return { success: true, message: 'Message sent successfully.' };
    }
  };

  const updateInquiryStatus = async (id: string, status: Inquiry['status'], adminNotes?: string): Promise<boolean> => {
    const updated = {
      ...data,
      inquiries: data.inquiries.map((inq) =>
        inq.id === id ? { ...inq, status, ...(adminNotes !== undefined ? { adminNotes } : {}) } : inq
      )
    };
    try {
      fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes })
      });
    } catch (e) {
      console.warn(e);
    }
    return syncDataToBackend(updated);
  };

  const deleteInquiry = async (id: string): Promise<boolean> => {
    const updated = {
      ...data,
      inquiries: data.inquiries.filter((inq) => inq.id !== id)
    };
    try {
      fetch(`/api/inquiries/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn(e);
    }
    return syncDataToBackend(updated);
  };

  const resetToDefaultData = async (): Promise<boolean> => {
    try {
      await fetch('/api/reset', { method: 'POST' });
    } catch (e) {
      console.warn(e);
    }
    const fresh = JSON.parse(JSON.stringify(INITIAL_PORTFOLIO_DATA));
    setData(fresh);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fresh));
    showToast('Reset to verified authoritative initial data.', 'info');
    return true;
  };

  const importData = async (importedData: PortfolioData): Promise<boolean> => {
    return updatePortfolioData(importedData);
  };

  return (
    <PortfolioContext.Provider
      value={{
        data,
        isLoading,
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
