import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  Sprout, 
  Image as ImageIcon, 
  ShoppingBag, 
  Menu, 
  X,
  Info,
  Wrench,
  BookOpen,
  PhoneCall,
  User,
  Package,
  Heart,
  Moon,
  Sun,
  Globe
} from 'lucide-react';
import { useNursery } from '../context/NurseryContext';

const MobileBottomNav = () => {
  const location = useLocation();
  const { cart, darkMode, toggleTheme, currentUser } = useNursery();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Plants', path: '/catalog', icon: Sprout },
    { name: 'Gallery', path: '/gallery', icon: ImageIcon },
    { name: 'About', path: '/about', icon: Info },
    { name: 'Services', path: '/services', icon: Wrench },
    { name: 'Blog', path: '/blog', icon: BookOpen },
    { name: 'Contact', path: '/contact', icon: PhoneCall }
  ];

  return (
    <>
      {/* Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-[#020a05] border-t border-gray-200 dark:border-green-950/40 pb-safe shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] transition-theme">
        <div className="flex items-center px-2 py-2 overflow-x-auto hide-scrollbar snap-x snap-mandatory">
          {navItems.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link 
                key={item.name} 
                to={item.path}
                className="relative flex flex-col items-center justify-center min-w-[72px] shrink-0 snap-center pt-1 pb-2"
              >
                <motion.div
                  whileTap={{ scale: 0.85 }}
                  className={`flex items-center justify-center w-12 h-8 rounded-full mb-1 transition-colors duration-300 ${
                    active ? 'bg-primary-500 text-white' : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                  {item.badge > 0 && (
                    <span className="absolute top-0 right-1.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-gray-950">
                      {item.badge}
                    </span>
                  )}
                </motion.div>
                <span className={`text-[10px] font-medium transition-colors duration-300 ${
                  active ? 'text-primary-600 dark:text-primary-400 font-bold' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {item.name}
                </span>
              </Link>
            );
          })}

        </div>
      </div>
    </>
  );
};

export default MobileBottomNav;
