import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { BookOpen, Heart, Users, ShieldCheck, Sparkles, CheckCircle2, ArrowRight, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';

export const AboutSection: React.FC = () => {
  const { data } = usePortfolio();
  const profile = data.profile;

  return (
    <section id="about" className="py-24 bg-[#FCF9F6] border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Personal & Professional Identity</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
            About Margaret Auma
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            Bridging academic classroom training and grassroots public wellbeing through dedicated, empathetic, and culturally conscious community service.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Biography Content */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="space-y-4 text-base text-[#4A2E3D] leading-relaxed">
              {profile.extendedBio.map((paragraph, index) => (
                <p key={index} className="leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Core Commitments Box in Blush/Burgundy */}
            <div className="mt-8 bg-white border border-[#F0C9D9] rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#861B4D] uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C9A24A]" />
                <span>Guiding Service Commitments</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm text-[#4A2E3D]">
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Practical application of academic classroom foundations</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Household hygiene, sanitation, and nutrition education</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Compassionate patient guidance and supportive navigation</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#861B4D] mt-1.5 shrink-0" />
                  <span>Social responsibility, empathy, and health stigma reduction</span>
                </div>
              </div>
            </div>

            {/* Verified Scope Note */}
            <div className="text-xs text-[#7E6070] italic bg-[#F8E5EC]/60 p-4 rounded-2xl border border-[#F0C9D9] flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#861B4D] shrink-0" />
              <span>
                <strong>Professional Standard:</strong> All information presented in this ePortfolio reflects verified community service and educational engagement. Margaret performs supportive and educational functions within verified ethical boundaries.
              </span>
            </div>
          </div>

          {/* Right Column: 4 Key Pillars of Impact */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#861B4D] text-[#FCF9F6] rounded-3xl p-6 sm:p-8 shadow-xl shadow-[#861B4D]/15 space-y-6 border border-[#6D143D]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#C9A24A]">
                  Core Service Identity
                </span>
                <h3 className="text-2xl font-serif font-bold mt-1 text-[#FCF9F6]">
                  Why Community Service?
                </h3>
                <p className="text-xs text-[#F8E5EC]/90 mt-2 leading-relaxed">
                  Community health is about meeting people where they live, understanding their daily realities, and sharing actionable health knowledge with warmth, dignity, and respect.
                </p>
              </div>

              <div className="space-y-3.5 pt-2 border-t border-[#F8E5EC]/20">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#C9A24A] shrink-0 mt-0.5">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#FCF9F6]">Classroom to Community</h4>
                    <p className="text-[11px] text-[#F8E5EC]/80">Translating theoretical concepts into sustainable health habits.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#C9A24A] shrink-0 mt-0.5">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#FCF9F6]">Health Education</h4>
                    <p className="text-[11px] text-[#F8E5EC]/80">Proactive lessons in hygiene, nutrition, and disease prevention.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#C9A24A] shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#FCF9F6]">Frontline Worker Relief</h4>
                    <p className="text-[11px] text-[#F8E5EC]/80">Assisting patient flow, guidance, and non-clinical reassurance.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#C9A24A] shrink-0 mt-0.5">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#FCF9F6]">Empathy & Respect</h4>
                    <p className="text-[11px] text-[#F8E5EC]/80">Dismantling stigma, overcoming poverty barriers, and honoring culture.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-[#F8E5EC]/20">
                <a
                  href="#purposes"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] hover:bg-[#F3D5E2] transition shadow-xs"
                >
                  <span>Explore the 5 Purpose Pillars</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#861B4D]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
