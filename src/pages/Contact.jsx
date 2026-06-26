// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import { useNursery } from '../context/NurseryContext';
import { emailService } from '../services/emailService';
import { motion } from 'framer-motion';
import {
  Phone,
  MapPin,
  Clock,
  Mail,
  Send,
  MessageSquare
} from 'lucide-react';

const Contact = () => {
  const { settings } = useNursery();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Compile WhatsApp inquiry text
    const textMessage = `Hello Sivanjaneya Nursery,\nI have a contact inquiry:\n- Name: ${formData.name}\n- Phone: ${formData.phone}\n- Email: ${formData.email}\n- Subject: ${formData.subject}\n- Message: ${formData.message}\nThank you.`;

    const whatsappPhone = settings?.whatsapp || '918688708627';
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${encodeURIComponent(textMessage)}`;

    // Trigger Inquiry Email Confirmation
    if (formData.email && formData.email.trim() !== '') {
      emailService.sendInquiryConfirmationEmail(
        formData.email,
        formData.name,
        "contact_" + Date.now(),
        0,
        [{ name: `Contact Message: ${formData.subject}`, price: 0, quantity: 1 }]
      );
    }

    // Redirect to WhatsApp in a new tab
    window.open(whatsappUrl, '_blank');

    // Reset Form Data
    setFormData({
      name: '',
      phone: '',
      email: '',
      subject: 'General Inquiry',
      message: ''
    });
  };

  const fallbackMaps = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3816.035787611681!2d81.87979607516499!3d16.948216383868666!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a3f4e3c50937%3A0xc07aef4a5957b4de!2sKadiyapulanka%2C%20Kadiyam%2C%20Andhra%20Pradesh%20533126!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin";

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-12 text-left max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Get In Touch
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Contact Us
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            Have questions about plant availability, wholesale delivery, or landscaping consulting? Fill out the form or reach out directly to our Kadiyam office.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">

          {/* Contact Details Cards */}
          <div className="lg:col-span-5 space-y-6 text-left">

            {/* Phone Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card p-5 rounded-2xl border border-gray-250/70 dark:border-green-950/20 bg-white/40 dark:bg-[#0b1f14]/30 flex items-start gap-4"
            >
              <div className="bg-primary-100 dark:bg-primary-950/50 p-3 rounded-xl text-primary-600 dark:text-primary-400 shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Phone & WhatsApp</h3>
                <a href={`tel:${settings?.phone || "+918688708627"}`} className="font-serif font-bold text-lg text-gray-900 dark:text-white block hover:text-primary-600 transition-colors">
                  {settings?.phone || "+91 8688708627"}
                </a>
                <span className="text-xs text-gray-500 font-semibold block">Available for calls and WhatsApp messages.</span>
              </div>
            </motion.div>

            {/* Email Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card p-5 rounded-2xl border border-gray-250/70 dark:border-green-950/20 bg-white/40 dark:bg-[#0b1f14]/30 flex items-start gap-4"
            >
              <div className="bg-primary-100 dark:bg-primary-950/50 p-3 rounded-xl text-primary-600 dark:text-primary-400 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Email Address</h3>
                <a href={`mailto:${settings?.email || "info@sivanjaneyanursery.com"}`} className="font-serif font-bold text-base sm:text-lg text-gray-900 dark:text-white block hover:text-primary-600 transition-colors">
                  {settings?.email || "info@sivanjaneyanursery.com"}
                </a>
                <span className="text-xs text-gray-500 font-semibold block">Typical reply within 24 business hours.</span>
              </div>
            </motion.div>

            {/* Address Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card p-5 rounded-2xl border border-gray-250/70 dark:border-green-950/20 bg-white/40 dark:bg-[#0b1f14]/30 flex items-start gap-4"
            >
              <div className="bg-primary-100 dark:bg-primary-950/50 p-3 rounded-xl text-primary-600 dark:text-primary-400 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Nursery Location</h3>
                <p className="font-serif font-semibold text-sm sm:text-base text-gray-900 dark:text-white leading-relaxed">
                  {settings?.address || "Near Anjaneya Temple, NH 16, Kadiyapulanka, Kadiyam, East Godavari District, Andhra Pradesh - 533126"}
                </p>
                <span className="text-xs text-gray-500 font-semibold block">Visits by appointment only.</span>
              </div>
            </motion.div>

            {/* Business Hours Card */}
            <motion.div
              whileHover={{ y: -4 }}
              className="glass-card p-5 rounded-2xl border border-gray-250/70 dark:border-green-950/20 bg-white/40 dark:bg-[#0b1f14]/30 flex items-start gap-4"
            >
              <div className="bg-primary-100 dark:bg-primary-950/50 p-3 rounded-xl text-primary-600 dark:text-primary-400 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Working Hours</h3>
                <p className="font-serif font-bold text-base text-gray-900 dark:text-white leading-relaxed">
                  {settings?.businessHours || "Mon - Sat: 8:00 AM - 7:00 PM (Sunday Closed)"}
                </p>
              </div>
            </motion.div>

          </div>

          {/* Contact Form Panel */}
          <div className="lg:col-span-7 glass-card p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14]">
            <h2 className="font-serif font-bold text-2xl text-gray-900 dark:text-white mb-6 text-left flex items-center gap-2">
              <MessageSquare className="w-5.5 h-5.5 text-primary-550" />
              Send Us a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-955 dark:text-white cursor-pointer"
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Wholesale Plant Orders">Wholesale Plant Orders</option>
                  <option value="Landscaping consultation">Landscaping Consultancy</option>
                  <option value="Special Import request">Special Import (Rare Varieties)</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5">
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows="4"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about the plants or landscaping setup you are looking for..."
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer hover:scale-101"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry (WhatsApp Redirect)</span>
              </button>
            </form>
          </div>

        </div>

        {/* Map Section */}
        {settings?.googleMapsEmbed ? (
          <div className="rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-md">
            <iframe
              title="Sivanjaneya Nursery Location Map"
              src={settings.googleMapsEmbed}
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        ) : (
          <div className="rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-md">
            <iframe
              title="Sivanjaneya Nursery Location Map"
              src={fallbackMaps}
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}

      </div>
    </div>
  );
};

export default Contact;
