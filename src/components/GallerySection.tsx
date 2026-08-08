import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { GalleryItem } from '../types';
import { Image as ImageIcon, Plus, Eye, X, ChevronLeft, ChevronRight, Tag, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const GallerySection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const publishedGallery = (data.gallery || []).filter((g) => g.isPublished);

  const categories = [
    'All',
    ...Array.from(new Set(publishedGallery.map((g) => g.category || 'Community Activity')))
  ];

  const filteredImages =
    activeCategory === 'All'
      ? publishedGallery
      : publishedGallery.filter((g) => g.category === activeCategory);

  const handleNext = () => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex((img) => img.id === selectedImage.id);
    const nextIndex = (currentIndex + 1) % filteredImages.length;
    setSelectedImage(filteredImages[nextIndex]);
  };

  const handlePrev = () => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex((img) => img.id === selectedImage.id);
    const prevIndex = (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    setSelectedImage(filteredImages[prevIndex]);
  };

  return (
    <section id="gallery" className="py-24 bg-[#FCF9F6] border-b border-[#F0C9D9]/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14 text-left">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <ImageIcon className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Visual Gallery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1522] tracking-tight">
              Community Health Media Showcase
            </h2>
            <p className="text-base text-[#4A2E3D] leading-relaxed">
              Photographic documentation of health education sessions, community outreach, and hygiene advocacy.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#861B4D] bg-[#F8E5EC] border border-[#F0C9D9] hover:bg-[#F3D5E2] transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Manage & Upload Photos in CMS</span>
            </button>
          )}
        </div>

        {/* Category Filters */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeCategory === cat
                    ? 'bg-[#861B4D] text-[#FCF9F6] shadow-xs'
                    : 'bg-white text-[#4A2E3D] hover:bg-[#F8E5EC] border border-[#F0C9D9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {filteredImages.map((img) => (
            <div
              key={img.id}
              onClick={() => setSelectedImage(img)}
              className="group relative bg-white rounded-3xl overflow-hidden border border-[#F0C9D9] shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              {/* Image Thumbnail */}
              <div className="relative aspect-4/3 overflow-hidden bg-[#F8E5EC]">
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D1522]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="inline-flex items-center gap-1 text-xs text-[#FCF9F6] font-bold">
                    <Eye className="w-3.5 h-3.5 text-[#C9A24A]" /> Full View
                  </span>
                </div>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#861B4D] text-[10px] font-bold border border-[#F0C9D9]">
                  {img.category}
                </span>
              </div>

              {/* Caption Card */}
              <div className="p-4 space-y-1">
                <h3 className="text-sm font-serif font-bold text-[#2D1522] line-clamp-1 group-hover:text-[#861B4D] transition">
                  {img.title}
                </h3>
                <p className="text-xs text-[#7E6070] line-clamp-2 leading-relaxed">
                  {img.caption}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Fullscreen Lightbox Modal */}
        <AnimatePresence>
          {selectedImage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D1522]/90 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative bg-[#2D1522] text-[#FCF9F6] rounded-3xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col border border-[#6D143D] shadow-2xl"
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                  aria-label="Close image modal"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Main Large Image */}
                <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] max-h-[60vh] overflow-hidden">
                  <img
                    src={selectedImage.imageUrl}
                    alt={selectedImage.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[60vh] max-w-full object-contain"
                  />

                  {/* Navigation Arrows */}
                  {filteredImages.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrev();
                        }}
                        className="absolute left-4 p-2 rounded-full bg-black/60 text-white hover:bg-[#861B4D] transition"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNext();
                        }}
                        className="absolute right-4 p-2 rounded-full bg-black/60 text-white hover:bg-[#861B4D] transition"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>

                {/* Details Footer */}
                <div className="p-6 bg-[#381B2A] border-t border-[#6D143D] space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#861B4D] text-[#F8E5EC] border border-[#C9A24A]/40 text-xs font-bold">
                      {selectedImage.category}
                    </span>
                    <span className="text-xs text-[#F8E5EC]/70">{selectedImage.date}</span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white">{selectedImage.title}</h3>
                  <p className="text-sm text-[#F8E5EC]/90 leading-relaxed">{selectedImage.caption}</p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
