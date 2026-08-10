import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { CheckCircle, ShieldCheck } from 'lucide-react';

export const SkillsSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  return (
    <section id="skills" className="py-24 bg-[#FCF9F6] border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 space-y-3 text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
            <CheckCircle className="w-3.5 h-3.5 text-[#C9A24A]" />
            <span>Verified Core Competencies</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
            Skills & Service Competencies
          </h2>
          <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
            Grouped competency areas derived directly from verified community health purposes and practical public health activities.
          </p>
        </div>

        {/* Competency Group Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
          {data.skillCategories.map((category) => (
            <div
              key={category.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F0C9D9] shadow-sm hover:shadow-md transition-shadow duration-200 space-y-6 flex flex-col justify-between"
            >
              <div className="space-y-5">
                {/* Category Header - Clean Text-First Editorial Layout */}
                <div className="pb-5 border-b border-[#F0C9D9]/80 space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1522] tracking-tight">
                    {category.title}
                  </h3>
                  {category.description && (
                    <p className="text-sm text-[#4A2E3D] leading-relaxed font-normal">
                      {category.description}
                    </p>
                  )}
                </div>

                {/* Skills Badges and Details */}
                <div className="space-y-3">
                  {category.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3.5 sm:p-4 rounded-2xl bg-[#FCF9F6] hover:bg-[#F8E5EC]/50 border border-[#F0C9D9] transition-colors duration-150 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm sm:text-base font-bold text-[#2D1522] flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#861B4D] shrink-0" />
                          {skill.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-[10px] font-bold uppercase tracking-wider shrink-0">
                          Verified
                        </span>
                      </div>
                      {skill.description && (
                        <p className="text-xs sm:text-sm text-[#4A2E3D] pl-4 leading-relaxed font-normal">
                          {skill.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Competency Footer */}
              <div className="pt-4 border-t border-[#F0C9D9]/70 flex items-center justify-between text-xs text-[#7E6070]">
                <span>Practiced in community settings</span>
                <span className="text-[#861B4D] font-bold">{category.skills.length} Competencies</span>
              </div>
            </div>
          ))}
        </div>

        {/* Notice on Non-Fabrication of Percentages */}
        <div className="mt-12 p-5 rounded-3xl bg-white border border-[#F0C9D9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4A2E3D] text-left">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#861B4D] shrink-0" />
            <p>
              <strong>Ethical Assessment Standard:</strong> Skills are presented as qualitative competency domains based on verified practical community tasks without arbitrary numerical percentages.
            </p>
          </div>
          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#F8E5EC] text-[#861B4D] font-bold border border-[#F0C9D9] hover:bg-[#F3D5E2] text-xs shrink-0"
            >
              Edit Skills in CMS
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
