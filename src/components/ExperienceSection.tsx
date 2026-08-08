import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { Briefcase, Calendar, MapPin, CheckCircle2, Plus, Clock, ShieldCheck } from 'lucide-react';

export const ExperienceSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  const publishedExp = (data.experience || []).filter((e) => e.isPublished);
  const hasItems = publishedExp.length > 0;

  if (!hasItems && !data.settings.showExperienceSection && !isAdminAuthenticated) {
    return null;
  }

  return (
    <section id="experience" className="py-24 bg-[#FCF9F6] border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14 text-left">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Practical Exposure</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
              Experience & Practical Engagement
            </h2>
            <p className="text-base text-[#4A2E3D] leading-relaxed">
              Field exposure, community health support roles, and collaborative public initiatives.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Experience in CMS</span>
            </button>
          )}
        </div>

        {hasItems ? (
          <div className="space-y-6 text-left">
            {publishedExp.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F0C9D9] shadow-xs hover:shadow-md transition space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F0C9D9]/70">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-[#2D1522]">{item.position}</h3>
                    <p className="text-sm font-bold text-[#861B4D]">{item.organization}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#7E6070] font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#C9A24A]" />
                      {item.startDate} – {item.current ? 'Present' : item.endDate}
                    </span>
                    {item.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#861B4D]" />
                        {item.location}
                      </span>
                    )}
                  </div>
                </div>

                {item.description && (
                  <p className="text-sm text-[#4A2E3D] leading-relaxed">{item.description}</p>
                )}

                {item.responsibilities && item.responsibilities.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#7E6070]">
                      Key Responsibilities & Scope:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.responsibilities.map((resp, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#4A2E3D]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#861B4D] shrink-0 mt-0.5" />
                          <span>{resp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#F0C9D9] rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2D1522]">
              Verified Experience Details to be Added
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
              In accordance with our strict truthfulness guidelines, no employers, clinics, or hospital affiliations are fabricated. Verified roles will be displayed once entered by the administrator.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
