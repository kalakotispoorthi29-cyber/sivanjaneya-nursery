import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, PlusCircle, Trash2, ImageIcon } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';
import ImageUpload from '../../components/ImageUpload';
import { createPortal } from 'react-dom';
import { TableSkeleton, Shimmer } from '../../components/SkeletonLoader';

const GalleryManagement = () => {
  const { gallery, loading, addGalleryMedia, deleteGalleryMedia } = useNursery();

  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryFilterCategory, setGalleryFilterCategory] = useState('All');
  
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    url: '',
    type: 'image',
    category: 'Nursery Collection'
  });

  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    try {
      await addGalleryMedia(galleryForm);
      setShowGalleryModal(false);
      setGalleryForm({
        url: '',
        type: 'image',
        category: 'Nursery Collection'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredGallery = useMemo(() => {
    if (!gallery) return [];
    return gallery.filter(item => {
      const matchSearch = item.album?.toLowerCase().includes(gallerySearch.toLowerCase()) || 
                          item.category?.toLowerCase().includes(gallerySearch.toLowerCase());
      const matchCat = galleryFilterCategory === 'All' || item.category === galleryFilterCategory;
      return matchSearch && matchCat;
    });
  }, [gallery, gallerySearch, galleryFilterCategory]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-primary-500" />
            Gallery Media Albums
          </h2>
          <div className="relative w-full sm:w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search gallery..."
              value={gallerySearch}
              onChange={(e) => setGallerySearch(e.target.value)}
              className="w-full pl-7 pr-3 py-1 bg-gray-50 dark:bg-[#020a05]/50 border border-gray-200 dark:border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-gray-900 dark:text-white"
            />
          </div>
          <select
            value={galleryFilterCategory}
            onChange={(e) => setGalleryFilterCategory(e.target.value)}
            className="px-2.5 py-1 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-xs font-bold text-gray-900 dark:text-white cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Nursery Collection">Nursery Collection</option>
            <option value="Premium Trees">Premium Trees</option>
            <option value="Bonsai Collection">Bonsai Collection</option>
            <option value="Landscaping Projects">Landscaping Projects</option>
            <option value="Events & Recognition">Events & Recognition</option>
          </select>
        </div>

        <button
          onClick={() => setShowGalleryModal(true)}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Media File</span>
        </button>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="group relative rounded-xl overflow-hidden border border-gray-200 dark:border-green-955/20 bg-gray-100 dark:bg-green-955/10 aspect-square">
              <Shimmer className="w-full h-full" />
            </div>
          ))}
        </div>
      ) : filteredGallery.length === 0 ? (
        <p className="text-xs text-gray-500 py-12 text-center">No images found in this category.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredGallery.map(item => (
            <div key={item.id} className="group relative rounded-xl overflow-hidden border border-gray-200 dark:border-green-950/20 bg-gray-100 dark:bg-green-950/10 aspect-square flex items-center justify-center">
              <img 
                src={item.url} 
                alt={item.album || item.category}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 text-left">
                <span className="text-[8px] bg-green-900 px-1.5 py-0.5 rounded text-white font-extrabold self-start">{item.category}</span>
                <div className="flex justify-between items-center w-full">
                  <span className="text-[10px] text-gray-300 font-bold truncate pr-2">{item.album || item.category}</span>
                  <button
                    onClick={async () => {
                      if (window.confirm("Delete this gallery media?")) {
                        await deleteGalleryMedia(item.id);
                      }
                    }}
                    className="p-1 bg-red-600 hover:bg-red-750 text-white rounded-lg cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD GALLERY MODAL */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {showGalleryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGalleryModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-white dark:bg-[#081b10] border border-gray-200 dark:border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 space-y-4 text-left"
            >
              <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white">Add Gallery Media File</h3>
              <form onSubmit={handleGallerySubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Media Image Upload</label>
                  <ImageUpload 
                    images={galleryForm.url}
                    onChange={(url) => setGalleryForm(prev => ({ ...prev, url }))}
                    multiple={false}
                    folder="gallery"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Media Type</label>
                    <select
                      value={galleryForm.type}
                      onChange={(e) => setGalleryForm(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Category Tag</label>
                    <select
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="Nursery Collection">Nursery Collection</option>
                      <option value="Premium Trees">Premium Trees</option>
                      <option value="Bonsai Collection">Bonsai Collection</option>
                      <option value="Landscaping Projects">Landscaping Projects</option>
                      <option value="Events & Recognition">Events & Recognition</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowGalleryModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 dark:bg-green-950 dark:border-green-800 dark:hover:bg-green-900/50 dark:text-gray-300 rounded-xl font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Media
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </motion.div>
  );
};

export default GalleryManagement;
