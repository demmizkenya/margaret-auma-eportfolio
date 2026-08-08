import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectItem } from '../types';
import { FolderHeart, Calendar, MapPin, CheckCircle, ExternalLink, Plus, Eye, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ProjectsSection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const publishedProjects = (data.projects || []).filter((p) => p.isPublished);
  const hasProjects = publishedProjects.length > 0;

  const categories = ['All', ...Array.from(new Set(publishedProjects.map((p) => p.category)))];

  const filteredProjects =
    activeCategory === 'All'
      ? publishedProjects
      : publishedProjects.filter((p) => p.category === activeCategory);

  if (!hasProjects && !data.settings.showProjectsSection && !isAdminAuthenticated) {
    return null;
  }

  return (
    <section id="projects" className="py-24 bg-white border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14 text-left">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <FolderHeart className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Community Initiatives</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
              Projects & Community Activities
            </h2>
            <p className="text-base text-[#4A2E3D] leading-relaxed">
              Published grassroots outreach, health-awareness campaigns, and community hygiene initiatives.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Project in CMS</span>
            </button>
          )}
        </div>

        {hasProjects ? (
          <div className="space-y-8 text-left">
            {/* Category Filter */}
            {categories.length > 2 && (
              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeCategory === cat
                        ? 'bg-[#861B4D] text-[#FCF9F6] shadow-xs'
                        : 'bg-[#F8E5EC] text-[#861B4D] hover:bg-[#F3D5E2]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-6 hover:bg-white hover:border-[#861B4D]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#7E6070]">
                      <span className="px-2.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] font-bold border border-[#F0C9D9]">
                        {project.category || 'Outreach'}
                      </span>
                      <span>{project.date}</span>
                    </div>

                    <h3 className="text-lg font-serif font-bold text-[#2D1522] leading-snug">
                      {project.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-[#4A2E3D] line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    {project.location && (
                      <div className="flex items-center gap-1.5 text-xs text-[#7E6070]">
                        <MapPin className="w-3.5 h-3.5 text-[#861B4D]" />
                        <span>{project.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F0C9D9] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#861B4D]">
                      Role: {project.role || 'Contributor'}
                    </span>
                    <button
                      onClick={() => setSelectedProject(project)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#2D1522] hover:text-[#861B4D] transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Details</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-[#FCF9F6] border border-[#F0C9D9] rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center mx-auto">
              <FolderHeart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-serif font-bold text-[#2D1522]">
              Community Health Projects to be Published
            </h3>
            <p className="text-xs sm:text-sm text-[#4A2E3D] leading-relaxed">
              No fictitious projects are generated. When verified community initiatives, health dialogues, or outreach campaigns are logged in the CMS, they will appear dynamically here.
            </p>
          </div>
        )}

        {/* Project Details Modal */}
        <AnimatePresence>
          {selectedProject && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D1522]/60 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl relative border border-[#F0C9D9]"
              >
                <button
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-5 right-5 p-2 rounded-xl text-[#7E6070] hover:text-[#2D1522] hover:bg-[#F8E5EC] transition"
                  aria-label="Close project modal"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="space-y-2 text-left">
                  <span className="px-3 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] text-xs font-bold border border-[#F0C9D9]">
                    {selectedProject.category}
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-[#2D1522]">
                    {selectedProject.title}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-[#7E6070] pt-1">
                    <span>Date: {selectedProject.date}</span>
                    <span>Location: {selectedProject.location}</span>
                    <span>Role: {selectedProject.role}</span>
                  </div>
                </div>

                <div className="text-sm text-[#4A2E3D] text-left">
                  <p className="leading-relaxed">{selectedProject.description}</p>
                </div>

                {selectedProject.objectives && selectedProject.objectives.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#F0C9D9] text-left">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#7E6070]">
                      Objectives
                    </h4>
                    <div className="space-y-1.5">
                      {selectedProject.objectives.map((obj, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#2D1522]">
                          <CheckCircle className="w-3.5 h-3.5 text-[#861B4D] shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedProject.outcomes && selectedProject.outcomes.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#F0C9D9] text-left">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#7E6070]">
                      Key Outcomes & Community Impact
                    </h4>
                    <div className="space-y-1.5">
                      {selectedProject.outcomes.map((out, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#2D1522]">
                          <Sparkles className="w-3.5 h-3.5 text-[#C9A24A] shrink-0 mt-0.5" />
                          <span>{out}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
