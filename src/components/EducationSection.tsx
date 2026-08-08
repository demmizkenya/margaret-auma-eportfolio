import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { GraduationCap, Calendar, Plus, Clock, ShieldCheck } from 'lucide-react';

export const EducationSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();

  const publishedEducation = (data.education || []).filter((e) => e.isPublished);
  const hasItems = publishedEducation.length > 0;

  return (
    <section id="education" className="py-24 bg-white border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14 text-left">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Academic Background</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
              Education & Academic Foundations
            </h2>
            <p className="text-base text-[#4A2E3D] leading-relaxed">
              Academic and theoretical health foundations guiding community-level application and practical service.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Manage Education in CMS</span>
            </button>
          )}
        </div>

        {/* Timeline or Tasteful Verified Status */}
        {hasItems ? (
          <div className="relative border-l-2 border-[#861B4D]/30 ml-4 md:ml-8 space-y-8 pl-6 sm:pl-8 text-left">
            {publishedEducation.map((item) => (
              <div key={item.id} className="relative group">
                {/* Timeline Dot */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-6 h-6 rounded-full bg-white border-4 border-[#861B4D] group-hover:scale-110 transition" />

                <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-6 sm:p-7 hover:bg-white hover:border-[#861B4D]/40 hover:shadow-md transition space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-serif font-bold text-[#2D1522]">
                      {item.programme || item.qualification}
                    </h3>
                    <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] text-xs font-bold border border-[#F0C9D9]">
                      <Calendar className="w-3.5 h-3.5 text-[#C9A24A]" />
                      {item.startYear} – {item.completionYear || 'Present'}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-[#861B4D]">
                    {item.institution} {item.field && `• ${item.field}`}
                  </div>

                  {item.description && (
                    <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Dignified, Tasteful "To be updated" Container */
          <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center mx-auto shadow-2xs">
              <Clock className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-serif font-bold text-[#2D1522]">
                Education Details to be Updated
              </h3>
              <p className="text-sm text-[#4A2E3D] leading-relaxed">
                In strict adherence to truthfulness standards, verified academic institutions, course details, and graduation years will appear here once officially entered and published via the Administrator CMS.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-2 text-xs text-[#7E6070]">
              <ShieldCheck className="w-4 h-4 text-[#861B4D]" />
              <span>Zero unverified qualifications or invented credentials.</span>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Verified Education via CMS</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
