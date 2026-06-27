import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, PlusCircle, Edit, Trash2, Star, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNursery } from '../../context/NurseryContext';
import ImageUpload from '../../components/ImageUpload';
import { createPortal } from 'react-dom';
import { TableSkeleton } from '../../components/SkeletonLoader';

const ReviewsManagement = () => {
  const { 
    reviews, loading, plants, addReview, updateReview, 
    approveReview, hideReview, toggleFeatureReview, deleteReview 
  } = useNursery();

  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewFilterStatus, setReviewFilterStatus] = useState('All');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [activeReviewImage, setActiveReviewImage] = useState(null);

  const [reviewForm, setReviewForm] = useState({
    name: '', location: '', rating: 5, comment: '', image: '', status: 'approved', featured: false, plantId: ''
  });

  const handleOpenAddReview = () => {
    setEditingReview(null);
    setReviewForm({
      name: '', location: '', rating: 5, comment: '', image: '', status: 'approved', featured: false, plantId: ''
    });
    setShowReviewModal(true);
  };

  const handleOpenEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      name: review.name || '',
      location: review.location || '',
      rating: review.rating || 5,
      comment: review.comment || '',
      image: review.image || '',
      status: review.status || 'approved',
      featured: review.featured || false,
      plantId: review.plantId || ''
    });
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReview) {
        await updateReview(editingReview.id, reviewForm);
      } else {
        await addReview(reviewForm);
      }
      setShowReviewModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredReviews = useMemo(() => {
    if (!reviews) return [];
    return reviews.filter(r => {
      const matchSearch = r.name?.toLowerCase().includes(reviewSearch.toLowerCase()) || 
                          r.comment?.toLowerCase().includes(reviewSearch.toLowerCase());
      const matchStatus = reviewFilterStatus === 'All' || r.status?.toLowerCase() === reviewFilterStatus.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [reviews, reviewSearch, reviewFilterStatus]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
            <Star className="w-5 h-5 text-primary-500" />
            Reviews & Testimonials Moderation
          </h2>
        </div>

        <button
          onClick={handleOpenAddReview}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={reviewSearch}
            onChange={(e) => setReviewSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#020a05]/50 border border-gray-200 dark:border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-gray-900 dark:text-white"
          />
        </div>
        
        {/* Status filters */}
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Approved', 'Hidden'].map(status => (
            <button
              key={status}
              onClick={() => setReviewFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                reviewFilterStatus === status
                  ? 'bg-primary-600 text-white border-primary-500 shadow-sm'
                  : 'bg-gray-100 dark:bg-green-950/10 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-green-900/30 hover:border-gray-300 dark:hover:border-green-800'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="p-4 bg-gray-50 dark:bg-[#26272B] border border-gray-200 dark:border-green-955/20 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-2 w-2/3">
                <div className="flex gap-2">
                  <div className="h-4 w-12 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                  <div className="h-4 w-20 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                </div>
                <div className="h-5 w-48 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-4 w-32 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-4 w-full bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
              </div>
              <div className="flex gap-2 shrink-0">
                <div className="h-8 w-16 bg-gray-300 dark:bg-gray-700 rounded-lg animate-shimmer" />
                <div className="h-8 w-16 bg-gray-300 dark:bg-gray-700 rounded-lg animate-shimmer" />
              </div>
            </div>
          ))
        ) : filteredReviews.length === 0 ? (
          <p className="text-xs text-gray-500 py-12 text-center">No reviews match the selected filters.</p>
        ) : (
          filteredReviews.map(review => {
            const plant = plants.find(p => p.id === review.plantId);
            return (
              <div 
                key={review.id} 
                className="p-4 bg-gray-50 dark:bg-[#020a05]/45 border border-gray-200 dark:border-green-950/20 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs sm:text-sm font-semibold"
              >
                <div className="space-y-1 max-w-xl text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${
                      review.status === 'approved' 
                        ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                        : review.status === 'pending'
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse'
                          : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                    }`}>
                      {review.status}
                    </span>
                    {review.featured && (
                      <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        Featured Testimonial
                      </span>
                    )}
                    <span className="text-gray-450 text-[10px]">({review.date || 'Recent'})</span>
                  </div>
                  
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 flex-wrap">
                    {review.name}
                    {review.location && <span className="text-xs text-gray-400 font-semibold">({review.location})</span>}
                    {plant && (
                      <span className="text-xs text-gray-450 font-normal">
                        for <Link to={`/plants/${plant.id}`} className="text-primary-400 hover:underline">{plant.name}</Link>
                      </span>
                    )}
                  </h3>

                  {/* Star display */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-3.5 h-3.5 ${star <= review.rating ? 'text-amber-450 fill-amber-450' : 'text-gray-600'}`} 
                      />
                    ))}
                  </div>

                  <p className="text-gray-600 dark:text-gray-300 text-xs italic mt-1 font-normal">"{review.comment}"</p>
                  
                  {review.image && (
                    <div className="mt-2">
                      <img 
                        src={review.image} 
                        alt="Review attach" 
                        className="w-16 h-16 object-cover rounded-lg border border-green-950/30 cursor-pointer hover:border-primary-500 transition"
                        onClick={() => setActiveReviewImage(review.image)}
                      />
                    </div>
                  )}
                </div>

                {/* Control Actions */}
                <div className="flex flex-wrap gap-2 sm:self-center shrink-0 w-full sm:w-auto">
                  {review.status !== 'approved' && (
                    <button
                      onClick={() => approveReview(review.id)}
                      className="px-2.5 py-1.5 bg-emerald-600/25 border border-emerald-500/30 text-emerald-400 hover:text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                    >
                      Approve
                    </button>
                  )}
                  {review.status !== 'hidden' && (
                    <button
                      onClick={() => hideReview(review.id)}
                      className="px-2.5 py-1.5 bg-amber-600/10 border border-amber-500/20 text-amber-500 hover:text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                    >
                      Hide
                    </button>
                  )}
                  <button
                    onClick={() => toggleFeatureReview(review.id, !review.featured)}
                    className={`px-2.5 py-1.5 border text-[10px] font-extrabold rounded-lg cursor-pointer ${
                      review.featured
                        ? 'bg-purple-100 border-purple-200 text-purple-700 hover:bg-purple-200 dark:bg-purple-600/25 dark:border-purple-500/35 dark:text-purple-400 dark:hover:text-white'
                        : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200 dark:bg-green-950/30 dark:border-green-900/40 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    {review.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    onClick={() => handleOpenEditReview(review)}
                    className="p-1.5 bg-gray-100 border border-gray-200 text-primary-600 hover:bg-gray-200 dark:bg-green-950/30 dark:border-green-900/40 dark:text-primary-400 dark:hover:text-white rounded-lg cursor-pointer"
                    title="Edit review"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={async () => {
                      if (window.confirm("Are you sure you want to delete this review permanently?")) {
                        await deleteReview(review.id);
                      }
                    }}
                    className="p-1.5 bg-gray-100 border border-gray-200 text-red-600 hover:bg-gray-200 dark:bg-green-950/30 dark:border-green-900/40 dark:text-red-500 dark:hover:text-white rounded-lg cursor-pointer"
                    title="Delete review"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* REVIEW / TESTIMONIAL ADD / EDIT MODAL */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReviewModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-[#081b10] border border-gray-200 dark:border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 text-left space-y-4 custom-scrollbar"
            >
              <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white">
                {editingReview ? 'Edit Review / Testimonial' : 'Add New Testimonial'}
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Reviewer Name</label>
                    <input 
                      type="text" required
                      value={reviewForm.name} 
                      onChange={(e) => setReviewForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Location (Optional)</label>
                    <input 
                      type="text"
                      placeholder="e.g. Rajahmundry, AP"
                      value={reviewForm.location || ''} 
                      onChange={(e) => setReviewForm(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Star Rating (1-5)</label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={2}>2 Stars</option>
                      <option value={1}>1 Star</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Associated Plant</label>
                    <select
                      value={reviewForm.plantId || ''}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, plantId: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="">None (General Testimonial)</option>
                      {plants.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Moderation Status</label>
                    <select
                      value={reviewForm.status}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none cursor-pointer"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </div>

                  <div className="space-y-1 flex items-center gap-2 pt-5">
                    <input 
                      type="checkbox"
                      id="form-review-featured"
                      checked={reviewForm.featured}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, featured: e.target.checked }))}
                      className="rounded border-green-950 bg-[#020a05] text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="form-review-featured" className="text-[10px] uppercase font-bold text-gray-600 dark:text-gray-450 cursor-pointer select-none">
                      Feature as Testimonial
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Review Comments</label>
                  <textarea
                    rows="3" required
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Review Photo</label>
                  <ImageUpload 
                    images={reviewForm.image}
                    onChange={(url) => setReviewForm(prev => ({ ...prev, image: url }))}
                    multiple={false}
                    folder="reviews"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 dark:bg-green-950 dark:border-green-800 dark:hover:bg-green-900/50 dark:text-gray-300 rounded-xl font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Review
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* Lightbox for review image */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {activeReviewImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveReviewImage(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm cursor-zoom-out"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-3xl max-h-[90vh] z-10"
            >
              <button 
                onClick={() => setActiveReviewImage(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img 
                src={activeReviewImage} 
                alt="Review attached zoom" 
                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </motion.div>
  );
};

export default ReviewsManagement;
