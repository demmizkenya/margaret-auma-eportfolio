import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Shield, Menu, X, Lock, Sparkles, Mail, Phone, MapPin, Heart } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'About', href: '#about' },
    { name: '5 Purposes', href: '#purposes' },
    { name: 'Community Service', href: '#community-service' },
    { name: 'Skills', href: '#skills' },
    ...(data.settings.showEducationSection || (data.education && data.education.length > 0)
      ? [{ name: 'Education', href: '#education' }]
      : []),
    ...(data.settings.showExperienceSection || (data.experience && data.experience.length > 0)
      ? [{ name: 'Experience', href: '#experience' }]
      : []),
    ...(data.settings.showProjectsSection || (data.projects && data.projects.length > 0)
      ? [{ name: 'Impact & Outreach', href: '#projects' }]
      : []),
    ...(data.settings.showGallerySection ? [{ name: 'Gallery', href: '#gallery' }] : []),
    { name: 'Contact', href: '#contact' }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 transition-all duration-300">
      {/* Top Refined Notice Strip */}
      <div className="bg-[#861B4D] text-[#F8E5EC] text-xs py-1.5 px-4 hidden md:block border-b border-[#6D143D]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium tracking-wide">
              <Shield className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span className="font-semibold text-white">Margaret Auma</span>
              <span className="text-[#F8E5EC]/70">• Verified Community Health Service ePortfolio</span>
            </span>
            <span className="text-[#F8E5EC]/40">|</span>
            <span className="flex items-center gap-1 text-[#F8E5EC]/90 text-[11px]">
              <MapPin className="w-3 h-3 text-[#C9A24A]" />
              {data.profile.serviceRegionLabel || 'Nairobi & Western Kenya Communities'}
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px]">
            <a
              href={`mailto:${data.profile.email}`}
              className="hover:text-white transition flex items-center gap-1 text-[#F8E5EC]/90"
            >
              <Mail className="w-3 h-3 text-[#C9A24A]" />
              {data.profile.email}
            </a>
            <span className="text-[#F8E5EC]/40">|</span>
            <a
              href={`tel:${data.profile.phone}`}
              className="hover:text-white transition flex items-center gap-1 text-[#F8E5EC]/90 font-medium"
            >
              <Phone className="w-3 h-3 text-[#C9A24A]" />
              {data.profile.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        className={`transition-all duration-300 ${
          isScrolled
            ? 'bg-[#FCF9F6]/95 backdrop-blur-md shadow-xs border-b border-[#F0C9D9]/80 py-3'
            : 'bg-[#FCF9F6]/90 backdrop-blur-sm border-b border-[#F8E5EC] py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Brand Identity with Monogram */}
          <a href="#home" className="flex items-center gap-3.5 group">
            {/* Circular MA Monogram in Burgundy & Gold */}
            <div className="w-11 h-11 rounded-full bg-[#861B4D] border-2 border-[#C9A24A]/40 flex items-center justify-center text-[#FCF9F6] shadow-sm shadow-[#861B4D]/20 group-hover:scale-105 transition-transform duration-200 shrink-0">
              <span className="font-serif font-bold text-sm tracking-wider">MA</span>
            </div>

            <div>
              <span className="block font-serif font-bold text-[#2D1522] tracking-tight text-lg sm:text-xl group-hover:text-[#861B4D] transition">
                {data.profile.name}
              </span>
              <span className="block text-[10px] sm:text-[11px] font-bold text-[#861B4D] uppercase tracking-widest">
                {data.profile.descriptor}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#4A2E3D] hover:text-[#861B4D] hover:bg-[#F8E5EC]/80 transition"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Actions & Admin CMS Trigger */}
          <div className="hidden sm:flex items-center gap-2.5">
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                isAdminAuthenticated
                  ? 'bg-[#F8E5EC] text-[#861B4D] border-[#861B4D]/30 hover:bg-[#F3D5E2]'
                  : 'bg-white text-[#4A2E3D] border-[#F0C9D9] hover:bg-[#F8E5EC]/60 hover:text-[#861B4D]'
              }`}
              title="Administrator CMS Portal"
            >
              <Lock className="w-3.5 h-3.5 text-[#861B4D]" />
              <span>{isAdminAuthenticated ? 'Admin CMS Active' : 'Admin CMS'}</span>
            </button>

            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#861B4D] hover:bg-[#6D143D] shadow-sm shadow-[#861B4D]/25 hover:shadow-md transition active:scale-95"
            >
              <Mail className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Get in Touch</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="p-2 rounded-xl bg-[#F8E5EC] text-[#861B4D] hover:bg-[#F3D5E2] text-xs flex items-center gap-1 border border-[#F0C9D9]"
              aria-label="Admin Portal"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#2D1522] hover:bg-[#F8E5EC] transition border border-transparent hover:border-[#F0C9D9]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-[#861B4D]" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FCF9F6] border-b border-[#F0C9D9] shadow-xl px-5 pt-3 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          <div className="py-2.5 border-b border-[#F0C9D9]/60 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#861B4D] flex items-center justify-center text-white font-serif font-bold text-xs">
              MA
            </div>
            <div>
              <p className="text-xs font-bold text-[#861B4D] uppercase tracking-wider">
                {data.profile.descriptor}
              </p>
              <p className="text-[11px] text-[#4A2E3D]/80 truncate">{data.profile.serviceLocation}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-[#2D1522] hover:bg-[#F8E5EC] hover:text-[#861B4D] transition flex items-center justify-between"
              >
                <span>{link.name}</span>
                <span className="text-[#861B4D] text-xs">→</span>
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-[#F0C9D9]/60 flex flex-col gap-2">
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 text-center rounded-xl text-xs font-bold text-white bg-[#861B4D] hover:bg-[#6D143D] transition shadow-xs"
            >
              Get in Touch
            </a>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsAdminModalOpen(true);
              }}
              className="w-full py-2.5 text-center rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] hover:bg-[#F3D5E2] border border-[#F0C9D9] transition flex items-center justify-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5 text-[#861B4D]" />
              <span>{isAdminAuthenticated ? 'Admin CMS (Logged In)' : 'Admin CMS Portal'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
