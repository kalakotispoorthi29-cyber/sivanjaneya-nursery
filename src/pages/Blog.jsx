import React, { useState } from 'react';
import { useNursery } from '../context/NurseryContext';
import { BlogCardSkeleton } from '../components/SkeletonLoader';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, User, Calendar, Clock, X, ChevronRight } from 'lucide-react';

const Blog = () => {
  const { blogs, loading } = useNursery();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activePost, setActivePost] = useState(null);

  const categories = ['All', 'Plant Care Tips', 'Gardening Advice'];

  const filteredBlogs = selectedCategory === 'All'
    ? blogs
    : blogs.filter(b => b.category === selectedCategory);

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Nursery Wisdom
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Botanical Blog & News
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            Learn from our nursery professionals. Explore soil preparation tips, fertilizing schedules, disease diagnosis, and landscaping ideas written by our expert team.
          </p>
        </div>

        {/* Categories Pills */}
        <div className="flex flex-wrap gap-2 mb-8 justify-start">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                  : 'bg-white dark:bg-[#020a05]/50 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-green-950/40 hover:border-primary-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Blog Posts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <BlogCardSkeleton key={i} />
            ))
          ) : filteredBlogs.length === 0 ? (
            <div className="col-span-2 text-center py-12">
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No blog posts found in this category.</p>
            </div>
          ) : (
            filteredBlogs.map((post, idx) => (
              <motion.article
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                key={post.id}
                className="glass-card rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] shadow-sm hover:shadow-md flex flex-col h-full"
              >
                {/* Post Image */}
                <div className="relative pt-[55%] overflow-hidden">
                  <img
                    src={post.image || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80'}
                    alt={post.title}
                    className="absolute inset-0 w-full h-full object-cover hover:scale-101 transition-transform duration-500"
                  />
                  <span className="absolute bottom-4 left-4 bg-primary-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg shadow-md">
                    {post.category}
                  </span>
                </div>

                {/* Body */}
                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div className="space-y-3">
                    {/* Meta stats */}
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-400 dark:text-gray-450">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-primary-500" />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {post.readTime}
                      </span>
                    </div>

                    <h2 className="font-serif font-bold text-lg sm:text-xl text-gray-900 dark:text-white leading-snug hover:text-primary-600 transition-colors">
                      {post.title}
                    </h2>
                    
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                      {post.excerpt}
                    </p>
                  </div>

                  <button
                    onClick={() => setActivePost(post)}
                    className="mt-6 flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline w-fit cursor-pointer"
                  >
                    <span>Read Article</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.article>
            ))
          )}
        </div>

        {/* Read Full Post Lightbox Overlay */}
        <AnimatePresence>
          {activePost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.96, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.96, y: 15 }}
                className="bg-white dark:bg-[#0b1f14] border border-gray-250 dark:border-green-950/40 rounded-3xl w-full max-w-3xl max-h-[85vh] overflow-y-auto scrollbar-none shadow-2xl relative"
              >
                {/* Close Button */}
                <button
                  onClick={() => setActivePost(null)}
                  className="absolute top-4 right-4 p-1.5 bg-black/40 hover:bg-black/65 text-white rounded-full transition-colors z-10 cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Banner Image */}
                <div className="relative h-64 sm:h-80 w-full">
                  <img
                    src={activePost.image}
                    alt={activePost.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-6 left-6 text-white text-left max-w-xl pr-6 space-y-2">
                    <span className="bg-primary-650 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                      {activePost.category}
                    </span>
                    <h2 className="font-serif font-bold text-xl sm:text-2xl lg:text-3xl leading-snug">
                      {activePost.title}
                    </h2>
                  </div>
                </div>

                {/* Article Info & Body */}
                <div className="p-6 sm:p-8 space-y-6">
                  {/* Meta */}
                  <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-gray-400 dark:text-gray-450 border-b border-gray-150 dark:border-green-950/20 pb-4">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-primary-500" />
                      Author: {activePost.author}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Published: {activePost.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {activePost.readTime}
                    </span>
                  </div>

                  {/* Body HTML */}
                  <div 
                    className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-gray-650 dark:text-gray-300 leading-relaxed font-semibold space-y-4"
                    dangerouslySetInnerHTML={{ __html: activePost.content }}
                  />

                  {/* Footer Close */}
                  <div className="pt-6 border-t border-gray-150 dark:border-green-950/20 flex justify-end">
                    <button
                      onClick={() => setActivePost(null)}
                      className="px-5 py-2.5 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-sm cursor-pointer shadow-md"
                    >
                      Close Article
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Blog;
