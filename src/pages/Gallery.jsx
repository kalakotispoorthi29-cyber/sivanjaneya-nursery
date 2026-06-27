import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNursery } from '../context/NurseryContext';
import { GallerySkeleton } from '../components/SkeletonLoader';

const Gallery = () => {
  const { gallery, loading } = useNursery();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeImageIndex, setActiveImageIndex] = useState(null);

  const categories = [
    'All',
    'Nursery Collection',
    'Premium Trees',
    'Bonsai Collection',
    'Landscaping Projects',
    'Events & Recognition'
  ];

  // Map database gallery items to the component structure
  const displayImages = gallery.map((item, idx) => ({
    id: item.id || `g_${idx}`,
    src: item.url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600',
    title: item.category || 'Nursery Collection Item',
    category: item.category || 'Nursery Collection',
    spanClass: idx % 3 === 0 ? 'masonry-item-tall' : idx % 4 === 0 ? 'masonry-item-wide' : ''
  }));

  const filteredImages = selectedCategory === 'All' 
    ? displayImages 
    : displayImages.filter(img => img.category === selectedCategory);

  const openLightbox = (id) => {
    const index = displayImages.findIndex(img => img.id === id);
    setActiveImageIndex(index);
  };

  const closeLightbox = () => {
    setActiveImageIndex(null);
  };

  const navigateLightbox = (direction) => {
    if (activeImageIndex === null || displayImages.length === 0) return;
    let nextIndex = activeImageIndex + direction;
    if (nextIndex < 0) nextIndex = displayImages.length - 1;
    if (nextIndex >= displayImages.length) nextIndex = 0;
    setActiveImageIndex(nextIndex);
  };

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-10 text-left max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Visual Tour
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Green Gallery
          </h1>
          <p className="text-sm text-gray-550 dark:text-gray-400 leading-relaxed font-medium">
            Explore glimpses of our nursery grounds in Kadiyam, showcasing premium plant varieties, greenhouse setups, soil preparation fields, and nationwide dispatch logistics.
          </p>
        </div>

        {/* Categories Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-8 justify-start">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md scale-102'
                  : 'bg-white dark:bg-[#020a05]/50 text-gray-650 dark:text-gray-300 border-gray-200 dark:border-green-950/40 hover:border-primary-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        {loading ? (
          <GallerySkeleton />
        ) : filteredImages.length === 0 ? (
          <p className="text-xs text-gray-500 py-12 text-center">No images found in this category.</p>
        ) : (
          <motion.div 
            layout
            className="masonry-grid"
          >
            <AnimatePresence mode="popLayout">
              {filteredImages.map((img) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4 }}
                  key={img.id}
                  onClick={() => openLightbox(img.id)}
                  className={`relative group rounded-3xl overflow-hidden shadow-sm hover:shadow-md cursor-pointer border border-gray-200/50 dark:border-green-950/20 bg-gray-100 dark:bg-gray-900 ${img.spanClass}`}
                >
                  <img
                    src={img.src}
                    alt={img.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                  
                  {/* Overlay details */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-left text-white">
                    <ZoomIn className="w-5 h-5 text-primary-400 mb-1.5" />
                    <h3 className="font-serif font-bold text-base">{img.title}</h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-primary-350">{img.category}</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Lightbox Modal */}
        <AnimatePresence>
          {activeImageIndex !== null && displayImages[activeImageIndex] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            >
              {/* Close Button */}
              <button
                onClick={closeLightbox}
                className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50 cursor-pointer"
                aria-label="Close Lightbox"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Navigation Left */}
              <button
                onClick={() => navigateLightbox(-1)}
                className="absolute left-4 p-2 sm:p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50 cursor-pointer"
                aria-label="Previous Image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Lightbox Content */}
              <motion.div
                key={activeImageIndex}
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                transition={{ duration: 0.3 }}
                className="relative max-w-4xl max-h-[85vh] w-full flex flex-col items-center"
              >
                <img
                  src={displayImages[activeImageIndex].src}
                  alt={displayImages[activeImageIndex].title}
                  className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl"
                />
                <div className="text-center text-white mt-4 space-y-0.5">
                  <h2 className="font-serif font-bold text-lg sm:text-xl">
                    {displayImages[activeImageIndex].title}
                  </h2>
                  <span className="text-xs uppercase font-bold text-primary-400 tracking-wider">
                    {displayImages[activeImageIndex].category}
                  </span>
                </div>
              </motion.div>

              {/* Navigation Right */}
              <button
                onClick={() => navigateLightbox(1)}
                className="absolute right-4 p-2 sm:p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-50 cursor-pointer"
                aria-label="Next Image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Gallery;

