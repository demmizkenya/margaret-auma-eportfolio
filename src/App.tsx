import React from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { InitialLoader } from './components/InitialLoader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { PurposesSection } from './components/PurposesSection';
import { CommunityHealthSection } from './components/CommunityHealthSection';
import { SkillsSection } from './components/SkillsSection';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProfessionalDevSection } from './components/ProfessionalDevSection';
import { AchievementsSection } from './components/AchievementsSection';
import { GallerySection } from './components/GallerySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminPortal } from './components/AdminPortal';
import { ToastContainer } from './components/Toast';
import { WhatsAppButton } from './components/WhatsAppButton';

const AppContent: React.FC = () => {
  const { isInitialized, initError, refreshData } = usePortfolio();

  if (!isInitialized) {
    return <InitialLoader error={initError} onRetry={refreshData} />;
  }

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-[#2D1522] flex flex-col selection:bg-[#F8E5EC] selection:text-[#861B4D]">
      <Navbar />
      <main className="flex-grow">
        <HeroSection />
        <AboutSection />
        <PurposesSection />
        <CommunityHealthSection />
        <SkillsSection />
        <EducationSection />
        <ExperienceSection />
        <ProjectsSection />
        <ProfessionalDevSection />
        <AchievementsSection />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer />
      <WhatsAppButton />
      <AdminPortal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <PortfolioProvider>
      <AppContent />
    </PortfolioProvider>
  );
}
