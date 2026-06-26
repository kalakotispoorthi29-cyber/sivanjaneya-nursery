// eslint-disable-next-line no-unused-vars
import React, { useState, useEffect } from 'react';
import { useNursery } from '../context/NurseryContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Truck,
  Palette,
  Layers,
  Scissors,
  Calendar,
  X,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';

const SERVICES_LIST = [
  {
    id: 's1',
    icon: Truck,
    title: 'Nationwide Wholesale Supply',
    description: 'We supply high-quality plants in bulk quantities to commercial nurseries, real estate developers, schools, and corporate campuses across India. Includes safe packaging and shipping logistics.',
    bullets: ['Bulk pricing tier', 'Disease-free certificates', 'Special transport logistics', 'Root-secure containers']
  },
  {
    id: 's2',
    icon: Palette,
    title: 'Landscape Design & Installation',
    description: 'Nurture a premium garden layout tailored to your villa, rooftop, balcony, or workspace. Our landscaping architects coordinate from layout drafting through soil prep and final execution.',
    bullets: ['Theme gardens (Zen, Tropical)', 'Soil solarization inclusion', 'Auto-irrigation setups', 'Complementary consultation']
  },
  {
    id: 's3',
    icon: Layers,
    title: 'Vertical Gardens & Green Walls',
    description: 'Transform blank boundary walls or building corridors into breathing green structures. Great for commercial cafes, hotel lobbies, and urban balconies with limited floor area.',
    bullets: ['Drip irrigation modules', 'Automated feeding lines', 'Special lightweight media', 'Biophilic design guidelines']
  },
  {
    id: 's4',
    icon: Scissors,
    title: 'Bonsai Styling & Maintenance',
    description: 'Professional training, pruning, wire adjustment, and repotting for antique Bonsai specimens. Handled directly by senior nursery specialists with decades of experience.',
    bullets: ['Root pruning & repotting', 'Aesthetic wiring & shaping', 'Soil rejuvenation mixes', 'Emergency plant rehabilitation']
  }
];

const formatDateTime = (dateTimeStr) => {
  if (!dateTimeStr) return '';
  try {
    const date = new Date(dateTimeStr);
    if (isNaN(date.getTime())) return dateTimeStr;
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return dateTimeStr;
  }
};

const Services = () => {
  const { whatsappNumber, currentUser } = useNursery();
  const [showModal, setShowModal] = useState(false);
  // eslint-disable-next-line no-unused-vars
  const [activeService, setActiveService] = useState('');

  const [bookingForm, setBookingForm] = useState({
    name: currentUser?.name || '',
    location: currentUser?.address || '',
    serviceType: '',
    dateTime: '',
    notes: ''
  });

  // Autofill from current session if logged in
  useEffect(() => {
    if (currentUser) {
      setBookingForm(prev => ({
        ...prev,
        name: currentUser.name || '',
        location: currentUser.address || ''
      }));
    }
  }, [currentUser]);

  const handleOpenBooking = (serviceTitle) => {
    setActiveService(serviceTitle);
    setBookingForm(prev => ({
      ...prev,
      serviceType: serviceTitle,
      dateTime: '',
      notes: ''
    }));
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBookingForm(prev => ({ ...prev, [name]: value }));
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();

    const formattedDateTime = formatDateTime(bookingForm.dateTime);

    // Compile WhatsApp booking text
    const textMessage = `Hello Sivanjaneya Nursery,\nI want to book a garden consultation:\n- Name: ${bookingForm.name}\n- Location: ${bookingForm.location}\n- Service Type: ${bookingForm.serviceType}\n- Date & Time: ${formattedDateTime}\n- Notes: ${bookingForm.notes}\nThank you.`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(textMessage)}`;

    // Redirect to WhatsApp
    window.open(whatsappUrl, '_blank');
    
    // Reset Form fields
    setBookingForm({
      name: currentUser?.name || '',
      location: currentUser?.address || '',
      serviceType: '',
      dateTime: '',
      notes: ''
    });
    setShowModal(false);
  };

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-12 text-left max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Professional Solutions
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Our Services
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            Beyond cultivating healthy plants, Sivanjaneya Nursery provides expert horticultural consulting, landscape design, and bulk logistics to bring nature to your spaces.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16 text-left">
          {SERVICES_LIST.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                key={srv.id}
                className="glass-card p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex flex-col justify-between"
              >
                <div>
                  <div className="bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 p-3.5 rounded-2xl w-fit mb-5">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="font-serif font-bold text-xl text-gray-900 dark:text-white mb-3">
                    {srv.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-6 font-medium">
                    {srv.description}
                  </p>

                  <div className="space-y-2 mb-6">
                    {srv.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-center gap-2 text-xs font-bold text-gray-650 dark:text-gray-350">
                        <CheckCircle className="w-4 h-4 text-primary-500 shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => handleOpenBooking(srv.title)}
                  className="w-full py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer hover:scale-101"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Consultation</span>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Highlight Section */}
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-primary-950/15 via-[#0b1f14]/10 to-transparent flex flex-col sm:flex-row items-center justify-between gap-6 text-left">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary-500 bg-primary-100/30 dark:bg-primary-950/20 px-2 py-0.5 rounded">
              <Sparkles className="w-3 h-3 text-amber-500" />
              Special Projects
            </span>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-gray-950 dark:text-white">
              Looking for Rare Imports?
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              Under Dr. Mallu Veerendra Kumar's direction, we import premium, rare varieties of foliage plants from global botanical hubs. Send us your wishlist.
            </p>
          </div>
          <button
            onClick={() => handleOpenBooking('Special Import (Rare Varieties)')}
            className="px-6 py-3.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold shadow-md cursor-pointer shrink-0"
          >
            Inquire Rare Varieties
          </button>
        </div>

        {/* Booking Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-white dark:bg-[#0b1f14] border border-gray-250 dark:border-green-950/40 rounded-3xl w-full max-w-lg p-6 sm:p-8 relative shadow-2xl"
              >
                {/* Close */}
                <button
                  onClick={() => setShowModal(false)}
                  className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl text-gray-500 cursor-pointer"
                  aria-label="Close Booking Modal"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="font-serif font-bold text-2xl text-gray-900 dark:text-white mb-1.5 text-left">
                  Book Consultation
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 text-left font-semibold">
                  Specify details to setup an appointment. Form will redirect to WhatsApp.
                </p>

                <form onSubmit={handleBookingSubmit} className="space-y-4 text-left">
                  <div>
                    <label htmlFor="modalName" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="modalName"
                      name="name"
                      required
                      value={bookingForm.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="modalLocation" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1">
                      Location / Address
                    </label>
                    <input
                      type="text"
                      id="modalLocation"
                      name="location"
                      required
                      placeholder="e.g. Rajahmundry, Kadiyam, or Villa name"
                      value={bookingForm.location}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="modalServiceType" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1">
                      Service Category
                    </label>
                    <input
                      type="text"
                      id="modalServiceType"
                      name="serviceType"
                      required
                      readOnly
                      value={bookingForm.serviceType}
                      className="w-full px-4 py-2.5 bg-gray-150 dark:bg-gray-900 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-bold text-gray-500 focus:outline-none cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="modalDateTime" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1">
                      Preferred Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      id="modalDateTime"
                      name="dateTime"
                      required
                      value={bookingForm.dateTime}
                      onChange={handleInputChange}
                      onClick={(e) => {
                        try {
                          if (e.target.showPicker) e.target.showPicker();
                        } catch (err) {
                          // ignore if unsupported
                        }
                      }}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-950 dark:text-white cursor-pointer dark:[color-scheme:dark]"
                    />
                  </div>

                  <div>
                    <label htmlFor="modalNotes" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1">
                      Consultation Details
                    </label>
                    <textarea
                      id="modalNotes"
                      name="notes"
                      rows="3"
                      placeholder="Specify project scope, approximate area size, plants wanted..."
                      value={bookingForm.notes}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Clock className="w-4.5 h-4.5" />
                    <span>Send Booking Request (WhatsApp)</span>
                  </button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Services;
