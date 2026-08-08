import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { PurposePillar } from '../types';
import { GraduationCap, HeartPulse, Users, TrendingUp, ShieldCheck, CheckCircle2, ChevronRight, Sparkles, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const PurposesSection: React.FC = () => {
  const { data } = usePortfolio();
  const [selectedPillarId, setSelectedPillarId] = useState<string>(data.purposes[0]?.id || 'purpose-1');

  const selectedPillar = data.purposes.find((p) => p.id === selectedPillarId) || data.purposes[0];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      case 'HeartPulse':
        return <HeartPulse className="w-5 h-5" />;
      case 'Users':
        return <Users className="w-5 h-5" />;
      case 'TrendingUp':
        return <TrendingUp className="w-5 h-5" />;
      case 'ShieldCheck':
      default:
        return <ShieldCheck className="w-5 h-5" />;
    }
  };

  return (
    <section id="purposes" className="py-24 bg-[#FCF9F6] border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-left max-w-3xl mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <Heart className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Foundational Purpose Pillars</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
            Why Community Health Service Matters
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            Margaret Auma's service is structured upon five interrelated purposes designed to elevate community health, relieve health workers, and foster deep social responsibility.
          </p>
        </div>

        {/* Editorial Layout: Interactive 5-Pillar Navigator & Deep-Dive View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 5 Pillars List */}
          <div className="lg:col-span-5 space-y-3">
            {data.purposes.map((pillar) => {
              const isSelected = pillar.id === selectedPillar?.id;
              return (
                <button
                  key={pillar.id}
                  onClick={() => setSelectedPillarId(pillar.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start gap-4 ${
                    isSelected
                      ? 'bg-white border-[#861B4D] shadow-md shadow-[#861B4D]/10 ring-2 ring-[#861B4D]/20'
                      : 'bg-white/70 border-[#F0C9D9] hover:bg-white hover:border-[#861B4D]/40'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition ${
                      isSelected
                        ? 'bg-[#861B4D] text-[#FCF9F6] shadow-xs'
                        : 'bg-[#F8E5EC] text-[#861B4D]'
                    }`}
                  >
                    {pillar.number}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3
                        className={`text-sm sm:text-base font-bold transition ${
                          isSelected ? 'text-[#861B4D]' : 'text-[#2D1522]'
                        }`}
                      >
                        {pillar.title}
                      </h3>
                      <ChevronRight
                        className={`w-4 h-4 transition ${
                          isSelected ? 'text-[#861B4D] translate-x-0.5' : 'text-[#7E6070]'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-[#4A2E3D] mt-1 line-clamp-2 leading-relaxed">
                      {pillar.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Refined Editorial Deep-Dive Card */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {selectedPillar && (
                <motion.div
                  key={selectedPillar.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-[#F0C9D9] shadow-xl shadow-[#861B4D]/5 space-y-8"
                >
                  {/* Card Header with Pillar Number & Icon */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F0C9D9]/70">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center shadow-2xs">
                        {getIcon(selectedPillar.iconName)}
                      </div>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#861B4D]">
                          Pillar 0{selectedPillar.number} of 05
                        </span>
                        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1522]">
                          {selectedPillar.title}
                        </h3>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] text-xs font-bold border border-[#F0C9D9]">
                      Authoritative Core Purpose
                    </span>
                  </div>

                  {/* Editorial Description */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#7E6070]">
                      Core Intent & Rationale
                    </h4>
                    <p className="text-base sm:text-lg text-[#2D1522] leading-relaxed font-normal">
                      {selectedPillar.description}
                    </p>
                  </div>

                  {/* Key Action Points & Implementation */}
                  <div className="space-y-4 pt-4 border-t border-[#F0C9D9]/70">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-[#7E6070] flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#C9A24A]" />
                      Key Community Applications & Focus
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {selectedPillar.keyPoints.map((point, idx) => (
                        <div
                          key={idx}
                          className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-2xl p-4 flex items-start gap-3"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#861B4D] shrink-0 mt-0.5" />
                          <span className="text-xs sm:text-sm text-[#2D1522] leading-snug font-medium">
                            {point}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Purpose Footer Note */}
                  <div className="pt-4 border-t border-[#F0C9D9]/70 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7E6070]">
                    <span>Part of Margaret Auma's Community Health Service framework</span>
                    <a
                      href="#community-service"
                      className="text-[#861B4D] hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <span>View Community Service Execution</span>
                      <ChevronRight className="w-3 h-3 text-[#C9A24A]" />
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
