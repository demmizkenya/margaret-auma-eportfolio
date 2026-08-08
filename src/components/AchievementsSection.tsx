import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Award, Sparkles, Plus, Clock, ShieldCheck } from 'lucide-react';

export const AchievementsSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  const publishedAchievements = (data.achievements || []).filter((a) => a.isPublished);
  const hasItems = publishedAchievements.length > 0;

  if (!hasItems && !data.settings.showAchievementsSection && !isAdminAuthenticated) {
    return null;
  }

  return (
    <section id="achievements" className="py-24 bg-white border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14 text-left">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Verified Milestones</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
              Achievements & Recognitions
            </h2>
            <p className="text-base text-[#4A2E3D] leading-relaxed">
              Official recognitions, community milestones, and public health service acknowledgments.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Achievement in CMS</span>
            </button>
          )}
        </div>

        {hasItems ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {publishedAchievements.map((item) => (
              <div
                key={item.id}
                className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-6 hover:bg-white hover:border-[#861B4D]/40 hover:shadow-md transition space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#7E6070]">
                  <span className="font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] px-2.5 py-0.5 rounded-full">
                    {item.category || 'Recognition'}
                  </span>
                  <span>{item.date}</span>
                </div>
                <h3 className="text-lg font-serif font-bold text-[#2D1522]">{item.title}</h3>
                <p className="text-xs font-bold text-[#861B4D]">Issued by: {item.issuer}</p>
                <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2D1522]">
              Verified Achievements to be Published
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
              No simulated awards or statistics are introduced. Genuine recognitions and certificates will be displayed here once officially added by the administrator.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
