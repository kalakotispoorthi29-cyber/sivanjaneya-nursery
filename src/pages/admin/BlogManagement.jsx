import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';
import ImageUpload from '../../components/ImageUpload';
import { createPortal } from 'react-dom';
import { TableSkeleton } from '../../components/SkeletonLoader';

const BlogManagement = () => {
  const { blogs, loading, addBlog, updateBlog, deleteBlog, currentUser } = useNursery();

  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [blogForm, setBlogForm] = useState({
    title: '', category: 'Plant Care Tips', status: 'draft', 
    image: '', content: '', seoTitle: '', keywords: '', seoDescription: ''
  });

  const handleOpenBlogAdd = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '', category: 'Plant Care Tips', status: 'draft', 
      image: '', content: '', seoTitle: '', keywords: '', seoDescription: ''
    });
    setShowBlogModal(true);
  };

  const handleOpenBlogEdit = (blog) => {
    setEditingBlog(blog);
    setBlogForm({
      title: blog.title || '',
      category: blog.category || 'Plant Care Tips',
      status: blog.status || 'draft',
      image: blog.image || '',
      content: blog.content || '',
      seoTitle: blog.seoTitle || '',
      keywords: blog.keywords || '',
      seoDescription: blog.seoDescription || ''
    });
    setShowBlogModal(true);
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBlog) {
        await updateBlog(editingBlog.id, blogForm);
      } else {
        await addBlog({ 
          ...blogForm, 
          author: currentUser?.name || 'Admin', 
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) 
        });
      }
      setShowBlogModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />
          Publications & Blogs CRUD
        </h2>
        <button
          onClick={handleOpenBlogAdd}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Write Article</span>
        </button>
      </div>

      {/* Blog list */}
      <div className="space-y-4">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="p-4 bg-gray-50 dark:bg-[#26272B] border border-gray-200 dark:border-green-950/20 rounded-2xl flex justify-between items-center gap-4">
              <div className="space-y-2 w-1/2">
                <div className="h-3 w-16 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-5 w-full bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
                <div className="h-3 w-3/4 bg-gray-300 dark:bg-gray-700 rounded animate-shimmer" />
              </div>
              <div className="flex gap-2">
                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-lg animate-shimmer" />
                <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-lg animate-shimmer" />
              </div>
            </div>
          ))
        ) : !blogs || blogs.length === 0 ? (
          <p className="text-xs text-gray-500 py-12 text-center">No blogs cataloged in database.</p>
        ) : (
          blogs.map(blog => (
            <div key={blog.id} className="p-4 bg-gray-50 dark:bg-[#020a05]/45 border border-gray-200 dark:border-green-950/20 rounded-2xl flex justify-between items-center gap-4 text-xs sm:text-sm font-semibold">
              <div>
                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${
                  blog.status === 'published' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                }`}>
                  {blog.status}
                </span>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white mt-1.5">{blog.title}</h3>
                <p className="text-[10px] text-gray-450 mt-0.5">Category: {blog.category} | By {blog.author} | {blog.date}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleOpenBlogEdit(blog)}
                  className="p-1.5 bg-green-950/30 border border-green-900/40 text-primary-400 hover:text-white rounded-lg cursor-pointer"
                  title="Edit post"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={async () => {
                    if (window.confirm("Delete this blog post?")) {
                      await deleteBlog(blog.id);
                    }
                  }}
                  className="p-1.5 bg-green-950/30 border border-green-900/40 text-red-500 hover:text-white rounded-lg cursor-pointer"
                  title="Delete post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* BLOG POST ADD / EDIT MODAL */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {showBlogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBlogModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white dark:bg-[#081b10] border border-gray-200 dark:border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 text-left space-y-4 custom-scrollbar"
            >
              <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white">
                {editingBlog ? 'Edit Blog Article' : 'Write New Blog Article'}
              </h3>
              <form onSubmit={handleBlogSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Article Title</label>
                  <input
                    type="text" required
                    value={blogForm.title}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Category</label>
                    <select
                      value={blogForm.category}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="Plant Care Tips">Plant Care Tips</option>
                      <option value="Gardening Guides">Gardening Guides</option>
                      <option value="Seasonal Planting">Seasonal Planting</option>
                      <option value="Pest Control">Pest Control</option>
                      <option value="Home Garden Ideas">Home Garden Ideas</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Publication Status</label>
                    <select
                      value={blogForm.status}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Cover Image</label>
                  <ImageUpload 
                    images={blogForm.image}
                    onChange={(url) => setBlogForm(prev => ({ ...prev, image: url }))}
                    multiple={false}
                    folder="blogs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Article Content (HTML supported)</label>
                  <textarea
                    rows="4" required
                    value={blogForm.content}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white focus:outline-none resize-none"
                  />
                </div>

                {/* SEO Fields */}
                <div className="space-y-3.5 border-t border-green-950/20 pt-3">
                  <h4 className="text-[10px] uppercase font-extrabold text-primary-400">SEO Meta Settings</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-gray-500 dark:text-gray-400">SEO Title</label>
                      <input
                        type="text"
                        value={blogForm.seoTitle}
                        onChange={(e) => setBlogForm(prev => ({ ...prev, seoTitle: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-gray-500 dark:text-gray-400">SEO Keywords</label>
                      <input
                        type="text"
                        value={blogForm.keywords}
                        onChange={(e) => setBlogForm(prev => ({ ...prev, keywords: e.target.value }))}
                        className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-gray-500 dark:text-gray-400">SEO Meta Description</label>
                    <textarea
                      rows="2"
                      value={blogForm.seoDescription}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, seoDescription: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl text-gray-900 dark:text-white resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowBlogModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 dark:bg-green-950 dark:border-green-800 dark:hover:bg-green-900/50 dark:text-gray-300 rounded-xl font-bold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Article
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

export default BlogManagement;
