import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ShieldCheck, CheckCircle2, ArrowRight, UserCheck, Sparkles, Upload } from 'lucide-react';
import { motion } from 'motion/react';

export const AboutSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();
  const profile = data.profile;
  const aboutImage = profile.aboutImageUrl || profile.profileImageUrl;

  return (
    <section id="about" className="py-20 md:py-28 bg-[#FCF9F6] border-b border-[#F0C9D9]/80 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <UserCheck className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Personal & Professional Identity</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#2D1522] tracking-tight">
            About Margaret Auma
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            Bridging academic health science training and grassroots community wellness through compassionate, culturally grounded public health service.
          </p>
        </div>

        {/* 2-Column Responsive Layout: Visual Profile & Structured Bio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Visual Media Card / Image Slot */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl p-4 sm:p-5 border-2 border-[#F0C9D9] shadow-lg shadow-[#861B4D]/5 space-y-4">
              {/* Image Display Area */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-[#F8E5EC] via-[#FCF9F6] to-[#F5ECE8] border border-[#F0C9D9] flex flex-col items-center justify-center p-6 text-center">
                {aboutImage && aboutImage.trim() !== '' ? (
                  <>
                    <img
                      src={aboutImage}
                      alt={`Margaret Auma - ${profile.descriptor}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D1522]/90 via-transparent to-transparent flex flex-col justify-end p-5 text-left text-white">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#C9A24A]">
                        COMMUNITY HEALTH ADVOCATE
                      </span>
                      <h3 className="font-serif font-bold text-lg text-white">{profile.name}</h3>
                      <p className="text-xs text-[#F8E5EC]/90 mt-0.5">
                        {profile.serviceRegionLabel || 'Nairobi & Western Kenya Communities'}
                      </p>
                    </div>
                  </>
                ) : (
                  /* Elegant Empty-State Monogram (No Stock Photo) */
                  <div className="flex flex-col items-center justify-center space-y-3.5 max-w-xs text-center">
                    <div className="w-20 h-20 rounded-full bg-[#861B4D] border-4 border-[#C9A24A] flex items-center justify-center text-[#FCF9F6] shadow-md shadow-[#861B4D]/20">
                      <span className="font-serif font-bold text-2xl tracking-wider">MA</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-base text-[#2D1522]">
                        {profile.name}
                      </h4>
                      <p className="text-xs font-bold text-[#861B4D] uppercase tracking-wider">
                        {profile.descriptor || 'Community Health Service'}
                      </p>
                      <p className="text-[11px] text-[#7E6070] leading-relaxed">
                        Dedicated service profile updated directly through the CMS.
                      </p>
                    </div>

                    {isAdminAuthenticated && (
                      <button
                        onClick={() => setIsAdminModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#861B4D] text-[#FCF9F6] text-xs font-bold hover:bg-[#6D143D] transition active:scale-95"
                      >
                        <Upload className="w-3 h-3 text-[#C9A24A]" />
                        <span>Upload About Photo</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Key Quick Attributes */}
              <div className="bg-[#FCF9F6] rounded-2xl p-4 border border-[#F0C9D9] space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-[#F0C9D9]/60">
                  <span className="text-[#7E6070] font-medium">Primary Focus:</span>
                  <span className="font-bold text-[#2D1522]">Community Health Promotion</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#F0C9D9]/60">
                  <span className="text-[#7E6070] font-medium">Operational Hub:</span>
                  <span className="font-bold text-[#861B4D]">{profile.serviceLocation}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-[#7E6070] font-medium">Target Population:</span>
                  <span className="font-bold text-[#2D1522]">{profile.serviceRegionLabel || 'Nairobi & Western Kenya Communities'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Structured, Bite-Sized Content */}
          <div className="lg:col-span-7 space-y-6">
            {/* Concise Bio Cards */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F0C9D9] shadow-xs space-y-4">
              <h3 className="text-xl font-serif font-bold text-[#2D1522]">
                Service Philosophy & Background
              </h3>
              
              {/* Dynamic Bio Paragraphs with Clean Rhythm */}
              <div className="space-y-3.5 text-sm sm:text-base text-[#4A2E3D] leading-relaxed">
                {profile.extendedBio && profile.extendedBio.length > 0 ? (
                  profile.extendedBio.map((paragraph, index) => (
                    <p key={index} className="leading-relaxed">
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="leading-relaxed">
                    Margaret Auma is committed to advancing grassroots public health education, preventive hygiene practices, and compassionate patient navigation across Kenyan communities.
                  </p>
                )}
              </div>
            </div>

            {/* Core Commitments Grid */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F0C9D9] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#861B4D] uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C9A24A]" />
                  <span>Guiding Principles of Practice</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[#4A2E3D]">
                <div className="bg-[#FCF9F6] border border-[#F0C9D9] p-3.5 rounded-2xl flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Translating classroom learning into sustainable community health practices</span>
                </div>
                <div className="bg-[#FCF9F6] border border-[#F0C9D9] p-3.5 rounded-2xl flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Educating households on sanitation, safe water, and preventative care</span>
                </div>
                <div className="bg-[#FCF9F6] border border-[#F0C9D9] p-3.5 rounded-2xl flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Supporting frontline healthcare workers with empathetic patient navigation</span>
                </div>
                <div className="bg-[#FCF9F6] border border-[#F0C9D9] p-3.5 rounded-2xl flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Dismantling health stigma with dignity, cultural respect, and empathy</span>
                </div>
              </div>
            </div>

            {/* Verified Ethical Boundary Note */}
            <div className="bg-[#F8E5EC] border border-[#F0C9D9] rounded-2xl p-4.5 flex items-start gap-3 text-xs text-[#4A2E3D]">
              <ShieldCheck className="w-4 h-4 text-[#861B4D] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-[#861B4D] block uppercase tracking-wider text-[11px]">
                  Professional Scope of Practice
                </span>
                <p className="text-[12px] leading-relaxed text-[#4A2E3D]">
                  All activities conducted by Margaret Auma focus strictly on health education, hygiene advocacy, community orientation, and non-clinical supportive functions in full compliance with public health ethics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
