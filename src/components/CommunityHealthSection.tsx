import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { MapPin, Shield, BookOpen, HeartHandshake, Sparkles, MessageCircleHeart, Users, CheckCircle, ExternalLink, Heart } from 'lucide-react';
import { motion } from 'motion/react';

export const CommunityHealthSection: React.FC = () => {
  const { data } = usePortfolio();
  const cs = data.communityService;

  const focusIcons: Record<string, React.ReactNode> = {
    BookOpen: <BookOpen className="w-5 h-5" />,
    Shield: <Shield className="w-5 h-5" />,
    HeartHandshake: <HeartHandshake className="w-5 h-5" />,
    MessageCircleHeart: <MessageCircleHeart className="w-5 h-5" />
  };

  return (
    <section id="community-service" className="py-24 bg-white border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title Header */}
        <div className="max-w-3xl mb-16 space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Primary Focus & Service Location</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
            Community Health Service
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            Grounding healthcare knowledge in real-world community action across Ebubayi, Wemilabi Ward, Luanda Subcounty, and Vihiga County, Kenya.
          </p>
        </div>

        {/* Location Banner Card in Deep Burgundy */}
        <div className="bg-gradient-to-r from-[#861B4D] via-[#6D143D] to-[#861B4D] text-[#FCF9F6] rounded-3xl p-6 sm:p-10 shadow-xl shadow-[#861B4D]/15 mb-16 relative overflow-hidden border border-[#6D143D]">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C9A24A] border border-white/15 text-xs font-bold uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" />
                <span>Verified Operational Service Area</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-white">
                {cs.serviceLocation}
              </h3>

              <p className="text-sm sm:text-base text-[#F8E5EC]/90 leading-relaxed max-w-2xl">
                {cs.overview}
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2 text-xs font-semibold text-white">
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  Village: {cs.regionalContext.communityName}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  Ward: {cs.regionalContext.ward}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  Subcounty: {cs.regionalContext.subcounty}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
                  County: {cs.regionalContext.county}
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/15 text-left space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#C9A24A]">
                Regional Health Context
              </h4>
              <p className="text-xs text-[#F8E5EC]/90 leading-relaxed">
                {cs.regionalContext.significance}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-[#F8E5EC]/80">
                <span>Nation: Kenya</span>
                <span className="text-[#C9A24A] font-semibold">Western Region</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Focus Areas Grid */}
        <div className="space-y-6 mb-16 text-left">
          <div className="max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1522]">
              Core Pillars of Community Impact
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] mt-1">
              Structured initiatives addressing the primary determinants of community wellness and prevention.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cs.focusAreas.map((area, idx) => (
              <div
                key={idx}
                className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-6 hover:bg-white hover:border-[#861B4D]/40 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center font-bold">
                    {focusIcons[area.iconName] || <BookOpen className="w-5 h-5" />}
                  </div>
                  <h4 className="text-base font-serif font-bold text-[#2D1522] leading-snug">
                    {area.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
                    {area.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#F0C9D9] flex items-center text-xs font-bold text-[#861B4D]">
                  <span>Community Focus {idx + 1}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Support Practices & Ethical Boundaries Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
          {/* Left: Key Community Support Practices */}
          <div className="lg:col-span-7 bg-[#FCF9F6] rounded-3xl p-6 sm:p-8 border border-[#F0C9D9] shadow-xs space-y-4">
            <h3 className="text-lg font-serif font-bold text-[#2D1522] flex items-center gap-2">
              <Users className="w-5 h-5 text-[#861B4D]" />
              <span>Community Action & Support Practices</span>
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
              How Margaret engages with households, community groups, and local healthcare workers:
            </p>

            <div className="space-y-3 pt-2">
              {cs.supportPractices.map((practice, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-[#F0C9D9] text-xs sm:text-sm text-[#2D1522]"
                >
                  <CheckCircle className="w-4 h-4 text-[#861B4D] shrink-0 mt-0.5" />
                  <span className="leading-snug">{practice}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Strict Ethical Boundaries & Standards */}
          <div className="lg:col-span-5 bg-[#F8E5EC] border border-[#F0C9D9] rounded-3xl p-6 sm:p-8 space-y-4">
            <div className="w-10 h-10 rounded-2xl bg-[#861B4D] text-[#FCF9F6] flex items-center justify-center shadow-xs">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2D1522]">
              Ethical Standards & Integrity
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
              {cs.ethicalBoundariesNote}
            </p>

            <div className="space-y-2 pt-2 border-t border-[#F0C9D9] text-xs text-[#2D1522]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#861B4D]" />
                <span>Focus: Health awareness, hygiene, prevention & nutrition</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#861B4D]" />
                <span>Role: Supportive patient navigation & empathetic counselling</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#861B4D]" />
                <span>Principle: Respect for cultural beliefs, dignity and privacy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
