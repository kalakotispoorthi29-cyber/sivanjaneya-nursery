import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, ShieldCheck, RefreshCw, ArrowLeft, Menu, X, Sliders, Sprout, ImageIcon, BookOpen, Star, ShoppingBag, Settings as SettingsIcon, MessageSquare, Sun, Moon } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';

const NAV_ITEMS = [
  { id: 'dashboard', path: '/admin/dashboard', name: 'Dashboard Overview', icon: Sliders },
  { id: 'plants', path: '/admin/plants', name: 'Plant Management', icon: Sprout },
  { id: 'gallery', path: '/admin/gallery', name: 'Gallery Management', icon: ImageIcon },
  { id: 'blog', path: '/admin/blog', name: 'Blog Management', icon: BookOpen },
  { id: 'reviews', path: '/admin/reviews', name: 'Reviews & Testimonials', icon: Star },
  { id: 'inquiries', path: '/admin/inquiries', name: 'Inquiry Management', icon: ShoppingBag },
  { id: 'settings', path: '/admin/settings', name: 'Business Settings', icon: SettingsIcon },
  { id: 'ai-settings', path: '/admin/ai-settings', name: 'AI Assistant Settings', icon: MessageSquare }
];

const AdminLayout = () => {
  const { reviews, inquiries, refreshData, darkMode, toggleTheme } = useNursery();
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const location = useLocation();

  const pendingReviewsCount = (reviews || []).filter(r => r.status === 'pending').length;
  const newInquiriesCount = (inquiries || []).filter(i => i.status === 'new').length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsMobileDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div className="admin-console-wrapper bg-gray-50 dark:bg-[#020a05] text-gray-800 dark:text-gray-100 h-screen flex flex-col transition-theme text-left relative overflow-hidden">
      
      {/* Ambient background glows */}
      <div className="absolute top-[-300px] left-[-300px] w-[800px] h-[800px] bg-primary-900/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] bg-emerald-950/20 rounded-full blur-[160px] pointer-events-none" />

      {/* Header Panel */}
      <div className="flex-none p-4 sm:px-8 sm:py-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-green-950/30 bg-white/95 dark:bg-[#020a05]/95 backdrop-blur-md relative z-40 shadow-sm dark:shadow-green-950/20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (window.innerWidth >= 768) {
                setIsDesktopSidebarOpen(!isDesktopSidebarOpen);
              } else {
                setIsMobileDrawerOpen(!isMobileDrawerOpen);
              }
            }}
            className="p-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 hover:text-primary-600 dark:bg-green-950/30 dark:border-green-900/40 dark:hover:bg-green-900/30 dark:text-gray-300 dark:hover:text-white rounded-xl transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-primary-500 dark:text-primary-400 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400 animate-pulse" />
              SIVANJANEYA NURSERY
            </span>
            <h1 className="font-serif font-bold text-xl sm:text-3xl text-gray-900 dark:text-white tracking-tight flex items-center gap-2 sm:gap-3">
              <ShieldCheck className="w-6 h-6 sm:w-9 sm:h-9 text-primary-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
              Admin Console
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 sm:p-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 hover:text-primary-600 dark:bg-green-950/30 dark:border-green-900/40 dark:hover:bg-green-900/30 dark:text-gray-300 dark:hover:text-white rounded-xl transition-all cursor-pointer"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => refreshData()}
            className="p-2 sm:p-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 hover:text-primary-600 dark:bg-green-950/30 dark:border-green-900/40 dark:hover:bg-green-900/30 dark:text-gray-300 dark:hover:text-white rounded-xl transition-all cursor-pointer"
            title="Refresh console cache"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link 
            to="/"
            className="hidden sm:inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-white transition duration-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Site</span>
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative z-10 w-full">
        <div className="max-w-7xl mx-auto h-full p-4 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-full transition-all duration-300">
            
            {/* Desktop Sidebar Menu */}
            {isDesktopSidebarOpen && (
              <div className="hidden md:block md:col-span-4 lg:col-span-3 glass-card p-5 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 backdrop-blur-md overflow-y-auto h-full custom-scrollbar">
                <nav className="space-y-1.5">
                {NAV_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const isAct = location.pathname.startsWith(tab.path) || (tab.id === 'dashboard' && location.pathname === '/admin');
                  const count = tab.id === 'reviews' ? pendingReviewsCount : tab.id === 'inquiries' ? newInquiriesCount : 0;
                  return (
                    <Link
                      key={tab.id}
                      to={tab.path}
                      className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                        isAct 
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-950/45'
                          : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-green-950/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{tab.name}</span>
                      </div>
                      {count > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          isAct ? 'bg-white text-primary-700' : 'bg-red-500 text-white animate-pulse'
                        }`}>
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
            )}

            {/* Mobile Drawer Overlay */}
            <AnimatePresence>
              {isMobileDrawerOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
                    className="fixed top-0 left-0 bottom-0 w-[280px] bg-white dark:bg-[#020a05] border-r border-gray-200 dark:border-green-950/40 z-50 shadow-2xl flex flex-col md:hidden"
                  >
                    <div className="p-5 border-b border-gray-200 dark:border-green-950/40 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                        <ShieldCheck className="w-5 h-5 text-primary-500" />
                        <span className="font-serif font-bold text-sm tracking-wide">Menu</span>
                      </div>
                      <button 
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className="p-1.5 text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-white dark:bg-green-950/20 dark:hover:bg-green-950/50 rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                      <nav className="space-y-1.5">
                        {NAV_ITEMS.map((tab) => {
                          const Icon = tab.icon;
                          const isAct = location.pathname.startsWith(tab.path) || (tab.id === 'dashboard' && location.pathname === '/admin');
                          const count = tab.id === 'reviews' ? pendingReviewsCount : tab.id === 'inquiries' ? newInquiriesCount : 0;
                          return (
                            <Link
                              key={tab.id}
                              to={tab.path}
                              onClick={() => setIsMobileDrawerOpen(false)}
                              className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                                isAct 
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-950/45'
                                  : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-green-950/20'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Icon className="w-5 h-5 shrink-0" />
                                <span>{tab.name}</span>
                              </div>
                              {count > 0 && (
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isAct ? 'bg-white text-primary-700' : 'bg-red-500 text-white animate-pulse'
                                }`}>
                                  {count}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </nav>
                      <div className="mt-8 pt-6 border-t border-gray-200 dark:border-green-950/30">
                        <Link 
                          to="/"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-500 hover:text-primary-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-green-950/20 transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-5 h-5" />
                          <span>Back to Main Site</span>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className={`col-span-1 ${isDesktopSidebarOpen ? 'md:col-span-8 lg:col-span-9' : 'md:col-span-12'} overflow-y-auto h-full pb-32 pr-1 custom-scrollbar transition-all duration-300`}>
              <AnimatePresence mode="wait">
                <Outlet />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
