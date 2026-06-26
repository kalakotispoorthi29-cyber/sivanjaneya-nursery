import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import { 
  Heart, 
  ShoppingCart, 
  Send, 
  Sun, 
  Droplets, 
  Gauge, 
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  RotateCw,
  Info,
  Calendar,
  ChevronDown,
  Star,
  X
} from 'lucide-react';
import ImageUpload from '../components/ImageUpload';
import { motion, AnimatePresence } from 'framer-motion';

const FAQ_ITEMS = [
  {
    q: 'How frequently should I repot this plant?',
    a: 'We recommend repotting once every 12-18 months. Choose a container that is 2 inches larger in diameter than the current pot. Ensure fresh organic compost is added at the root base.'
  },
  {
    q: 'What type of soil works best for this plant?',
    a: 'Sivanjaneya plants are nurtured in solarized red soil mixed with 30% organic vermicompost and neem cake powder for natural pest defense. Avoid heavy clay that holds water.'
  },
  {
    q: 'What should I do if leaves turn yellow?',
    a: 'Yellow leaves are usually a sign of overwatering or light mismatch. Let the soil dry completely before the next watering, and move the plant closer to bright indirect light.'
  }
];

const PlantDetails = () => {
  const { id } = useParams();
  const { plants, addToCart, favorites, toggleFavorite, whatsappNumber, reviews, addReview } = useNursery();
  
  const [quantity, setQuantity] = useState(1);

  const plantReviews = useMemo(() => {
    return (reviews || []).filter(r => r.plantId === id && r.status === 'approved');
  }, [reviews, id]);

  const averageRating = useMemo(() => {
    if (plantReviews.length === 0) return 0;
    const sum = plantReviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / plantReviews.length) * 10) / 10;
  }, [plantReviews]);
  const [activeTab, setActiveTab] = useState('description');
  const [activeImage, setActiveImage] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  // 360 View Mode State
  const [is360Mode, setIs360Mode] = useState(false);
  const [spinRotation, setSpinRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  // Find active plant
  const plant = useMemo(() => {
    return plants.find(p => p.id === id);
  }, [plants, id]);

  // Sync recently viewed in localStorage
  useEffect(() => {
    if (plant) {
      const saved = localStorage.getItem('nursery_recently_viewed') || '[]';
      try {
        let ids = JSON.parse(saved);
        ids = ids.filter(savedId => savedId !== plant.id);
        ids.unshift(plant.id);
        localStorage.setItem('nursery_recently_viewed', JSON.stringify(ids.slice(0, 10)));
      } catch (err) {
        console.error(err);
      }
    }
  }, [plant]);

  // Initialize main image
  useEffect(() => {
    if (plant && plant.images && plant.images.length > 0) {
      setActiveImage(plant.images[0]);
    } else {
      setActiveImage('https://images.unsplash.com/photo-1545241047-6083a3684587?w=500');
    }
    setQuantity(1);
    setIs360Mode(false);
    setSpinRotation(0);
  }, [plant]);

  if (!plant) {
    return (
      <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 flex flex-col items-center justify-center py-16 px-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4 animate-bounce" />
        <h2 className="font-serif font-bold text-2xl mb-2">Plant Not Found</h2>
        <p className="text-sm text-gray-500 mb-6">The plant species you are looking for does not exist in our catalog.</p>
        <Link to="/catalog" className="px-6 py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl transition-all">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isFav = favorites.includes(plant.id);

  // Filter 3 related plants from the same category
  const relatedPlants = plants
    .filter(p => p.category === plant.category && p.id !== plant.id)
    .slice(0, 3);

  const getWhatsAppBuyUrl = () => {
    const message = `Hello Sivanjaneya Nursery,\nI am interested in ${plant.name} (Quantity: ${quantity}).\nPlease share:\nPrice\nAvailability\nDelivery Details\nThank you.`;
    return `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
  };

  const handleAddToCart = () => {
    addToCart(plant, quantity);
  };

  // Drag handlers for interactive 360° product spinner simulation
  const handleMouseDown = (e) => {
    if (!is360Mode) return;
    setIsDragging(true);
    setStartX(e.pageX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !is360Mode) return;
    const currentX = e.pageX;
    const diffX = currentX - startX;
    // Map drag offset to rotation angles
    setSpinRotation(prev => (prev + diffX * 0.4) % 360);
    setStartX(currentX);
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  // Touch support for mobiles
  const handleTouchStart = (e) => {
    if (!is360Mode || e.touches.length === 0) return;
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !is360Mode || e.touches.length === 0) return;
    const currentX = e.touches[0].clientX;
    const diffX = currentX - startX;
    setSpinRotation(prev => (prev + diffX * 0.4) % 360);
    setStartX(currentX);
  };

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Back Link */}
        <Link 
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary-600 dark:text-primary-400 hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </Link>

        {/* Plant Core Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-12">
          
          {/* Images Gallery & 360 View Switcher */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="perspective-1000">
              <motion.div 
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleMouseUpOrLeave}
                style={{ 
                  transformStyle: 'preserve-3d',
                  transform: is360Mode ? `rotateY(${spinRotation}deg)` : 'rotateY(0deg)',
                  cursor: is360Mode ? (isDragging ? 'grabbing' : 'grab') : 'default'
                }}
                className="relative pt-[95%] rounded-3xl overflow-hidden border border-gray-250 dark:border-green-950/20 shadow-sm bg-white dark:bg-[#0b1f14] transition-transform duration-100 ease-out select-none"
              >
                <img
                  src={activeImage}
                  alt={plant.name}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                
                {/* 360 indicator tag overlay */}
                {is360Mode && (
                  <div className="absolute inset-0 bg-black/10 flex flex-col items-center justify-center pointer-events-none">
                    <div className="bg-black/60 text-white px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Drag to spin 360°</span>
                    </div>
                  </div>
                )}

                {/* Favorite Button */}
                <button
                  onClick={() => toggleFavorite(plant.id)}
                  className="absolute top-4 right-4 p-2.5 rounded-full glass-panel hover:bg-white dark:hover:bg-gray-950 text-gray-600 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-colors shadow-md z-10 cursor-pointer"
                  aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                </button>
              </motion.div>
            </div>

            {/* Selector controls for 360 mode and normal photos */}
            <div className="flex justify-between items-center gap-4">
              {/* Thumbnails Row */}
              <div className="flex gap-2">
                {plant.images && plant.images.map((img, idx) => (
                  <button
                    key={idx}
                    disabled={is360Mode}
                    onClick={() => setActiveImage(img)}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white dark:bg-gray-900 ${
                      activeImage === img && !is360Mode ? 'border-primary-600 shadow-sm' : 'border-gray-200 dark:border-green-950/40 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* 360 Button Switcher */}
              <button
                onClick={() => setIs360Mode(!is360Mode)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                  is360Mode 
                    ? 'bg-amber-600 border-amber-600 text-white shadow-sm' 
                    : 'bg-white dark:bg-[#020a05] border-gray-250 dark:border-green-950/30 text-gray-650'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>360° View</span>
              </button>
            </div>
          </div>

          {/* Plant Purchase Info Details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Meta Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-primary-650 dark:text-primary-400">
                {plant.category}
              </span>
              <span className={`text-xs font-semibold px-3 py-0.5 rounded-full border ${
                plant.stockStatus === 'In Stock' 
                  ? 'bg-green-50 text-green-750 border-green-200/40 dark:bg-green-950/40 dark:text-green-300'
                  : 'bg-amber-50 text-amber-750 border-amber-200/40 dark:bg-amber-950/40 dark:text-amber-300'
              }`}>
                {plant.stockStatus}
              </span>
              {plant.isAirPurifying && (
                <span className="text-xs font-semibold bg-blue-50 text-blue-755 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/40 px-3 py-0.5 rounded-full">
                  Air Purifying
                </span>
              )}
            </div>

            {/* Titles */}
            <div className="space-y-1">
              <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-955 dark:text-white leading-tight">
                {plant.name}
              </h1>
              {plant.scientificName && (
                <span className="text-sm italic font-semibold text-gray-450 dark:text-gray-400 block">
                  {plant.scientificName}
                </span>
              )}
              {plantReviews.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-[#ecc347] font-extrabold mt-1.5">
                  <div className="flex text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 fill-[#ecc347] ${i < Math.round(averageRating) ? 'text-[#ecc347]' : 'text-gray-300 dark:text-gray-700'}`} />
                    ))}
                  </div>
                  <span className="text-gray-900 dark:text-white">{averageRating} ({plantReviews.length} reviews)</span>
                </div>
              )}
            </div>

            {/* Price tag */}
            <div className="text-2xl sm:text-3xl font-extrabold text-primary-750 dark:text-primary-400">
              ₹{plant.price}
            </div>

            {/* Quick Metrics Icons */}
            <div className="grid grid-cols-3 gap-3 max-w-md p-4 bg-white dark:bg-[#0b1f14]/50 border border-gray-200 dark:border-green-950/20 rounded-2xl">
              <div className="flex flex-col items-center justify-center p-2 text-center">
                <Sun className="w-5 h-5 text-amber-500 mb-1" />
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Sunlight</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate w-full">{plant.sunlight}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-2 text-center border-x border-gray-150 dark:border-green-950/25">
                <Droplets className="w-5 h-5 text-blue-500 mb-1" />
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Watering</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate w-full">{plant.water}</span>
              </div>
              <div className="flex flex-col items-center justify-center p-2 text-center">
                <Gauge className="w-5 h-5 text-primary-500 mb-1" />
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Care Level</span>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate w-full">{plant.maintenance} Maintenance</span>
              </div>
            </div>

            {/* Description Short */}
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              {plant.description}
            </p>

            {/* Action panel */}
            <div className="space-y-4 pt-4 border-t border-gray-150 dark:border-green-950/25">
              <div className="flex flex-wrap items-center gap-4">
                
                {/* Quantity adjuster */}
                <div className="flex items-center border border-gray-250 dark:border-green-950/40 rounded-xl bg-white dark:bg-transparent p-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center font-bold text-lg hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-sm text-gray-950 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-10 h-10 flex items-center justify-center font-bold text-lg hover:bg-gray-100 dark:hover:bg-gray-900 rounded-lg cursor-pointer"
                  >
                    +
                  </button>
                </div>

                {/* Direct WhatsApp Quote */}
                <a
                  href={getWhatsAppBuyUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-101 duration-200 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Get Quote on WhatsApp</span>
                </a>

                {/* Add to Cart */}
                <button
                  onClick={handleAddToCart}
                  disabled={plant.stockStatus === 'Out of Stock'}
                  className="px-6 py-3.5 bg-primary-600 hover:bg-primary-750 disabled:bg-gray-200 disabled:dark:bg-gray-800 disabled:text-gray-400 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-101 duration-200 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Information Tabs Panel */}
        <div className="glass-card rounded-3xl border border-gray-200 dark:border-gray-855 p-6 sm:p-8 mb-12 bg-white dark:bg-[#0b1f14]">
          {/* Tab selectors */}
          <div className="flex border-b border-gray-150 dark:border-green-950/20 gap-4 mb-6">
            <button
              onClick={() => setActiveTab('description')}
              className={`pb-3 text-xs sm:text-sm font-bold transition-all relative cursor-pointer ${
                activeTab === 'description' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-650'
              }`}
            >
              Species Overview
              {activeTab === 'description' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('care')}
              className={`pb-3 text-xs sm:text-sm font-bold transition-all relative cursor-pointer ${
                activeTab === 'care' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-650'
              }`}
            >
              Horticulture Care Guide
              {activeTab === 'care' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500 rounded-full" />
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="space-y-4">
            {activeTab === 'description' ? (
              <div className="space-y-4 text-xs sm:text-sm">
                <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white">Nursery Details</h3>
                <p className="text-gray-500 dark:text-gray-450 leading-relaxed font-semibold">
                  {plant.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-500" />
                    <span className="font-bold">Nurtured with 100% organic compost</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-500" />
                    <span className="font-bold">Soil solarized & disease-screened</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-500" />
                    <span className="font-bold">Height / Container: {plant.size} size</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary-500" />
                    <span className="font-bold">Air Pot / Root bag transfers</span>
                  </div>
                </div>
              </div>
            ) : (
              // Care Tab
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm">
                <div className="space-y-4">
                  <h4 className="font-serif font-bold text-base text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-amber-500" />
                    Basic Instructions
                  </h4>
                  <div className="space-y-3 font-semibold text-gray-500 dark:text-gray-450">
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Sunlight Requirements:</strong> {plant.careGuide?.light || 'Bright indirect light'}</p>
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Water Schedule:</strong> {plant.careGuide?.water || 'Water when topsoil dries'}</p>
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Temperature:</strong> {plant.careGuide?.temperature || '15°C to 35°C'}</p>
                  </div>
                </div>

                <div className="space-y-4 border-y sm:border-y-0 sm:border-x border-gray-150 dark:border-green-950/20 py-6 sm:py-0 sm:px-6">
                  <h4 className="font-serif font-bold text-base text-gray-900 dark:text-white flex items-center gap-1.5">
                    <RotateCw className="w-4 h-4 text-primary-500" />
                    Nourishment & Growth
                  </h4>
                  <div className="space-y-3 font-semibold text-gray-500 dark:text-gray-450">
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Fertilizer Schedule:</strong> {plant.careGuide?.fertilizer || 'Feed organic compost monthly'}</p>
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Growth Rate:</strong> {plant.careGuide?.growth || 'Medium growth rate'}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-serif font-bold text-base text-gray-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    Season Guidelines
                  </h4>
                  <div className="space-y-3 font-semibold text-gray-500 dark:text-gray-455">
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Monsoon & Winter:</strong> Reduce watering frequency to once in 10-14 days. Avoid fertilizer application during dormant cold phases.</p>
                    <p><strong className="text-gray-900 dark:text-white block uppercase text-[10px] tracking-wider mb-0.5">Summer Season:</strong> Increase watering frequency (misting leaves helps cool foliage). Ensure afternoon shade for delicate foliage.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FAQ Accordion Panel */}
        <div className="glass-card rounded-3xl border border-gray-200 dark:border-gray-850 p-6 sm:p-8 mb-12 bg-white dark:bg-[#0b1f14]">
          <h3 className="font-serif font-bold text-xl text-gray-909 dark:text-white mb-6 flex items-center gap-1.5">
            <HelpCircle className="w-5.5 h-5.5 text-primary-550" />
            Frequently Asked Questions
          </h3>

          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, index) => (
              <div 
                key={index}
                className="border-b border-gray-150 dark:border-green-950/20 pb-3.5 last:border-b-0 last:pb-0"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full flex items-center justify-between font-serif font-bold text-sm sm:text-base text-gray-850 dark:text-gray-100 py-2.5 text-left cursor-pointer hover:text-primary-600 dark:hover:text-primary-400"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold leading-relaxed pt-1.5 pb-2">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews Section */}
        <ReviewsSection 
          plantId={plant.id} 
          plantReviews={plantReviews} 
          averageRating={averageRating} 
          addReview={addReview} 
        />

        {/* Related Greenery */}
        {relatedPlants.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-serif font-bold text-2xl text-gray-900 dark:text-white text-left">
              Related Greenery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedPlants.map((relPlant) => (
                <div key={relPlant.id} className="h-full">
                  <div className="relative pt-[70%] rounded-2xl overflow-hidden mb-3 group border border-gray-200 dark:border-green-950/20 bg-white dark:bg-gray-900">
                    <Link to={`/plant/${relPlant.id}`}>
                      <img
                        src={relPlant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'}
                        alt={relPlant.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                    </Link>
                  </div>
                  <div className="text-left space-y-1">
                    <Link to={`/plant/${relPlant.id}`} className="font-serif font-bold text-base hover:text-primary-600 block text-gray-900 dark:text-gray-150 leading-tight">
                      {relPlant.name}
                    </Link>
                    <span className="text-sm font-extrabold text-primary-700 dark:text-primary-400 block">₹{relPlant.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const ReviewsSection = ({ plantId, plantReviews, averageRating, addReview }) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [image, setImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activeReviewImage, setActiveReviewImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      alert('Please fill in all required fields.');
      return;
    }
    setIsSubmitting(true);
    try {
      await addReview({
        plantId,
        name,
        rating,
        comment,
        image: image || null,
        status: 'pending',
        featured: false
      });
      setSuccess(true);
      setName('');
      setRating(5);
      setComment('');
      setImage('');
      setTimeout(() => {
        setSuccess(false);
        setShowForm(false);
      }, 5000);
    } catch (err) {
      console.error(err);
      alert('Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-card rounded-3xl border border-gray-200 dark:border-gray-850 p-6 sm:p-8 mb-12 bg-white dark:bg-[#0b1f14] text-left">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-150 dark:border-green-950/20 pb-5 mb-6">
        <div>
          <h3 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-1.5">
            <Star className="w-5.5 h-5.5 text-[#ecc347] fill-[#ecc347]" />
            Customer Reviews & Ratings
          </h3>
          <p className="text-xs text-gray-555 dark:text-gray-400 mt-1 font-semibold">
            {plantReviews.length === 0 
              ? 'No reviews yet. Share your experience with this plant!'
              : `Based on ${plantReviews.length} approved reviews`
            }
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition self-start sm:self-center cursor-pointer"
        >
          {showForm ? 'Cancel Review' : 'Write a Review'}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-b border-gray-150 dark:border-green-950/15 pb-6 mb-6"
          >
            {success ? (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-450 font-bold text-xs sm:text-sm">
                Thank you! Your review has been submitted for moderation and will appear publicly once approved.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
                <h4 className="font-bold text-xs sm:text-sm text-white">Share Your Plant Feedback</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Your Name *</label>
                    <input
                      type="text" required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Somilla D. Silva"
                      className="w-full px-3.5 py-2 bg-white dark:bg-[#020a05]/30 border border-gray-250 dark:border-green-950/40 rounded-xl text-gray-905 dark:text-white text-xs sm:text-sm focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Rating *</label>
                    <div className="flex items-center gap-1 h-9">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="text-amber-505 hover:scale-110 transition cursor-pointer"
                        >
                          <Star 
                            className={`w-6 h-6 ${
                              (hoverRating || rating) >= star 
                                ? 'fill-[#ecc347] text-[#ecc347]' 
                                : 'text-gray-300 dark:text-gray-700'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Review Text *</label>
                  <textarea
                    rows="3" required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about the root health, leaf quality, growth progress..."
                    className="w-full px-3.5 py-2 bg-white dark:bg-[#020a05]/30 border border-gray-250 dark:border-green-950/40 rounded-xl text-gray-905 dark:text-white text-xs sm:text-sm focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Upload Plant Photo (Optional)</label>
                  <ImageUpload 
                    images={image ? [image] : []}
                    onChange={(url) => setImage(url)}
                    multiple={false}
                    folder="reviews"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-[#10b981] hover:bg-emerald-600 disabled:bg-gray-700 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reviews List */}
      {plantReviews.length === 0 ? (
        <div className="text-center py-8 text-gray-500 font-semibold text-xs sm:text-sm">
          No reviews for this plant yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div className="space-y-5 divide-y divide-gray-150 dark:divide-green-955/15">
          {plantReviews.map((review, idx) => (
            <div key={review.id} className="pt-5 first:pt-0 flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-2 flex-grow text-left">
                <div className="flex text-amber-500 items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3.5 h-3.5 ${
                        i < review.rating ? 'fill-[#ecc347] text-[#ecc347]' : 'text-gray-300 dark:text-gray-750'
                      }`} 
                    />
                  ))}
                  <span className="text-xs font-bold text-gray-400 ml-1.5">{review.rating}.0</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-705 dark:text-gray-300 italic leading-relaxed font-semibold">
                  "{review.comment}"
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-[#10b981] flex items-center justify-center font-bold text-xs uppercase border border-[#10b981]/20">
                    {review.name.charAt(0)}
                  </div>
                  <div className="text-[11px] sm:text-xs">
                    <span className="text-gray-900 dark:text-white font-extrabold block">{review.name}</span>
                    <span className="text-gray-400 font-normal block">{review.date} {review.location ? `· ${review.location}` : ''}</span>
                  </div>
                </div>
              </div>

              {review.image && (
                <div className="shrink-0 max-w-[100px] max-h-[100px] w-24 h-24 rounded-2xl overflow-hidden border border-gray-250 dark:border-green-950/20 bg-gray-150 cursor-pointer shadow-sm" onClick={() => setActiveReviewImage(review.image)}>
                  <img src={review.image} alt="User upload" className="w-full h-full object-cover hover:scale-105 transition" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox for Review Photo */}
      <AnimatePresence>
        {activeReviewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveReviewImage(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="relative max-w-2xl max-h-[80vh]"
            >
              <img src={activeReviewImage} alt="Review upload high res" className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl" />
              <button 
                onClick={() => setActiveReviewImage(null)} 
                className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-full hover:bg-black/85 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlantDetails;
