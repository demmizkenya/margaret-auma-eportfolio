/**
 * Type definitions for Margaret Auma's Professional ePortfolio
 */

export interface ProfileData {
  name: string;
  descriptor: string;
  mainTagline: string;
  heroIntro: string;
  serviceRegionLabel?: string;
  supportingStatement?: string;
  aboutStatement: string;
  extendedBio: string[];
  serviceLocation: string;
  email: string;
  phone: string;
  whatsappNumber?: string;
  profileImageUrl: string;
  heroImageUrl?: string;
  aboutImageUrl?: string;
  badgeText: string;
  locationDetails: {
    village: string;
    ward: string;
    subcounty: string;
    county: string;
    country: string;
  };
}

export interface PurposePillar {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  keyPoints: string[];
  iconName: string;
  colorBadge: string;
}

export interface CommunityServiceDetails {
  title: string;
  descriptor: string;
  serviceLocation: string;
  overview: string;
  missionStatement: string;
  focusAreas: Array<{
    title: string;
    description: string;
    iconName: string;
  }>;
  supportPractices: string[];
  ethicalBoundariesNote: string;
  regionalContext: {
    county: string;
    subcounty: string;
    ward: string;
    communityName: string;
    significance: string;
  };
}

export interface EducationItem {
  id: string;
  institution: string;
  programme: string;
  qualification: string;
  field: string;
  startYear: string;
  completionYear: string;
  description: string;
  isPublished: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  isVerified: boolean;
  description?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  iconName: string;
  skills: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  responsibilities: string[];
  achievements: string[];
  description: string;
  isPublished: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  role: string;
  description: string;
  objectives: string[];
  outcomes: string[];
  imageUrls: string[];
  externalLinks?: string[];
  isPublished: boolean;
  isFeatured?: boolean;
}

export interface ProfessionalDevItem {
  id: string;
  title: string;
  providerOrOrganizer: string;
  type: 'workshop' | 'seminar' | 'course' | 'training' | 'conference' | 'other';
  date: string;
  location: string;
  description: string;
  certificateUrl?: string;
  isPublished: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: string;
  description: string;
  isPublished: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: 'Community Activity' | 'Health Education' | 'Outreach' | 'Academic' | 'Professional Growth' | 'General';
  imageUrl: string;
  date: string;
  isPublished: boolean;
  featured?: boolean;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'new' | 'read' | 'contacted' | 'resolved';
  adminNotes?: string;
}

export interface SiteSettings {
  seoTitle: string;
  seoDescription: string;
  adminPin?: string;
  showEducationSection: boolean;
  showExperienceSection: boolean;
  showProjectsSection: boolean;
  showProfDevSection: boolean;
  showAchievementsSection: boolean;
  showGallerySection: boolean;
  showInquiryForm: boolean;
  lastUpdated: string;
}

export interface ContactInquiry {
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
  subject?: string;
  inquiryType?: string;
  message: string;
  timestamp?: string;
  status?: string;
}

export interface PortfolioData {
  profile: ProfileData;
  purposes: PurposePillar[];
  communityService: CommunityServiceDetails;
  education: EducationItem[];
  skillCategories: SkillCategory[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  professionalDevelopment: ProfessionalDevItem[];
  achievements: AchievementItem[];
  gallery: GalleryItem[];
  inquiries: Inquiry[];
  settings: SiteSettings;
  updatedAt?: string;
  publishedAt?: string;
  version?: number;
}
