import React from 'react';
import { Link } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import { Heart, ShoppingCart, Sun, Droplets, Gauge, Send } from 'lucide-react';
import { motion } from 'framer-motion';

const PlantCard = ({ plant }) => {
  const { addToCart, favorites, toggleFavorite, whatsappNumber } = useNursery();
  const isFav = favorites.includes(plant.id);

  const [isLoaded, setIsLoaded] = React.useState(false);

  const stockColors = {
    'In Stock': 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300 border-green-200/50',
    'Low Stock': 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/50',
    'Out of Stock': 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200/50',
  };

  // Direct WhatsApp quote template query generator
  const getWhatsAppBuyUrl = () => {
    const message = `Hello Sivanjaneya Nursery,\nI am interested in ${plant.name} (Quantity: 1).\nPlease share:\nPrice\nAvailability\nDelivery Details\nThank you.`;
    return `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(message)}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col h-full border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-100 bg-white dark:bg-[#0b1f14] shadow-sm hover:shadow-md transition-all duration-350"
    >
      {/* Plant Image Container */}
      <div className="relative h-64 sm:h-72 lg:h-80 flex items-center justify-center overflow-hidden bg-gray-50/50 dark:bg-[#07170e]/50 group">
        <Link to={`/plant/${plant.id}`} className="w-full h-full flex items-center justify-center p-2">
          <img
            src={plant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'}
            alt={plant.name}
            loading="lazy"
            onLoad={() => setIsLoaded(true)}
            className={`w-full h-full object-contain transition-all duration-500 ease-out group-hover:scale-105 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </Link>
        
        {/* Favorite Button Overlay */}
        <button
          onClick={() => toggleFavorite(plant.id)}
          className="absolute top-3 right-3 p-2 rounded-full glass-panel hover:bg-white dark:hover:bg-gray-950 text-gray-600 dark:text-gray-300 hover:text-red-500 dark:hover:text-red-400 transition-colors shadow-md z-10 cursor-pointer"
          aria-label={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart className={`w-4.5 h-4.5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Stock Status Badge */}
        <span className={`absolute bottom-3 left-3 text-xs font-semibold px-2.5 py-0.5 rounded-full border shadow-sm ${stockColors[plant.stockStatus] || 'bg-gray-100 text-gray-800'}`}>
          {plant.stockStatus}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-grow text-left">
        {/* Category & Tag Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            {plant.category}
          </span>
          {plant.isAirPurifying && (
            <span className="text-[9px] font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-0.5 rounded">
              Air Purifying
            </span>
          )}
          {plant.isPetFriendly && (
            <span className="text-[9px] font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 px-2 py-0.5 rounded">
              Pet Friendly
            </span>
          )}
        </div>

        {/* Title & Scientific Name */}
        <Link to={`/plant/${plant.id}`} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors mb-1.5">
          <h3 className="font-serif font-bold text-base sm:text-lg text-gray-900 dark:text-gray-100 leading-snug">
            {plant.name}
          </h3>
          {plant.scientificName && (
            <span className="block text-xs text-gray-450 dark:text-gray-400 italic font-medium">
              {plant.scientificName}
            </span>
          )}
        </Link>

        {/* Quick Attributes Row */}
        <div className="py-2.5 my-2 border-y border-gray-100 dark:border-gray-800 text-[11px] text-gray-550 dark:text-gray-400 space-y-1.5">
          <div className="flex items-center gap-2">
            <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="font-bold text-gray-705 dark:text-gray-300">Sunlight:</span>
            <span className="font-semibold text-gray-600 dark:text-gray-400">{plant.sunlight}</span>
          </div>
          <div className="flex items-center gap-2">
            <Droplets className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="font-bold text-gray-705 dark:text-gray-300">Watering:</span>
            <span className="font-semibold text-gray-600 dark:text-gray-400">{plant.water}</span>
          </div>
          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-primary-500 shrink-0" />
            <span className="font-bold text-gray-705 dark:text-gray-300">Maintenance:</span>
            <span className="font-semibold text-gray-600 dark:text-gray-400">{plant.maintenance} Care</span>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className="text-lg sm:text-xl font-bold text-primary-750 dark:text-primary-400">
            ₹{plant.price}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Direct WhatsApp Purchase */}
            <a
              href={getWhatsAppBuyUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all shadow-sm hover:shadow-md flex items-center justify-center cursor-pointer"
              title="Get Quote on WhatsApp"
            >
              <Send className="w-4 h-4" />
            </a>

            {/* Add to Cart */}
            <button
              onClick={() => addToCart(plant, 1)}
              disabled={plant.stockStatus === 'Out of Stock'}
              className="p-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-200 disabled:dark:bg-gray-800 disabled:text-gray-400 text-white rounded-xl transition-all shadow-sm hover:shadow-md flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              title="Add to Cart"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PlantCard;
