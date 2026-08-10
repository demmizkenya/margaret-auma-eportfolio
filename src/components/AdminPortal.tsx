import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ImageUploadControl } from './ImageUploadControl';
import {
  Lock,
  Unlock,
  X,
  Save,
  Trash2,
  Plus,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Download,
  Upload,
  RefreshCw,
  LayoutDashboard,
  User,
  Heart,
  GraduationCap,
  Briefcase,
  FolderHeart,
  Award,
  Settings,
  MessageSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AdminPortal: React.FC = () => {
  const {
    data,
    isLoading,
    isSaving: contextIsSaving,
    firebaseStatus,
    lastSyncedAt,
    isAdminModalOpen,
    setIsAdminModalOpen,
    isAdminAuthenticated,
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
    updateInquiryStatus,
    deleteInquiry,
    resetToDefaultData,
    refreshData,
    showToast
  } = usePortfolio();

  const [enteredEmail, setEnteredEmail] = useState('');
  const [enteredPassword, setEnteredPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [localSaving, setLocalSaving] = useState(false);

  const isSaving = contextIsSaving || localSaving;

  // Local editing states initialized from data
  const [editProfile, setEditProfile] = useState(data.profile);
  const [editCS, setEditCS] = useState(data.communityService);
  const [editSettings, setEditSettings] = useState(data.settings);
  const [editPurposes, setEditPurposes] = useState(data.purposes);

  // Automatically sync local edit buffers when Firebase updates
  React.useEffect(() => {
    setEditProfile(data.profile);
    setEditCS(data.communityService);
    setEditSettings(data.settings);
    setEditPurposes(data.purposes);
  }, [data]);

  // New item modal states
  const [newEdu, setNewEdu] = useState({
    institution: '',
    programme: '',
    qualification: '',
    field: '',
    startYear: '2024',
    completionYear: '2026',
    description: '',
    isPublished: true
  });

  const [newExp, setNewExp] = useState({
    organization: '',
    position: '',
    location: 'Vihiga County, Kenya',
    startDate: '2025',
    endDate: 'Present',
    current: true,
    responsibilities: ['Community health education', 'Supportive patient guidance'],
    achievements: [],
    description: '',
    isPublished: true
  });

  const [newProj, setNewProj] = useState({
    title: '',
    category: 'Health Education',
    date: '2026',
    location: 'Ebubayi, Vihiga County',
    role: 'Community Health Practitioner',
    description: '',
    objectives: ['Promote household hygiene awareness'],
    outcomes: ['Families adopted proper handwashing and safe water practices'],
    imageUrls: [],
    isPublished: true
  });

  const [newGallery, setNewGallery] = useState({
    title: '',
    caption: '',
    category: 'Health Education' as const,
    imageUrl: '',
    date: '2026-06',
    isPublished: true,
    featured: true
  });

  const [inquiryFilter, setInquiryFilter] = useState<'all' | 'new' | 'read' | 'contacted' | 'resolved'>('all');

  if (!isAdminModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!enteredEmail.trim() || !enteredPassword) {
      setLoginError('Please enter both administrator email and password.');
      return;
    }
    setIsLoggingIn(true);
    const success = await loginAdmin(enteredEmail, enteredPassword);
    setIsLoggingIn(false);
    if (success) {
      setEnteredEmail('');
      setEnteredPassword('');
      setLoginError(null);
    } else {
      setLoginError('Invalid administrator email or password. Access denied.');
    }
  };

  const handleSaveProfile = async () => {
    setLocalSaving(true);
    await updateProfile(editProfile);
    setLocalSaving(false);
  };

  const handleSaveCommunityService = async () => {
    setLocalSaving(true);
    await updateCommunityService(editCS);
    setLocalSaving(false);
  };

  const handleSavePurposes = async () => {
    setLocalSaving(true);
    await updatePurposes(editPurposes);
    setLocalSaving(false);
  };

  const handleSaveSettings = async () => {
    setLocalSaving(true);
    await updateSettings(editSettings);
    setLocalSaving(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewGallery((prev) => ({ ...prev, imageUrl: reader.result as string }));
          showToast('Image file loaded into gallery staging.', 'info');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const exportBackup = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `margaret_auma_portfolio_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Portfolio database backup exported successfully.', 'success');
  };

  const importBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          await updatePortfolioData(parsed);
          showToast('Portfolio restored from backup file successfully!', 'success');
        } catch {
          showToast('Invalid backup JSON format.', 'error');
        }
      };
      reader.readAsText(file);
    }
  };

  const filteredInquiries =
    inquiryFilter === 'all'
      ? data.inquiries || []
      : (data.inquiries || []).filter((inq) => inq.status === inquiryFilter);

  const newInquiriesCount = (data.inquiries || []).filter((i) => i.status === 'new').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#2D1522]/80 backdrop-blur-md overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white rounded-3xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl border border-[#F0C9D9] overflow-hidden text-[#2D1522]"
      >
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-[#2D1522] text-white flex flex-wrap items-center justify-between gap-3 border-b border-[#6D143D] shrink-0">
          <div className="flex items-center gap-3 text-left">
            <div className="w-8 h-8 rounded-lg bg-[#861B4D] border border-[#F0C9D9]/30 flex items-center justify-center text-white font-bold">
              <Lock className="w-4 h-4 text-[#C9A24A]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif font-bold text-sm sm:text-base leading-tight">
                  Margaret Auma — Administrator CMS
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#861B4D] text-[#FCF9F6] border border-[#F0C9D9]/30">
                  v{data.version || 1}
                </span>
              </div>
              <p className="text-xs text-[#F8E5EC]/80">
                Authoritative Firebase Firestore & Cloud Storage Database
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live Firebase Sync Status Badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-xs text-[#F8E5EC]">
              <span className={`w-2 h-2 rounded-full ${
                firebaseStatus === 'connected' ? 'bg-emerald-400 animate-pulse' :
                firebaseStatus === 'syncing' ? 'bg-amber-400 animate-spin' : 'bg-rose-400'
              }`} />
              <span className="font-medium text-[11px]">
                {firebaseStatus === 'connected' ? 'Firebase Firestore Live' :
                 firebaseStatus === 'syncing' ? 'Syncing...' : 'Firebase Offline'}
              </span>
              {lastSyncedAt && (
                <span className="text-[10px] text-[#F8E5EC]/60 hidden md:inline">({lastSyncedAt})</span>
              )}
            </div>

            <button
              onClick={() => refreshData()}
              title="Sync from Firebase Firestore"
              className="p-1.5 rounded-lg text-[#F8E5EC]/80 hover:text-white hover:bg-white/10 transition"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {isAdminAuthenticated && (
              <button
                onClick={logoutAdmin}
                className="px-3 py-1 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/20 text-[#F8E5EC] transition"
              >
                Logout
              </button>
            )}
            <button
              onClick={() => setIsAdminModalOpen(false)}
              className="p-1.5 rounded-lg text-[#F8E5EC]/80 hover:text-white hover:bg-white/10 transition"
              aria-label="Close CMS"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {!isAdminAuthenticated ? (
          /* Authentication Screen */
          <div className="p-8 sm:p-12 max-w-md mx-auto my-auto text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-[#F8E5EC] text-[#861B4D] flex items-center justify-center mx-auto shadow-2xs border border-[#F0C9D9]">
              <Lock className="w-8 h-8 text-[#861B4D]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-serif font-bold text-[#2D1522]">
                Administrator CMS Portal
              </h3>
              <p className="text-xs sm:text-sm text-[#4A2E3D]">
                Enter authorized administrator credentials to manage portfolio content, media, and community inquiries.
              </p>
            </div>

            {loginError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  placeholder="Enter administrator email"
                  value={enteredEmail}
                  onChange={(e) => {
                    setEnteredEmail(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 text-sm outline-none transition bg-white"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1522] uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={enteredPassword}
                    onChange={(e) => {
                      setEnteredPassword(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    autoComplete="current-password"
                    required
                    className="w-full px-4 py-3 pr-11 rounded-xl border border-[#F0C9D9] focus:border-[#861B4D] focus:ring-2 focus:ring-[#861B4D]/20 text-sm outline-none transition bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E6070] hover:text-[#2D1522] p-1 transition"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3.5 rounded-xl font-bold text-sm text-[#FCF9F6] bg-[#861B4D] hover:bg-[#6D143D] transition shadow-sm active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isLoggingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#C9A24A]" />
                    <span>Log In to Administrator CMS</span>
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 text-[11px] text-[#7E6070]">
              <p>Protected administrative gateway. Unauthorized access is strictly restricted.</p>
            </div>
          </div>
        ) : (
          /* Logged In Full CMS Interface */
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden text-left">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 bg-[#FCF9F6] border-r border-[#F0C9D9] p-4 shrink-0 overflow-y-auto space-y-1">
              <div className="text-[11px] font-bold text-[#7E6070] uppercase tracking-wider px-3 py-1">
                CMS Modules
              </div>

              {[
                { id: 'overview', label: 'Overview & Stats', icon: <LayoutDashboard className="w-4 h-4" /> },
                { id: 'inquiries', label: `Inquiries (${newInquiriesCount} new)`, icon: <MessageSquare className="w-4 h-4" />, badge: newInquiriesCount > 0 },
                { id: 'profile', label: 'Identity & Profile', icon: <User className="w-4 h-4" /> },
                { id: 'purposes', label: '5 Purpose Pillars', icon: <Heart className="w-4 h-4" /> },
                { id: 'community', label: 'Community Service', icon: <Sparkles className="w-4 h-4" /> },
                { id: 'education', label: 'Education Manager', icon: <GraduationCap className="w-4 h-4" /> },
                { id: 'skills', label: 'Skills & Competencies', icon: <Award className="w-4 h-4" /> },
                { id: 'experience', label: 'Experience Manager', icon: <Briefcase className="w-4 h-4" /> },
                { id: 'projects', label: 'Community Projects', icon: <FolderHeart className="w-4 h-4" /> },
                { id: 'gallery', label: 'Gallery Media', icon: <ImageIcon className="w-4 h-4" /> },
                { id: 'settings', label: 'Site Settings & Backup', icon: <Settings className="w-4 h-4" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    activeTab === tab.id
                      ? 'bg-[#861B4D] text-[#FCF9F6] shadow-xs'
                      : 'text-[#2D1522] hover:bg-[#F8E5EC]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span className="w-2 h-2 rounded-full bg-[#C9A24A] animate-pulse" />
                  )}
                </button>
              ))}

              <div className="pt-6 border-t border-[#F0C9D9] px-2 space-y-2">
                <button
                  onClick={exportBackup}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white border border-[#F0C9D9] hover:bg-[#F8E5EC] text-xs font-medium text-[#2D1522]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Backup JSON</span>
                </button>
              </div>
            </div>

            {/* Main Tab Content View */}
            <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">CMS Overview & Activity</h3>
                      <p className="text-xs text-[#4A2E3D]">Live summary of portfolio content, inquiries, and database status.</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold">
                      Connected & Synchronized
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-5 space-y-1">
                      <p className="text-xs font-bold text-[#7E6070] uppercase">Received Inquiries</p>
                      <p className="text-3xl font-extrabold text-[#861B4D]">
                        {data.inquiries?.length || 0}
                      </p>
                      <p className="text-[11px] text-[#861B4D] font-medium">{newInquiriesCount} new messages</p>
                    </div>

                    <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-5 space-y-1">
                      <p className="text-xs font-bold text-[#7E6070] uppercase">Verified 5 Pillars</p>
                      <p className="text-3xl font-serif font-bold text-[#2D1522]">5 / 5</p>
                      <p className="text-[11px] text-[#4A2E3D]">Authoritative core</p>
                    </div>

                    <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-5 space-y-1">
                      <p className="text-xs font-bold text-[#7E6070] uppercase">Gallery Media</p>
                      <p className="text-3xl font-serif font-bold text-[#2D1522]">
                        {data.gallery?.length || 0}
                      </p>
                      <p className="text-[11px] text-[#4A2E3D]">Published items</p>
                    </div>

                    <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-5 space-y-1">
                      <p className="text-xs font-bold text-[#7E6070] uppercase">Education & Roles</p>
                      <p className="text-3xl font-serif font-bold text-[#2D1522]">
                        {(data.education?.length || 0) + (data.experience?.length || 0)}
                      </p>
                      <p className="text-[11px] text-[#4A2E3D]">Verified entries</p>
                    </div>
                  </div>

                  {/* Quick Action Hub */}
                  <div className="bg-[#F8E5EC] border border-[#F0C9D9] rounded-2xl p-6 space-y-4">
                    <h4 className="font-serif font-bold text-sm text-[#2D1522] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#861B4D]" />
                      Quick Administrative Actions
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <button
                        onClick={() => setActiveTab('inquiries')}
                        className="p-3 bg-white rounded-xl border border-[#F0C9D9] font-bold text-[#861B4D] hover:bg-[#FCF9F6] transition text-left"
                      >
                        Review New Inquiries ({newInquiriesCount})
                      </button>
                      <button
                        onClick={() => setActiveTab('education')}
                        className="p-3 bg-white rounded-xl border border-[#F0C9D9] font-bold text-[#861B4D] hover:bg-[#FCF9F6] transition text-left"
                      >
                        Add Verified Education Entry
                      </button>
                      <button
                        onClick={() => setActiveTab('gallery')}
                        className="p-3 bg-white rounded-xl border border-[#F0C9D9] font-bold text-[#861B4D] hover:bg-[#FCF9F6] transition text-left"
                      >
                        Upload Outreach Photograph
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: INQUIRIES INBOX */}
              {activeTab === 'inquiries' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Inquiries & Contact Inbox</h3>
                      <p className="text-xs text-[#4A2E3D]">Messages sent by community members and organizations via the contact form.</p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      {(['all', 'new', 'read', 'contacted', 'resolved'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => setInquiryFilter(st)}
                          className={`px-3 py-1 rounded-lg capitalize font-bold transition ${
                            inquiryFilter === st
                              ? 'bg-[#861B4D] text-white'
                              : 'bg-[#F8E5EC] text-[#861B4D] hover:bg-[#F3D5E2]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredInquiries.length > 0 ? (
                    <div className="space-y-4">
                      {filteredInquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className={`p-5 rounded-2xl border transition space-y-3 ${
                            inq.status === 'new'
                              ? 'bg-[#F8E5EC]/80 border-[#F0C9D9] shadow-xs'
                              : inq.status === 'resolved'
                              ? 'bg-[#FCF9F6] border-[#F0C9D9] opacity-80'
                              : 'bg-white border-[#F0C9D9]'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-serif font-bold text-[#2D1522] text-sm sm:text-base">
                                  {inq.fullName}
                                </h4>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                    inq.status === 'new'
                                      ? 'bg-[#861B4D] text-white'
                                      : inq.status === 'contacted'
                                      ? 'bg-blue-100 text-blue-800'
                                      : inq.status === 'resolved'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-800'
                                  }`}
                                >
                                  {inq.status}
                                </span>
                              </div>
                              <p className="text-xs text-[#7E6070]">
                                {new Date(inq.createdAt).toLocaleString()} • {inq.subject}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 text-xs">
                              <a
                                href={`mailto:${inq.email}?subject=RE: ${encodeURIComponent(
                                  inq.subject
                                )}&body=Dear ${encodeURIComponent(
                                  inq.fullName
                                )},%0D%0A%0D%0AThank you for contacting Margaret Auma Community Health Service.`}
                                className="px-3 py-1.5 rounded-lg bg-[#861B4D] hover:bg-[#6D143D] text-white font-bold flex items-center gap-1"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                <span>Reply Email</span>
                              </a>

                              <button
                                onClick={() => deleteInquiry(inq.id)}
                                className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                                title="Delete inquiry"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="text-xs sm:text-sm text-[#2D1522] bg-white p-3.5 rounded-xl border border-[#F0C9D9] leading-relaxed">
                            {inq.message}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
                            <div className="flex items-center gap-3 text-[#4A2E3D]">
                              <span>Email: {inq.email}</span>
                              {inq.phone && <span>Phone: {inq.phone}</span>}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[#7E6070]">Mark as:</span>
                              {(['new', 'read', 'contacted', 'resolved'] as const).map((s) => (
                                <button
                                  key={s}
                                  onClick={() => updateInquiryStatus(inq.id, s)}
                                  className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                                    inq.status === s
                                      ? 'bg-[#861B4D] text-white border-[#861B4D]'
                                      : 'bg-white text-[#4A2E3D] border-[#F0C9D9] hover:bg-[#F8E5EC]'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-[#FCF9F6] rounded-2xl border border-[#F0C9D9] text-[#4A2E3D] text-sm">
                      No inquiries match the selected filter.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: IDENTITY & PROFILE */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Core Identity, Images & Region</h3>
                      <p className="text-xs text-[#4A2E3D]">Authoritative name, custom photos (Hero & About), region badges, and contact details.</p>
                    </div>
                    <button
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                      className="px-5 py-2.5 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
                    </button>
                  </div>

                  {/* Section 1: Hero & About Image Uploads (Direct from Phone Gallery/Camera) */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-[#861B4D] uppercase tracking-wider">
                      Website Photos (Hero & About Me Sections)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <ImageUploadControl
                        label="Hero Section Photo"
                        description="Uploaded photo displayed in the Hero banner on the landing page. Choose photo from phone gallery or camera."
                        currentImageUrl={editProfile.heroImageUrl || editProfile.profileImageUrl}
                        onImageChange={(url) =>
                          setEditProfile({
                            ...editProfile,
                            heroImageUrl: url,
                            profileImageUrl: url || editProfile.profileImageUrl
                          })
                        }
                        aspectRatio="portrait"
                        idPrefix="hero-image"
                      />

                      <ImageUploadControl
                        label="About Section Photo"
                        description="Uploaded photo displayed in the About Margaret Auma section. Choose photo from phone gallery or camera."
                        currentImageUrl={editProfile.aboutImageUrl || editProfile.profileImageUrl}
                        onImageChange={(url) =>
                          setEditProfile({
                            ...editProfile,
                            aboutImageUrl: url
                          })
                        }
                        aspectRatio="portrait"
                        idPrefix="about-image"
                      />
                    </div>
                  </div>

                  {/* Section 2: Core Profile & Contact Details */}
                  <div className="space-y-4 pt-4 border-t border-[#F0C9D9]">
                    <h4 className="text-xs font-bold text-[#861B4D] uppercase tracking-wider">
                      Identity & Regional Text
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Full Name</label>
                        <input
                          type="text"
                          value={editProfile.name}
                          onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Professional Descriptor</label>
                        <input
                          type="text"
                          value={editProfile.descriptor}
                          onChange={(e) => setEditProfile({ ...editProfile, descriptor: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">
                          Community Region Header Label (Global text across header, hero, & about)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. NAIROBI & WESTERN KENYA COMMUNITIES"
                          value={editProfile.serviceRegionLabel || ''}
                          onChange={(e) => setEditProfile({ ...editProfile, serviceRegionLabel: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D] font-medium"
                        />
                        <p className="text-[11px] text-[#7E6070] mt-1">
                          This label appears in the top navigation strip, the hero badge, and the about section. Defaults to "NAIROBI & WESTERN KENYA COMMUNITIES".
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Main Tagline</label>
                        <input
                          type="text"
                          value={editProfile.mainTagline}
                          onChange={(e) => setEditProfile({ ...editProfile, mainTagline: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Hero Introduction</label>
                        <textarea
                          rows={3}
                          value={editProfile.heroIntro}
                          onChange={(e) => setEditProfile({ ...editProfile, heroIntro: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Hero Supporting Quote / Statement</label>
                        <textarea
                          rows={2}
                          value={editProfile.supportingStatement || ''}
                          onChange={(e) => setEditProfile({ ...editProfile, supportingStatement: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Email Address</label>
                        <input
                          type="email"
                          value={editProfile.email}
                          onChange={(e) => setEditProfile({ ...editProfile, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Phone Number</label>
                        <input
                          type="text"
                          value={editProfile.phone}
                          onChange={(e) => setEditProfile({ ...editProfile, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">WhatsApp Contact Number</label>
                        <input
                          type="text"
                          placeholder="+254705726881"
                          value={editProfile.whatsappNumber || editProfile.phone}
                          onChange={(e) => setEditProfile({ ...editProfile, whatsappNumber: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                        <p className="text-[11px] text-[#7E6070] mt-1">
                          Used for the floating WhatsApp button on the website.
                        </p>
                      </div>

                      <div>
                        <label className="block font-bold text-[#2D1522] uppercase mb-1">Exact Service Location</label>
                        <input
                          type="text"
                          value={editProfile.serviceLocation}
                          onChange={(e) => setEditProfile({ ...editProfile, serviceLocation: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: 5 PURPOSES */}
              {activeTab === 'purposes' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">5 Purpose Pillars of Service</h3>
                      <p className="text-xs text-[#4A2E3D]">Edit the detailed descriptions and key points for all 5 verified purposes.</p>
                    </div>
                    <button
                      onClick={handleSavePurposes}
                      className="px-4 py-2 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Purposes</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {editPurposes.map((p, idx) => (
                      <div key={p.id} className="bg-[#FCF9F6] p-5 rounded-2xl border border-[#F0C9D9] space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs uppercase text-[#861B4D]">
                            Purpose Pillar {p.number}
                          </span>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#2D1522] mb-1">Title</label>
                          <input
                            type="text"
                            value={p.title}
                            onChange={(e) => {
                              const copy = [...editPurposes];
                              copy[idx].title = e.target.value;
                              setEditPurposes(copy);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#2D1522] mb-1">Summary</label>
                          <input
                            type="text"
                            value={p.summary}
                            onChange={(e) => {
                              const copy = [...editPurposes];
                              copy[idx].summary = e.target.value;
                              setEditPurposes(copy);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-[#2D1522] mb-1">Full Description</label>
                          <textarea
                            rows={2}
                            value={p.description}
                            onChange={(e) => {
                              const copy = [...editPurposes];
                              copy[idx].description = e.target.value;
                              setEditPurposes(copy);
                            }}
                            className="w-full px-3.5 py-2 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: COMMUNITY SERVICE DETAILS */}
              {activeTab === 'community' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Community Service Configuration</h3>
                      <p className="text-xs text-[#4A2E3D]">Service boundaries, location notes, and focus areas.</p>
                    </div>
                    <button
                      onClick={handleSaveCommunityService}
                      className="px-4 py-2 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </button>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block font-bold text-[#2D1522] uppercase mb-1">Overview Paragraph</label>
                      <textarea
                        rows={3}
                        value={editCS.overview}
                        onChange={(e) => setEditCS({ ...editCS, overview: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#2D1522] uppercase mb-1">Ethical Boundaries Note</label>
                      <textarea
                        rows={2}
                        value={editCS.ethicalBoundariesNote}
                        onChange={(e) => setEditCS({ ...editCS, ethicalBoundariesNote: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: EDUCATION MANAGER */}
              {activeTab === 'education' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Education Manager</h3>
                      <p className="text-xs text-[#4A2E3D]">Add verified educational institutions and qualifications. Zero fabrication.</p>
                    </div>
                  </div>

                  {/* Add New Education Form */}
                  <div className="bg-[#FCF9F6] p-5 rounded-2xl border border-[#F0C9D9] space-y-4 text-xs">
                    <h4 className="font-bold text-sm text-[#2D1522] flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#861B4D]" />
                      Add Verified Education Entry
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Institution Name</label>
                        <input
                          type="text"
                          placeholder="e.g. Kenya Medical Training College"
                          value={newEdu.institution}
                          onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Programme / Course</label>
                        <input
                          type="text"
                          placeholder="e.g. Community Health & Development"
                          value={newEdu.programme}
                          onChange={(e) => setNewEdu({ ...newEdu, programme: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Start Year</label>
                        <input
                          type="text"
                          value={newEdu.startYear}
                          onChange={(e) => setNewEdu({ ...newEdu, startYear: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Completion Year</label>
                        <input
                          type="text"
                          value={newEdu.completionYear}
                          onChange={(e) => setNewEdu({ ...newEdu, completionYear: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (!newEdu.institution || !newEdu.programme) {
                          showToast('Please provide both institution and programme name.', 'error');
                          return;
                        }
                        await addEducation(newEdu);
                        setNewEdu({
                          institution: '',
                          programme: '',
                          qualification: '',
                          field: '',
                          startYear: '2024',
                          completionYear: '2026',
                          description: '',
                          isPublished: true
                        });
                      }}
                      className="px-4 py-2 bg-[#861B4D] hover:bg-[#6D143D] text-white font-bold rounded-xl shadow-xs"
                    >
                      Publish Education Entry
                    </button>
                  </div>

                  {/* List of existing education items */}
                  <div className="space-y-3">
                    {data.education?.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl border border-[#F0C9D9] bg-white flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-sm text-[#2D1522]">{item.programme || item.qualification}</p>
                          <p className="text-[#4A2E3D]">{item.institution} ({item.startYear} – {item.completionYear})</p>
                        </div>
                        <button
                          onClick={() => deleteEducation(item.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: SKILLS & COMPETENCIES */}
              {activeTab === 'skills' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Skills & Competencies</h3>
                      <p className="text-xs text-[#4A2E3D]">Verified community health domains and practices.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {data.skillCategories?.map((cat) => (
                      <div key={cat.id} className="p-5 rounded-2xl border border-[#F0C9D9] bg-[#FCF9F6] space-y-3">
                        <h4 className="font-serif font-bold text-sm text-[#2D1522]">{cat.title}</h4>
                        <div className="space-y-2">
                          {cat.skills.map((sk) => (
                            <div key={sk.id} className="p-2.5 rounded-lg bg-white border border-[#F0C9D9] text-xs flex justify-between">
                              <span className="font-bold text-[#2D1522]">{sk.name}</span>
                              <span className="text-[#4A2E3D]">{sk.description}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 8: EXPERIENCE MANAGER */}
              {activeTab === 'experience' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Experience Manager</h3>
                      <p className="text-xs text-[#4A2E3D]">Verified community health engagements and frontline roles.</p>
                    </div>
                  </div>

                  <div className="bg-[#FCF9F6] p-5 rounded-2xl border border-[#F0C9D9] space-y-4 text-xs">
                    <h4 className="font-bold text-sm text-[#2D1522] flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#861B4D]" />
                      Add Verified Experience Entry
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Organization</label>
                        <input
                          type="text"
                          placeholder="e.g. Ebubayi Community Health Initiative"
                          value={newExp.organization}
                          onChange={(e) => setNewExp({ ...newExp, organization: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Position / Role</label>
                        <input
                          type="text"
                          placeholder="e.g. Community Health Champion"
                          value={newExp.position}
                          onChange={(e) => setNewExp({ ...newExp, position: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (!newExp.organization || !newExp.position) {
                          showToast('Please provide organization and position.', 'error');
                          return;
                        }
                        await addExperience(newExp);
                        setNewExp({
                          organization: '',
                          position: '',
                          location: 'Vihiga County, Kenya',
                          startDate: '2025',
                          endDate: 'Present',
                          current: true,
                          responsibilities: ['Community health education', 'Supportive patient guidance'],
                          achievements: [],
                          description: '',
                          isPublished: true
                        });
                      }}
                      className="px-4 py-2 bg-[#861B4D] hover:bg-[#6D143D] text-white font-bold rounded-xl shadow-xs"
                    >
                      Publish Experience
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.experience?.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl border border-[#F0C9D9] bg-white flex items-center justify-between text-xs">
                        <div>
                          <p className="font-serif font-bold text-sm text-[#2D1522]">{item.position}</p>
                          <p className="text-[#4A2E3D]">{item.organization} ({item.startDate} – {item.current ? 'Present' : item.endDate})</p>
                        </div>
                        <button
                          onClick={() => deleteExperience(item.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 9: COMMUNITY PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Community Projects</h3>
                      <p className="text-xs text-[#4A2E3D]">Outreach campaigns, hygiene drives, and community health dialogues.</p>
                    </div>
                  </div>

                  <div className="bg-[#FCF9F6] p-5 rounded-2xl border border-[#F0C9D9] space-y-4 text-xs">
                    <h4 className="font-bold text-sm text-[#2D1522] flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-[#861B4D]" />
                      Add Community Initiative
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Project Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Ebubayi Safe Water & Handwashing Campaign"
                          value={newProj.title}
                          onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-[#2D1522] mb-1">Category</label>
                        <input
                          type="text"
                          value={newProj.category}
                          onChange={(e) => setNewProj({ ...newProj, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#F0C9D9] bg-white text-sm outline-none"
                        />
                      </div>
                    </div>

                    <ImageUploadControl
                      label="Project Documentation Photo"
                      description="Optional photograph documenting this community project initiative."
                      currentImageUrl={newProj.imageUrls?.[0] || ''}
                      onImageChange={(url) => setNewProj({ ...newProj, imageUrls: url ? [url] : [] })}
                      aspectRatio="landscape"
                      idPrefix="new-project"
                      storageFolder="projects"
                    />

                    <button
                      onClick={async () => {
                        if (!newProj.title) {
                          showToast('Please provide a project title.', 'error');
                          return;
                        }
                        await addProject(newProj);
                        setNewProj({
                          title: '',
                          category: 'Health Education',
                          date: '2026',
                          location: 'Ebubayi, Vihiga County',
                          role: 'Community Health Practitioner',
                          description: '',
                          objectives: ['Promote household hygiene awareness'],
                          outcomes: ['Families adopted proper handwashing and safe water practices'],
                          imageUrls: [],
                          isPublished: true
                        });
                      }}
                      className="px-4 py-2 bg-[#861B4D] hover:bg-[#6D143D] text-white font-bold rounded-xl shadow-xs cursor-pointer"
                    >
                      Publish Project
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.projects?.map((item) => (
                      <div key={item.id} className="p-4 rounded-xl border border-[#F0C9D9] bg-white flex items-center justify-between text-xs">
                        <div>
                          <p className="font-serif font-bold text-sm text-[#2D1522]">{item.title}</p>
                          <p className="text-[#4A2E3D]">{item.category} • {item.location}</p>
                        </div>
                        <button
                          onClick={() => deleteProject(item.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 10: GALLERY MEDIA */}
              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Visual Gallery Media</h3>
                      <p className="text-xs text-[#4A2E3D]">Upload and manage verified photos of community outreach, workshops, and dialogues.</p>
                    </div>
                  </div>

                  {/* Add Gallery Photograph Section */}
                  <div className="bg-[#FCF9F6] p-5 sm:p-6 rounded-3xl border border-[#F0C9D9] space-y-4 text-xs">
                    <h4 className="font-bold text-sm text-[#861B4D] flex items-center gap-1.5 uppercase tracking-wider">
                      <Plus className="w-4 h-4 text-[#861B4D]" />
                      Add New Photo to Showcase
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div>
                          <label className="block font-bold text-[#2D1522] uppercase mb-1">Image Title</label>
                          <input
                            type="text"
                            placeholder="e.g. Community Health Education Session"
                            value={newGallery.title}
                            onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#F0C9D9] bg-white text-sm outline-none focus:border-[#861B4D]"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-[#2D1522] uppercase mb-1">Caption / Description</label>
                          <textarea
                            rows={2}
                            placeholder="Describe what took place during this community activity..."
                            value={newGallery.caption}
                            onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-xl border border-[#F0C9D9] bg-white text-xs outline-none focus:border-[#861B4D]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block font-bold text-[#2D1522] uppercase mb-1">Category</label>
                            <select
                              value={newGallery.category}
                              onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value as any })}
                              className="w-full px-3 py-2 rounded-xl border border-[#F0C9D9] bg-white text-xs outline-none focus:border-[#861B4D]"
                            >
                              <option value="Health Education">Health Education</option>
                              <option value="Community Activity">Community Activity</option>
                              <option value="Outreach">Outreach</option>
                              <option value="Hygiene & Sanitation">Hygiene & Sanitation</option>
                              <option value="Training">Training</option>
                            </select>
                          </div>

                          <div>
                            <label className="block font-bold text-[#2D1522] uppercase mb-1">Activity Date</label>
                            <input
                              type="month"
                              value={newGallery.date}
                              onChange={(e) => setNewGallery({ ...newGallery, date: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-[#F0C9D9] bg-white text-xs outline-none focus:border-[#861B4D]"
                            >
                            </input>
                          </div>
                        </div>
                      </div>

                      {/* Integrated Image Upload Control for Gallery */}
                      <div>
                        <ImageUploadControl
                          label="Select Photograph"
                          description="Tap to select a photo from your phone gallery, camera, or files."
                          currentImageUrl={newGallery.imageUrl}
                          onImageChange={(url) => setNewGallery({ ...newGallery, imageUrl: url })}
                          aspectRatio="landscape"
                          idPrefix="new-gallery"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={async () => {
                          if (!newGallery.title || !newGallery.imageUrl) {
                            showToast('Please provide an image title and select a photograph.', 'error');
                            return;
                          }
                          await addGalleryImage(newGallery);
                          setNewGallery({
                            title: '',
                            caption: '',
                            category: 'Health Education',
                            imageUrl: '',
                            date: '2026-06',
                            isPublished: true,
                            featured: true
                          });
                        }}
                        className="px-6 py-3 bg-[#861B4D] hover:bg-[#6D143D] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition active:scale-95 flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4 text-[#C9A24A]" />
                        <span>Publish Photo to Gallery</span>
                      </button>
                    </div>
                  </div>

                  {/* Existing Photos List */}
                  <div className="space-y-3">
                    <h4 className="font-bold text-xs text-[#2D1522] uppercase tracking-wider">
                      Current Live Photos ({data.gallery?.length || 0})
                    </h4>

                    {data.gallery && data.gallery.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {data.gallery.map((img) => (
                          <div
                            key={img.id}
                            className="p-3.5 rounded-2xl border border-[#F0C9D9] bg-white space-y-2.5 text-xs shadow-2xs flex flex-col justify-between"
                          >
                            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#F8E5EC]">
                              <img
                                src={img.imageUrl}
                                alt={img.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#2D1522]/80 text-[#FCF9F6] text-[9px] font-bold">
                                {img.category}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <p className="font-serif font-bold text-sm text-[#2D1522] truncate">{img.title}</p>
                              <p className="text-[11px] text-[#7E6070] line-clamp-2 leading-relaxed">{img.caption}</p>
                            </div>

                            <div className="pt-2 border-t border-[#F0C9D9] flex items-center justify-between">
                              <span className="text-[10px] text-[#7E6070]">{img.date}</span>
                              <button
                                onClick={() => deleteGalleryImage(img.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-rose-700 hover:bg-rose-50 rounded-lg font-semibold text-[11px] transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center bg-[#FCF9F6] rounded-2xl border border-[#F0C9D9] text-[#7E6070] text-xs">
                        No photos uploaded yet. Upload Margaret's community health activity photos above.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 11: SETTINGS & BACKUP */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div className="border-b border-[#F0C9D9] pb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1522]">Site Settings & Backup</h3>
                      <p className="text-xs text-[#4A2E3D]">Manage administrative credentials, layout toggles, and data export/import.</p>
                    </div>
                    <button
                      onClick={handleSaveSettings}
                      className="px-4 py-2 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Settings</span>
                    </button>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="p-4 rounded-2xl bg-[#FCF9F6] border border-[#F0C9D9] space-y-2">
                      <div className="flex items-center gap-2 text-[#861B4D] font-bold text-sm">
                        <Lock className="w-4 h-4" />
                        <span>Administrator Security Profile</span>
                      </div>
                      <p className="text-xs text-[#4A2E3D] leading-relaxed">
                        CMS access is secured via email and password authentication (<span className="font-semibold text-[#2D1522]">aumamargaret453@gmail.com</span>). Credentials are protected and never exposed to public visitors.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#F0C9D9] space-y-3">
                      <h4 className="font-bold text-sm text-[#2D1522]">Database Actions</h4>
                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={exportBackup}
                          className="px-4 py-2 rounded-xl bg-[#861B4D] text-white font-bold flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          <span>Export Database JSON</span>
                        </button>

                        <label className="px-4 py-2 rounded-xl bg-white border border-[#F0C9D9] hover:bg-[#F8E5EC] font-bold text-[#2D1522] flex items-center gap-2 cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>Import JSON Backup</span>
                          <input type="file" accept=".json" onChange={importBackupFile} className="hidden" />
                        </label>

                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to reset all data to default verified content?')) {
                              resetToDefaultData();
                            }
                          }}
                          className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-bold flex items-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Reset to Clean Defaults</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
