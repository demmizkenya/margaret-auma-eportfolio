import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ShieldCheck, MapPin, ArrowRight, Heart, Sparkles, Mail, Phone, Upload, CheckCircle2, Compass, BookOpen, Users, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';

export const HeroSection: React.FC = () => {
  const { data, setIsAdminModalOpen } = usePortfolio();
  const profile = data.profile;

  return (
    <section
      id="home"
      className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden border-b border-[#F0C9D9]/80 hero-warm-gradient"
    >
      {/* Delicate warm decorative glow */}
      <div className="absolute top-10 right-5 w-96 h-96 bg-[#F8E5EC]/80 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-5 left-5 w-80 h-80 bg-[#C9A24A]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Hero Editorial Typography & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-6 text-left"
          >
            {/* Small Top Pill Label */}
            <div className="inline-flex flex-wrap items-center gap-2 px-4 py-1.5 rounded-full bg-[#F8E5EC] border border-[#F0C9D9] text-xs font-bold text-[#861B4D] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#861B4D] animate-pulse" />
              <span className="uppercase tracking-widest">{profile.descriptor || 'COMMUNITY HEALTH SERVICE'}</span>
              <span className="text-[#C9A24A]">•</span>
              <span className="flex items-center gap-1 text-[#4A2E3D] font-semibold">
                <MapPin className="w-3 h-3 text-[#861B4D] shrink-0" />
                <span>{profile.serviceRegionLabel || 'NAIROBI & WESTERN KENYA COMMUNITIES'}</span>
              </span>
            </div>

            {/* Main Editorial Headline in High-Contrast Serif */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#2D1522] tracking-tight leading-[1.12]">
                Promoting Health.<br />
                <span className="text-[#861B4D]">Empowering Communities.</span><br />
                <span className="italic font-normal text-[#4A2E3D]">Creating Impact.</span>
              </h1>
            </div>

            {/* Concise Professional Introduction */}
            <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal max-w-2xl">
              {profile.heroIntro ||
                'Through Community Health Service, I apply knowledge gained through learning to promote health awareness, support patients and communities, and contribute meaningfully to better health outcomes.'}
            </p>

            {/* Primary & Secondary Action CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              {/* Primary Burgundy Button */}
              <a
                href="#community-service"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl font-bold text-sm text-[#FCF9F6] bg-[#861B4D] hover:bg-[#6D143D] shadow-md shadow-[#861B4D]/25 hover:shadow-lg transition active:scale-95 border border-[#861B4D]"
              >
                <span>Explore Community Work</span>
                <ArrowRight className="w-4 h-4 text-[#C9A24A]" />
              </a>

              {/* Secondary Blush Pink Button */}
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-[#861B4D] bg-[#F8E5EC] hover:bg-[#F3D5E2] border border-[#F0C9D9] hover:border-[#861B4D]/40 transition shadow-2xs"
              >
                <Mail className="w-4 h-4 text-[#861B4D]" />
                <span>Get in Touch</span>
              </a>

              {/* Explore 5 Purposes */}
              <a
                href="#purposes"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl font-semibold text-xs text-[#4A2E3D] hover:text-[#861B4D] hover:bg-white/80 transition"
              >
                <Compass className="w-4 h-4 text-[#C9A24A]" />
                <span>5 Core Purposes</span>
              </a>
            </div>

            {/* Supporting Highlight Statement Card */}
            <div className="pt-4">
              <div className="bg-white/80 backdrop-blur-xs border-l-4 border-[#861B4D] border-y border-r border-[#F0C9D9] rounded-2xl p-4.5 shadow-2xs">
                <p className="text-xs sm:text-sm text-[#2D1522] italic font-serif leading-relaxed">
                  "{profile.supportingStatement ||
                    'A community-focused health service initiative dedicated to health education, awareness, patient support and meaningful community engagement.'}"
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#7E6070]">
                  <span className="font-semibold text-[#861B4D]">— {profile.name}</span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C9A24A]" />
                    Verified Community Health Commitment
                  </span>
                </div>
              </div>
            </div>

            {/* Exact Location & Contact Bar */}
            <div className="pt-4 border-t border-[#F0C9D9] flex flex-wrap gap-y-2.5 gap-x-6 text-xs text-[#4A2E3D]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#861B4D] shrink-0" />
                <span className="font-bold text-[#2D1522]">Location:</span>
                <span>{profile.serviceLocation}</span>
              </div>
              <div className="flex items-center gap-4 text-[11px]">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-1 text-[#861B4D] hover:underline font-semibold"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {profile.email}
                </a>
                <a
                  href={`tel:${profile.phone}`}
                  className="flex items-center gap-1 text-[#861B4D] hover:underline font-semibold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {profile.phone}
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Portrait Card Area */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-5"
          >
            {/* The Editorial Portrait Card */}
            <div className="relative bg-white rounded-3xl p-4 sm:p-5 shadow-xl shadow-[#861B4D]/10 border-2 border-[#F0C9D9] space-y-4">
              {/* Top Card Accent Header */}
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#861B4D] text-[#FCF9F6] font-serif font-bold text-xs flex items-center justify-center border border-[#C9A24A]">
                    MA
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-[#2D1522] leading-tight">{profile.name}</span>
                    <span className="block text-[10px] text-[#861B4D] font-semibold uppercase tracking-wider">
                      {profile.descriptor}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-[10px] font-bold">
                  Professional Brand
                </span>
              </div>

              {/* Portrait Display or CMS Upload Placeholder */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gradient-to-br from-[#F8E5EC] via-[#FCF9F6] to-[#F5ECE8] border border-[#F0C9D9] flex flex-col items-center justify-center p-6 text-center group">
                {profile.profileImageUrl && profile.profileImageUrl.trim() !== '' ? (
                  <>
                    <img
                      src={profile.profileImageUrl}
                      alt={profile.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded-2xl"
                    />
                    {/* Editorial Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D1522]/90 via-transparent to-transparent flex flex-col justify-end p-5 text-left text-white">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#C9A24A]">
                        COMMUNITY HEALTH SERVICE
                      </span>
                      <h3 className="font-serif font-bold text-xl text-white">{profile.name}</h3>
                      <p className="text-xs text-[#F8E5EC]/90 mt-0.5">
                        {profile.serviceRegionLabel || 'Nairobi & Western Kenya Communities'}
                      </p>
                    </div>
                  </>
                ) : (
                  /* Premium Professional Portrait Placeholder Slot */
                  <div className="flex flex-col items-center justify-center space-y-4 max-w-xs text-center">
                    {/* Large Monogram Emblem */}
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-[#861B4D] border-4 border-[#C9A24A] flex items-center justify-center text-[#FCF9F6] shadow-lg shadow-[#861B4D]/30">
                        <span className="font-serif font-bold text-3xl tracking-wider">MA</span>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#C9A24A] text-white flex items-center justify-center shadow-xs">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-serif font-bold text-lg text-[#2D1522]">
                        {profile.name}
                      </h4>
                      <p className="text-xs font-bold text-[#861B4D] uppercase tracking-wider">
                        Professional Portrait Area
                      </p>
                      <p className="text-[11px] text-[#7E6070] leading-relaxed max-w-[240px]">
                        Controlled and updated in real-time via the Administrator CMS portal.
                      </p>
                    </div>

                    {/* Quick Button to Upload Margaret's Photo */}
                    <button
                      onClick={() => setIsAdminModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#861B4D] hover:bg-[#6D143D] text-[#FCF9F6] text-xs font-bold shadow-sm transition active:scale-95"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#C9A24A]" />
                      <span>Upload Portrait in CMS</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Card Summary Badge */}
              <div className="bg-[#F8E5EC]/70 rounded-2xl p-3.5 border border-[#F0C9D9] flex items-center gap-3 text-xs text-[#2D1522]">
                <div className="w-8 h-8 rounded-xl bg-[#861B4D] text-[#FCF9F6] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 fill-[#FCF9F6]/20" />
                </div>
                <div className="text-left">
                  <p className="font-bold text-[#861B4D] text-xs">Community Health Service</p>
                  <p className="text-[11px] text-[#4A2E3D] leading-tight">
                    Dedicated to grassroots health education, hygiene advocacy, and compassionate patient navigation.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Secondary Content Strip */}
        <div className="mt-14 pt-6 border-t border-[#F0C9D9]/80 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-bold tracking-widest text-[#861B4D] uppercase">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
            COMMUNITY EMPOWERMENT
          </span>
          <span className="hidden sm:inline text-[#F0C9D9]">•</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
            HEALTH EDUCATION
          </span>
          <span className="hidden sm:inline text-[#F0C9D9]">•</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
            PATIENT SUPPORT
          </span>
          <span className="hidden sm:inline text-[#F0C9D9]">•</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
            SOCIAL RESPONSIBILITY
          </span>
          <span className="hidden sm:inline text-[#F0C9D9]">•</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
            ETHICAL PRACTICE
          </span>
        </div>
      </div>
    </section>
  );
};
