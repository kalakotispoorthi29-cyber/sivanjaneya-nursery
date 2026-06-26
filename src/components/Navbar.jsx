import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  User as UserIcon,
  LogOut,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { darkMode, toggleTheme, cart, currentUser, logoutUser, settings } = useNursery();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Plants', path: '/catalog' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Services', path: '/services' },
    { name: 'Blog', path: '/blog' },
    { name: 'Contact', path: '/contact' }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full transition-theme bg-white/70 dark:bg-[#020a05]/75 backdrop-blur-md border-b border-gray-150 dark:border-green-950/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo Brand */}
          <Link to="/" className="flex items-center group cursor-pointer py-1">
            <img 
              src={settings?.logoUrl || "/nursery_logo.png"} 
              alt={settings?.businessName || "Sivanjaneya Nursery"} 
              className="h-12 sm:h-16 w-auto group-hover:scale-[1.02] transition-transform duration-300 object-contain dark:brightness-105"
            />
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all relative ${
                  isActive(link.path)
                    ? 'text-primary-600 dark:text-primary-400 bg-primary-100/30 dark:bg-primary-950/20'
                    : 'text-gray-600 dark:text-gray-300 hover:text-primary-650 hover:bg-gray-100/50 dark:hover:bg-gray-900/50'
                }`}
              >
                {link.name}
                {isActive(link.path) && (
                  <motion.span 
                    layoutId="activeNavLine"
                    className="absolute bottom-0 left-4 right-4 h-0.5 bg-primary-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-500 dark:text-gray-400 transition-colors cursor-pointer"
              aria-label="Toggle Theme"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Shopping Cart Trigger */}
            <Link
              to="/cart"
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-650 dark:text-gray-305 relative transition-colors cursor-pointer"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-primary-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-gray-950 animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>


            {/* Authentication UI */}
            {currentUser && currentUser.role === 'admin' && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-10 h-10 bg-primary-100 dark:bg-primary-950/50 hover:bg-primary-200 dark:hover:bg-primary-950 border border-primary-500/20 text-primary-650 dark:text-primary-400 rounded-full flex items-center justify-center font-bold text-sm transition-all cursor-pointer shadow-sm"
                >
                  {currentUser.name?.[0]?.toUpperCase() || 'A'}
                </button>
                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2.5 w-56 bg-white dark:bg-[#081b10] border border-gray-150 dark:border-green-950/40 rounded-2xl p-2.5 shadow-2xl text-left"
                    >
                      <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-green-950/20">
                        <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">{currentUser.name}</p>
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">{currentUser.email}</p>
                      </div>
                      <div className="py-1.5 space-y-0.5">
                        <Link
                          to="/admin"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-green-950/20 transition-all"
                        >
                          <Sliders className="w-4 h-4 text-primary-500" />
                          <span>Admin Console</span>
                        </Link>
                        <button
                          onClick={() => {
                            logoutUser();
                            setIsDropdownOpen(false);
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-650 hover:bg-red-500/10 transition-all text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Menu Toggle Hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="hidden md:flex lg:hidden p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-650 dark:text-gray-300 transition-colors cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="hidden md:block lg:hidden w-full bg-white dark:bg-[#020a05] border-b border-gray-150 dark:border-green-950/40 absolute top-full left-0 z-30 shadow-xl"
          >
            <div className="px-4 py-6 space-y-2 max-w-md mx-auto text-left">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-3 rounded-xl text-base font-bold transition-all ${
                    isActive(link.path)
                      ? 'text-primary-600 dark:text-primary-400 bg-primary-100/40 dark:bg-primary-950/30'
                      : 'text-gray-600 dark:text-gray-350 hover:text-primary-650 hover:bg-gray-100/50 dark:hover:bg-gray-900/50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}


              {currentUser && currentUser.role === 'admin' && (
                <div className="pt-4 border-t border-gray-150 dark:border-green-950/20 mt-4 space-y-2">
                  <p className="px-4 text-xs font-semibold text-gray-400 font-bold">Admin: {currentUser.name}</p>
                  <Link
                    to="/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-3 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-green-950/20"
                  >
                    Admin Console
                  </Link>
                  <button
                    onClick={() => {
                      logoutUser();
                      setIsOpen(false);
                      navigate('/');
                    }}
                    className="w-full text-left block px-4 py-3 rounded-xl text-sm font-bold text-red-650 hover:bg-red-500/10 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </header>
  );
};

export default Navbar;


