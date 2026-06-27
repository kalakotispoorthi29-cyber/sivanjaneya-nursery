import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import PlantCard from '../components/PlantCard';
import { PlantCardSkeleton } from '../components/SkeletonLoader';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  SlidersHorizontal, 
  ArrowUpDown, 
  Grid, 
  List, 
  X, 
  RefreshCw,
  Info,
  Scale,
  Eye,
  Trash2,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const Catalog = () => {
  const { plants, loading, addToCart, settings, dynamicCategories } = useNursery();
  
  const PORTFOLIO_CATEGORIES = useMemo(() => {
    return ['All', ...dynamicCategories];
  }, [dynamicCategories]);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSunlight, setSelectedSunlight] = useState('All');
  const [selectedMaintenance, setSelectedMaintenance] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState('name-asc');
  
  // Layout view State
  const [viewMode, setViewMode] = useState('grid');
  // Mobile Filter Panel Toggle
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Plant Comparison State
  const [compareList, setCompareList] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // Recently Viewed State
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Sync category filter from URL search param if present
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
      setSearchParams({});
    }
  }, [searchParams]);

  // Load Recently Viewed from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('nursery_recently_viewed');
    if (saved && plants.length > 0) {
      try {
        const ids = JSON.parse(saved);
        // Map ids back to actual plant items, limit to 4
        const items = ids
          .map(id => plants.find(p => p.id === id))
          .filter(Boolean)
          .slice(0, 4);
        setRecentlyViewed(items);
      } catch (err) {
        console.error(err);
      }
    }
  }, [plants]);

  const sunlights = ['All', 'Full Sun', 'Bright Indirect Light', 'Low to Partial Shade', 'Shade'];
  const sizes = ['All', 'Small', 'Medium', 'Large'];
  const maintenances = ['All', 'Very Low', 'Low', 'Medium', 'High'];

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSunlight('All');
    setSelectedMaintenance('All');
    setSelectedSize('All');
    setOnlyInStock(false);
    setSortBy('name-asc');
  };

  // Filter and Sort Logic
  const filteredPlants = useMemo(() => {
    let result = [...plants];

    // Search Query (Name, Scientific Name, Description)
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        (p.scientificName && p.scientificName.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
      );
    }

    // Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Sunlight Filter
    if (selectedSunlight !== 'All') {
      result = result.filter(p => p.sunlight && p.sunlight.toLowerCase().includes(selectedSunlight.toLowerCase()));
    }

    // Maintenance Filter
    if (selectedMaintenance !== 'All') {
      result = result.filter(p => p.maintenance === selectedMaintenance);
    }

    // Size Filter
    if (selectedSize !== 'All') {
      result = result.filter(p => p.size === selectedSize);
    }

    // Stock Status Filter
    if (onlyInStock) {
      result = result.filter(p => p.stockStatus === 'In Stock');
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0;
    });

    return result;
  }, [plants, searchQuery, selectedCategory, selectedSunlight, selectedMaintenance, selectedSize, onlyInStock, sortBy]);

  // Compare handlers
  const handleToggleCompare = (plant) => {
    setCompareList(prev => {
      const exists = prev.find(p => p.id === plant.id);
      if (exists) {
        return prev.filter(p => p.id !== plant.id);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 plants at once.');
        return prev;
      }
      return [...prev, plant];
    });
  };

  const handleClearCompare = () => {
    setCompareList([]);
  };

  const gridVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
        <div className="mb-10 text-left max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Green Catalog
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Explore Our Plants
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            Discover a wide variety of fresh plants cultivated with organic care at our Kadiyam nursery. Fast delivery to your doorstep and full support.
          </p>
        </div>

        {/* Toolbar Section */}
        <div className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row gap-4 justify-between items-center mb-8 bg-white/50 dark:bg-[#0b1f14]/50 shadow-sm">
          {/* Search Input */}
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search plants, botanical names..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full bg-white dark:bg-[#020a05]/70 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-gray-900 dark:text-white"
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>

            {/* Sort Dropdown */}
            <div className="relative flex items-center bg-white dark:bg-[#020a05]/70 border border-gray-250 dark:border-green-950/40 rounded-xl px-3 py-2 text-sm font-semibold">
              <ArrowUpDown className="w-4 h-4 text-gray-450 mr-2" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-gray-700 dark:text-gray-300 focus:outline-none pr-4 cursor-pointer text-xs sm:text-sm font-bold"
              >
                <option value="name-asc" className="dark:bg-[#020a05]">Name: A to Z</option>
                <option value="name-desc" className="dark:bg-[#020a05]">Name: Z to A</option>
                <option value="price-asc" className="dark:bg-[#020a05]">Price: Low to High</option>
                <option value="price-desc" className="dark:bg-[#020a05]">Price: High to Low</option>
              </select>
            </div>

            {/* Grid/List toggles */}
            <div className="hidden sm:flex border border-gray-250 dark:border-green-950/40 rounded-xl p-1 bg-white dark:bg-[#020a05]/70">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-650'}`}
                aria-label="Grid View"
              >
                <Grid className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400' : 'text-gray-400 hover:text-gray-650'}`}
                aria-label="List View"
              >
                <List className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Desktop Left Sidebar Filters */}
          <aside className="hidden lg:block w-72 shrink-0 glass-card p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white/40 dark:bg-[#0b1f14]/30 text-left sticky top-24">
            <div className="flex justify-between items-center mb-6 border-b border-gray-150 dark:border-green-950/20 pb-3">
              <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4.5 h-4.5 text-primary-600 dark:text-primary-400" />
                Filters
              </h3>
              <button 
                onClick={resetFilters}
                className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 cursor-pointer font-bold"
              >
                <RefreshCw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Category Filter */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Category</h4>
              <div className="space-y-1.5 max-h-60 overflow-y-auto scrollbar-none pr-1">
                {PORTFOLIO_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs sm:text-sm transition-all font-semibold flex justify-between items-center cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-primary-600 text-white font-bold'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900/60'
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </button>
                ))}
              </div>
            </div>



            {/* Sunlight Requirements */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Sunlight</h4>
              <div className="flex flex-wrap gap-1.5">
                {sunlights.map(sun => (
                  <button
                    key={sun}
                    onClick={() => setSelectedSunlight(sun)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selectedSunlight === sun
                        ? 'bg-primary-600 text-white border-primary-600 font-bold'
                        : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40 hover:border-primary-500'
                    }`}
                  >
                    {sun}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Filter */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Plant Size</h4>
              <div className="grid grid-cols-2 gap-1.5">
                {sizes.map(sz => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-primary-600 text-white border-primary-600 font-bold'
                        : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40 hover:border-primary-500'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Maintenance Filter */}
            <div className="mb-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Maintenance</h4>
              <div className="grid grid-cols-2 gap-1.5">
                {maintenances.map(maint => (
                  <button
                    key={maint}
                    onClick={() => setSelectedMaintenance(maint)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selectedMaintenance === maint
                        ? 'bg-primary-600 text-white border-primary-600 font-bold'
                        : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40 hover:border-primary-500'
                    }`}
                  >
                    {maint}
                  </button>
                ))}
              </div>
            </div>

            {/* Stock Switch */}
            <div className="pt-4 border-t border-gray-150 dark:border-green-950/20 flex items-center justify-between">
              <label htmlFor="inStockOnly" className="text-xs font-bold uppercase tracking-wider text-gray-655 dark:text-gray-455 cursor-pointer">
                In Stock Only
              </label>
              <button
                id="inStockOnly"
                onClick={() => setOnlyInStock(!onlyInStock)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  onlyInStock ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    onlyInStock ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </aside>

          {/* Plant Grid / Products Section */}
          <div className="flex-grow w-full space-y-8">
            
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <PlantCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredPlants.length === 0 ? (
              <div className="glass-card p-12 rounded-3xl border border-gray-200 dark:border-gray-855 flex flex-col items-center justify-center text-center max-w-lg mx-auto bg-white/40 dark:bg-[#0b1f14]/30">
                <Info className="w-10 h-10 text-primary-500 mb-4" />
                <h3 className="font-serif font-bold text-xl text-gray-900 dark:text-white mb-2">No Plants Found</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                  We couldn't find any plant matching your exact filter combination. Try clearing some filters or searching for something else.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-5 py-2.5 bg-primary-650 hover:bg-primary-750 text-white font-bold rounded-xl text-sm transition-all shadow-md cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div>
                <span className="text-xs text-gray-450 dark:text-gray-500 font-bold mb-4 block text-left">
                  Showing {filteredPlants.length} plants
                </span>
                
                {viewMode === 'grid' ? (
                  <motion.div
                    variants={gridVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  >
                    {filteredPlants.map((plant) => {
                      const isComparing = compareList.some(p => p.id === plant.id);
                      return (
                        <div key={plant.id} className="relative group">
                          <PlantCard plant={plant} />
                          {/* Floating comparison badge controller */}
                          <button
                            onClick={() => handleToggleCompare(plant)}
                            className={`absolute top-14 right-3 p-2 rounded-full glass-panel shadow-sm hover:scale-105 transition-all z-30 cursor-pointer ${
                              isComparing 
                                ? 'bg-primary-600 border-primary-550 text-white font-bold' 
                                : 'bg-white dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-300'
                            }`}
                            title={isComparing ? 'Remove from Compare' : 'Compare plant specifications'}
                          >
                            <Scale className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      );
                    })}
                  </motion.div>
                ) : (
                  // List Layout
                  <div className="space-y-4 text-left">
                    {filteredPlants.map((plant) => {
                      const isComparing = compareList.some(p => p.id === plant.id);
                      return (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          key={plant.id}
                          className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex flex-col sm:flex-row gap-4 items-center relative"
                        >
                          <div className="w-full sm:w-32 h-32 flex items-center justify-center bg-gray-50/50 dark:bg-[#07170e]/50 rounded-xl shrink-0 border border-gray-100 dark:border-gray-800 overflow-hidden p-0">
                             <img
                               src={plant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'}
                               alt={plant.name}
                               loading="lazy"
                               className="max-h-full max-w-full object-contain"
                             />
                           </div>
                          <div className="flex-grow space-y-1.5 w-full">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-455">
                                {plant.category}
                              </span>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                plant.stockStatus === 'In Stock' 
                                  ? 'bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-300 border-green-200/40'
                                  : 'bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-300 border-amber-200/40'
                              }`}>
                                {plant.stockStatus}
                              </span>
                            </div>
                            <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white">
                              {plant.name}
                            </h3>
                            {plant.scientificName && (
                              <span className="block text-xs italic text-gray-450 dark:text-gray-400">
                                {plant.scientificName}
                              </span>
                            )}
                            <p className="text-xs text-gray-500 dark:text-gray-450 line-clamp-2 leading-relaxed">
                              {plant.description}
                            </p>
                          </div>
                          <div className="sm:border-l border-gray-150 dark:border-green-950/20 sm:pl-6 shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 w-full sm:w-auto">
                            <span className="text-xl font-bold text-primary-750 dark:text-primary-400">
                              ₹{plant.price}
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleToggleCompare(plant)}
                                className={`p-2.5 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                                  isComparing 
                                    ? 'bg-primary-600 text-white border-primary-500 shadow-sm' 
                                    : 'border-gray-250 text-gray-500 dark:text-gray-300 hover:border-primary-500'
                                }`}
                                title="Compare Specs"
                              >
                                <Scale className="w-4 h-4" />
                              </button>
                              <a
                                href={`https://api.whatsapp.com/send?phone=${settings?.whatsapp || '918125326472'}&text=${encodeURIComponent(`Hello Sivanjaneya Nursery,\nI am interested in ${plant.name} (Quantity: 1).\nPlease share:\nPrice\nAvailability\nDelivery Details\nThank you.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3.5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm"
                              >
                                Quote
                              </a>
                              <button
                                onClick={() => addToCart(plant, 1)}
                                disabled={plant.stockStatus === 'Out of Stock'}
                                className="px-3.5 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-200 disabled:dark:bg-gray-800 disabled:text-gray-450 text-white rounded-xl font-bold text-xs shadow-sm"
                              >
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Recently Viewed Shelf (Horizontal Row) */}
            {recentlyViewed.length > 0 && (
              <div className="pt-10 border-t border-gray-150 dark:border-green-950/20 text-left space-y-4">
                <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary-550" />
                  Recently Viewed Plants
                </h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {recentlyViewed.map(plant => (
                    <div
                      key={plant.id}
                      className="glass-card p-3 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex gap-3 items-center"
                    >
                      <div className="w-12 h-12 flex items-center justify-center bg-gray-50/50 dark:bg-[#07170e]/50 rounded-xl shrink-0 overflow-hidden p-1">
                        <img
                          src={plant.images?.[0]}
                          alt={plant.name}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link 
                          to={`/plant/${plant.id}`} 
                          className="font-serif font-bold text-xs hover:text-primary-600 text-gray-900 dark:text-white block truncate"
                        >
                          {plant.name}
                        </Link>
                        <span className="text-[10px] text-primary-750 dark:text-primary-400 font-extrabold">₹{plant.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Floating Bottom Comparison Drawer Indicator */}
      {compareList.length > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="fixed bottom-28 md:bottom-6 left-1/2 -translate-x-1/2 z-45 max-w-md w-full px-4"
        >
          <div className="bg-[#0b1f14] text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center justify-between border border-primary-500/25 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <Scale className="w-5 h-5 text-primary-400 animate-float" />
              <span className="text-xs font-bold uppercase tracking-wider">Compare Species ({compareList.length}/3)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleClearCompare}
                className="p-1.5 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                title="Clear comparison list"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowCompareModal(true)}
                className="px-4 py-1.5 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer"
              >
                Compare Now
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Comparison Specifications Modal */}
      <AnimatePresence>
        {showCompareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 text-left"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#0b1f14] border border-gray-250 dark:border-green-950/40 rounded-3xl w-full max-w-4xl p-6 sm:p-8 relative shadow-2xl overflow-x-auto"
            >
              {/* Close */}
              <button
                onClick={() => setShowCompareModal(false)}
                className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-900 rounded-xl text-gray-500 cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="font-serif font-bold text-2xl text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                <Scale className="w-6 h-6 text-primary-550" />
                Species Specification Comparison
              </h3>

              {/* Compare Table */}
              <table className="w-full text-xs sm:text-sm font-semibold border-collapse text-gray-800 dark:text-gray-200">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-green-950/25">
                    <th className="py-3 px-4 text-gray-400 font-bold uppercase tracking-wider text-[10px]">Specification</th>
                    {compareList.map(plant => (
                      <th key={plant.id} className="py-3 px-4 min-w-[150px]">
                        <div className="flex items-center gap-2">
                           <div className="w-10 h-10 flex items-center justify-center bg-gray-50/50 dark:bg-[#07170e]/50 rounded-lg border border-gray-150 dark:border-green-950/20 overflow-hidden p-0.5 shrink-0">
                             <img src={plant.images?.[0]} alt="" className="max-h-full max-w-full object-contain" />
                           </div>
                          <div>
                            <span className="font-serif font-bold block">{plant.name}</span>
                            <span className="text-[10px] text-gray-450 block truncate">{plant.scientificName}</span>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-green-950/10 text-gray-650 dark:text-gray-300">
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Price</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4 font-extrabold text-primary-750 dark:text-primary-400 text-sm">₹{plant.price}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Category</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">{plant.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Sunlight</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">{plant.sunlight}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Watering</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">{plant.water}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Maintenance</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-primary-100/40 dark:bg-primary-950/20 text-xs font-bold">
                          {plant.maintenance} Care
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Container Size</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">{plant.size}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Location</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">{plant.indoorOutdoor}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 px-4 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Action</td>
                    {compareList.map(plant => (
                      <td key={plant.id} className="py-3.5 px-4">
                        <Link
                          to={`/plant/${plant.id}`}
                          onClick={() => setShowCompareModal(false)}
                          className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-[11px] shadow-sm block text-center"
                        >
                          View details
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Slide-over Filter Panel */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="fixed inset-0 bg-black z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 max-w-xs w-full bg-white dark:bg-[#020a05] shadow-2xl p-6 z-50 lg:hidden flex flex-col text-left overflow-y-auto scrollbar-none"
            >
              <div className="flex justify-between items-center mb-6 border-b border-gray-150 dark:border-green-950/20 pb-3">
                <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4.5 h-4.5 text-primary-600 dark:text-primary-400" />
                  Filters
                </h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 text-gray-500 cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                onClick={() => {
                  resetFilters();
                  setShowMobileFilters(false);
                }}
                className="mb-4 text-xs font-bold text-primary-600 dark:text-primary-450 flex items-center gap-1.5 cursor-pointer bg-primary-100/35 dark:bg-primary-950/20 px-3 py-2 rounded-xl self-start"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Filters
              </button>

              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Category</h4>
                <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-none pr-1">
                  {PORTFOLIO_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);
                        setShowMobileFilters(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm transition-all font-semibold flex justify-between items-center cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-primary-600 text-white font-bold'
                          : 'text-gray-655 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900/60'
                      }`}
                    >
                      <span>{cat}</span>
                      {selectedCategory === cat && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Sunlight</h4>
                <div className="flex flex-wrap gap-1.5">
                  {sunlights.map(sun => (
                    <button
                      key={sun}
                      onClick={() => {
                        setSelectedSunlight(sun);
                        setShowMobileFilters(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        selectedSunlight === sun
                          ? 'bg-primary-600 text-white border-primary-600 font-bold'
                          : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40'
                      }`}
                    >
                      {sun}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Plant Size</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => {
                        setSelectedSize(sz);
                        setShowMobileFilters(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-primary-600 text-white border-primary-600 font-bold'
                          : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-3">Maintenance</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {maintenances.map(maint => (
                    <button
                      key={maint}
                      onClick={() => {
                        setSelectedMaintenance(maint);
                        setShowMobileFilters(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        selectedMaintenance === maint
                          ? 'bg-primary-600 text-white border-primary-600 font-bold'
                          : 'bg-white dark:bg-[#020a05]/40 text-gray-600 dark:text-gray-350 border-gray-200 dark:border-green-950/40'
                      }`}
                    >
                      {maint}
                    </button>
                  ))}
              </div>
            </div>

              <div className="pt-4 border-t border-gray-150 dark:border-green-950/20 flex items-center justify-between mt-auto">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-655 dark:text-gray-455 cursor-pointer">
                  In Stock Only
                </span>
                <button
                  onClick={() => setOnlyInStock(!onlyInStock)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    onlyInStock ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-800'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      onlyInStock ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Catalog;
