import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { CheckCircle, ShieldCheck, Heart, Sparkles, HandHeart, Award } from 'lucide-react';

export const SkillsSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-5 h-5" />;
      case 'Heart':
        return <Heart className="w-5 h-5" />;
      case 'ShieldCheck':
        return <ShieldCheck className="w-5 h-5" />;
      case 'HandHeart':
      default:
        return <HandHeart className="w-5 h-5" />;
    }
  };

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
              <div className="space-y-4">
                {/* Category Header */}
                <div className="flex items-center gap-3.5 pb-4 border-b border-[#F0C9D9]/70">
                  <div className="w-11 h-11 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center font-bold shrink-0">
                    {getCategoryIcon(category.iconName)}
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#2D1522]">
                      {category.title}
                    </h3>
                    <p className="text-xs text-[#7E6070] line-clamp-1">
                      {category.description}
                    </p>
                  </div>
                </div>

                {/* Skills Badges and Details */}
                <div className="space-y-3">
                  {category.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3.5 rounded-2xl bg-[#FCF9F6] hover:bg-[#F8E5EC]/60 border border-[#F0C9D9] transition space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#2D1522] flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-[#861B4D]" />
                          {skill.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-[10px] font-bold">
                          Verified
                        </span>
                      </div>
                      {skill.description && (
                        <p className="text-xs text-[#4A2E3D] pl-4 leading-relaxed">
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
