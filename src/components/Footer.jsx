import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Leaf, 
  Phone, 
  Mail, 
  MapPin, 
  Send 
} from 'lucide-react';
import { 
  FaFacebook, 
  FaInstagram, 
  FaYoutube, 
  FaWhatsapp, 
  FaStar 
} from 'react-icons/fa';
import { useNursery } from '../context/NurseryContext';
import { emailService } from '../services/emailService';

const Footer = () => {
  const { settings } = useNursery();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() !== '') {
      emailService.sendNewsletterSubscriptionEmail(email.trim().toLowerCase());
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  const whatsappPhone = settings?.whatsapp || '918125326472';
  const whatsappLink = `https://api.whatsapp.com/send?phone=${whatsappPhone}`;

  return (
    <footer className="bg-gray-950 text-gray-300 border-t border-green-950 mt-auto transition-theme text-left">


      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-32 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Philosophy */}
          <div className="space-y-5">
            <div className="flex items-center mb-2">
              <img 
                src={settings?.logoUrl || "/nursery_logo.png"} 
                alt={settings?.businessName || "Sivanjaneya Nursery"} 
                className="h-10 w-auto object-contain brightness-0 invert" 
              />
            </div>
            <p className="text-sm text-gray-400 leading-relaxed font-semibold">
              {settings?.tagline || "Nurturing premium quality plants and greenery since 1980."}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a 
                href={whatsappLink} 
                target="_blank" 
                rel="noreferrer"
                className="text-xs font-extrabold px-4 py-2 rounded-xl bg-green-600/10 hover:bg-green-600/20 text-green-400 hover:text-green-300 border border-green-600/20 transition-all cursor-pointer"
              >
                Chat on WhatsApp
              </a>
            </div>

            {/* Dynamic Footer Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              {settings?.googleReviewsUrl && (
                <a 
                  href={settings.googleReviewsUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 bg-gray-900 hover:bg-amber-600/10 hover:text-amber-500 rounded-xl transition-all cursor-pointer"
                  title="Google Reviews"
                >
                  <FaStar className="w-4.5 h-4.5 text-amber-500" />
                </a>
              )}
              {settings?.facebookUrl && (
                <a 
                  href={settings.facebookUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 bg-gray-900 hover:bg-blue-600/10 hover:text-blue-500 rounded-xl transition-all cursor-pointer"
                  title="Facebook Page"
                >
                  <FaFacebook className="w-4.5 h-4.5 text-blue-500" />
                </a>
              )}
              {settings?.instagramUrl && (
                <a 
                  href={settings.instagramUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 bg-gray-900 hover:bg-pink-600/10 hover:text-pink-500 rounded-xl transition-all cursor-pointer"
                  title="Instagram Profile"
                >
                  <FaInstagram className="w-4.5 h-4.5 text-pink-500" />
                </a>
              )}
              {settings?.youtubeUrl && (
                <a 
                  href={settings.youtubeUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 bg-gray-900 hover:bg-red-650/10 hover:text-red-500 rounded-xl transition-all cursor-pointer"
                  title="YouTube Channel"
                >
                  <FaYoutube className="w-4.5 h-4.5 text-red-500" />
                </a>
              )}
              <a 
                href={whatsappLink} 
                target="_blank" 
                rel="noreferrer"
                className="p-2 bg-gray-900 hover:bg-green-600/10 hover:text-green-500 rounded-xl transition-all cursor-pointer"
                title="WhatsApp Chat"
              >
                <FaWhatsapp className="w-4.5 h-4.5 text-green-550" />
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/catalog?category=Indoor Plants" className="hover:text-primary-400 transition-colors">
                  Indoor Plants
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=Outdoor Plants" className="hover:text-primary-400 transition-colors">
                  Outdoor Plants
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=Flowering Plants" className="hover:text-primary-400 transition-colors">
                  Flowering Plants
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=Fruit Plants" className="hover:text-primary-400 transition-colors">
                  Fruit & Veg Plants
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=Bonsai Plants" className="hover:text-primary-400 transition-colors">
                  Bonsai & Succulents
                </Link>
              </li>
            </ul>
          </div>

          {/* Nursery Info & Contacts */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Our Nursery
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                <span className="text-gray-400 leading-snug">
                  {settings?.address || "Kadiyapulanka, Kadiyam, Andhra Pradesh, India"}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary-500 shrink-0" />
                <a href={`tel:${settings?.phone || "+918125326472"}`} className="text-gray-400 hover:text-primary-400">
                  {settings?.phone || "+91 81253 26472"}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary-500 shrink-0" />
                <a href={`mailto:${settings?.email || "info@sivanjaneyanursery.com"}`} className="text-gray-400 hover:text-primary-400">
                  {settings?.email || "info@sivanjaneyanursery.com"}
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Join Our Green Club
            </h3>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed font-medium">
              Subscribe to get seasonal care tips, organic guides, and exclusive new stock updates.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="bg-gray-900 border border-gray-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-primary-500 w-full"
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
                aria-label="Subscribe"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            {subscribed && (
              <p className="text-xs text-primary-400 mt-2 font-semibold">
                Successfully subscribed! Check your inbox.
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-gray-900 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} {settings?.businessName || "Sivanjaneya Nursery"}. All rights reserved.</p>
          <div className="flex gap-4 mt-4 sm:mt-0 font-bold">
            <Link to="/about" className="hover:text-primary-400">About Us</Link>
            <Link to="/contact" className="hover:text-primary-400">Google Maps</Link>
            <Link to="/services" className="hover:text-primary-400">Services</Link>
            <Link to="/blog" className="hover:text-primary-400">Blog</Link>
            <Link to="/admin" className="hover:text-primary-400">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
