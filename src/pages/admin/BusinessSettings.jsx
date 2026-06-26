import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, CheckCircle, Check } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';

const BusinessSettings = () => {
  const { settings, updateSettings } = useNursery();
  const [settingsSuccess, setSettingsSuccess] = useState(false);
  const [settingsForm, setSettingsForm] = useState(settings || {
    businessName: '',
    tagline: '',
    about: '',
    phone: '',
    whatsapp: '',
    businessHours: '',
    googleMapsEmbed: '',
    address: '',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: 'https://www.youtube.com/@sivanjaneyanursery',
    googleReviewsUrl: ''
  });

  useEffect(() => {
    if (settings) {
      setSettingsForm(settings);
    }
  }, [settings]);

  const handleSettingsSubmit = (e) => {
    e.preventDefault();
    if (updateSettings) {
      updateSettings(settingsForm);
    }
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="glass-card p-6 sm:p-8 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
    >
      <div className="border-b border-green-950/20 pb-4">
        <h2 className="font-serif font-bold text-xl text-white flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-primary-500" />
          Dynamic Brand Settings Panel
        </h2>
        <p className="text-[10px] text-gray-400 mt-1 font-semibold">Changes synced automatically onto the public web pages.</p>
      </div>

      {settingsSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-xs text-emerald-400 font-bold">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>Brand settings synced and stored inside Firestore!</span>
        </div>
      )}

      <form onSubmit={handleSettingsSubmit} className="space-y-6 text-xs sm:text-sm font-semibold text-gray-300">
        
        {/* Business Info */}
        <div className="space-y-4">
          <h3 className="text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-primary-500 pl-2">Business Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Business Name</label>
              <input 
                type="text" required
                value={settingsForm.businessName || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, businessName: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none focus:border-primary-500 text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Tagline</label>
              <input 
                type="text"
                value={settingsForm.tagline || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, tagline: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none focus:border-primary-500 text-white"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">About Nursery Narrative</label>
              <textarea 
                rows="3"
                value={settingsForm.about || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, about: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none focus:border-primary-500 text-white resize-none"
              />
            </div>
          </div>
        </div>

        {/* Contacts Details */}
        <div className="space-y-4">
          <h3 className="text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-primary-500 pl-2">Contact Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Phone Number</label>
              <input 
                type="text"
                value={settingsForm.phone || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">WhatsApp Code</label>
              <input 
                type="text"
                value={settingsForm.whatsapp || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                placeholder="e.g. 918125326472"
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Business Hours</label>
              <input 
                type="text"
                value={settingsForm.businessHours || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, businessHours: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Google Maps Embed Frame URL</label>
              <input 
                type="text"
                value={settingsForm.googleMapsEmbed || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, googleMapsEmbed: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Location Address</label>
              <input 
                type="text"
                value={settingsForm.address || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, address: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Social links */}
        <div className="space-y-4">
          <h3 className="text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-primary-500 pl-2">Social Media URLs</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Instagram URL</label>
              <input 
                type="text"
                value={settingsForm.instagramUrl || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, instagramUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Facebook URL</label>
              <input 
                type="text"
                value={settingsForm.facebookUrl || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, facebookUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">YouTube URL</label>
              <input 
                type="text"
                value={settingsForm.youtubeUrl || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400">Google Reviews Page</label>
              <input 
                type="text"
                value={settingsForm.googleReviewsUrl || ''}
                onChange={(e) => setSettingsForm(prev => ({ ...prev, googleReviewsUrl: e.target.value }))}
                className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>Save All Brand Settings</span>
        </button>
      </form>
    </motion.div>
  );
};

export default BusinessSettings;
