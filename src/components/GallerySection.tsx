import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { GalleryItem } from '../types';
import { Image as ImageIcon, Plus, Eye, X, ChevronLeft, ChevronRight, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const GallerySection: React.FC = () => {
  const { data, setIsAdminModalOpen, isAdminAuthenticated } = usePortfolio();
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const publishedGallery = (data.gallery || []).filter((g) => g.isPublished);

  // If no photos and not admin and settings don't mandate showing, we can keep it clean
  if (publishedGallery.length === 0 && !isAdminAuthenticated && !data.settings.showGallerySection) {
    return null;
  }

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
    <section id="gallery" className="py-20 md:py-28 bg-[#FCF9F6] border-b border-[#F0C9D9]/80 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] text-xs font-bold uppercase tracking-wider">
              <ImageIcon className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>Visual Gallery</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#2D1522] tracking-tight">
              Community Health Media Showcase
            </h2>
            <p className="text-base sm:text-lg text-[#4A2E3D] leading-relaxed font-normal">
              Direct photographic documentation of grassroots health education sessions, community dialogues, and hygiene advocacy.
            </p>
          </div>

          {isAdminAuthenticated && (
            <button
              onClick={() => setIsAdminModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#FCF9F6] bg-[#861B4D] hover:bg-[#6D143D] transition shrink-0 shadow-sm"
            >
              <Plus className="w-4 h-4 text-[#C9A24A]" />
              <span>Add / Upload Photos</span>
            </button>
          )}
        </div>

        {/* Category Filters (Only when there are photos) */}
        {publishedGallery.length > 0 && categories.length > 2 && (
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

        {/* Gallery Grid or Clean Empty State */}
        {publishedGallery.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
        ) : (
          /* Graceful Empty State Card (No Stock Photos) */
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#F0C9D9] text-center space-y-4 max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-[#F8E5EC] text-[#861B4D] border border-[#F0C9D9] flex items-center justify-center mx-auto">
              <ImageIcon className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-serif font-bold text-[#2D1522]">
                Media Gallery Ready
              </h3>
              <p className="text-xs sm:text-sm text-[#7E6070] leading-relaxed">
                Photos from community health education forums, household visits, and hygiene outreach will appear here once uploaded via the CMS administrator panel.
              </p>
            </div>
            {isAdminAuthenticated && (
              <button
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-[#FCF9F6] bg-[#861B4D] hover:bg-[#6D143D] transition active:scale-95 shadow-sm"
              >
                <Upload className="w-4 h-4 text-[#C9A24A]" />
                <span>Upload Photos From Phone / Device</span>
              </button>
            )}
          </div>
        )}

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
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-6 h-6" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNext();
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-6 h-6" />
                      </button>
                    </>
                  )}
                </div>

                {/* Caption Bar */}
                <div className="p-6 bg-[#2D1522] border-t border-white/10 text-left space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#C9A24A]">
                      {selectedImage.category}
                    </span>
                    <span className="text-xs text-white/60">{selectedImage.date}</span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-white">{selectedImage.title}</h3>
                  <p className="text-xs text-white/80 leading-relaxed">{selectedImage.caption}</p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
