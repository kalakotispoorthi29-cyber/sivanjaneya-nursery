import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import PlantCard from '../components/PlantCard';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { 
  ShoppingBag, 
  Send, 
  Sparkles, 
  Leaf, 
  ShieldCheck, 
  ArrowRight,
  Star,
  Award,
  ChevronDown,
  Search,
  Check,
  Heart,
  Droplets,
  Calendar,
  Layers,
  MapPin,
  Clock,
  Briefcase,
  Monitor,
  HeartCrack,
  Settings,
  Package,
  GraduationCap,
  Truck,
  Users,
  Compass,
  ArrowLeft,
  X,
  Play
} from 'lucide-react';

// Animated Stats Counter Helper Component
const AnimatedCounter = ({ value, duration = 1.5 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const target = parseInt(value);
    if (isNaN(target)) return;
    const end = target;
    if (start === end) return;

    let totalMiliseconds = duration * 1000;
    let incrementTime = Math.abs(Math.floor(totalMiliseconds / end));
    incrementTime = Math.max(incrementTime, 20); // speed cap

    const timer = setInterval(() => {
      start += Math.ceil(end / 60);
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration, isInView]);

  const suffix = value.includes('+') ? '+' : value.includes('%') ? '%' : '';
  return <span ref={ref}>{count}{suffix}</span>;
};

// SVG Animated Leaf Particle Simulation
const LeafParticles = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-1">
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-emerald-500/20 dark:text-emerald-500/10"
          style={{
            top: `${Math.random() * 85}%`,
            left: `${Math.random() * 90}%`,
          }}
          animate={{
            y: [0, 100, 0],
            x: [0, 40, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: 12 + i * 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Leaf className="w-5 h-5 fill-current" />
        </motion.div>
      ))}
    </div>
  );
};

const Home = () => {
  const { plants, reviews, whatsappNumber } = useNursery();

  // Smart Plant Finder Quiz State
  const [quizStep, setQuizStep] = useState(1);
  const [quizAnswers, setQuizAnswers] = useState({
    placement: '',    // 'Indoor' | 'Outdoor'
    sunlight: '',     // 'High' | 'Low'
    maintenance: '',  // 'Low' | 'Medium'
  });
  const [recommendedList, setRecommendedList] = useState([]);

  // Catalog Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Plants');
  const [selectedSunlight, setSelectedSunlight] = useState('All Sunlight');
  const [selectedBudget, setSelectedBudget] = useState('All Budgets');

  // Handle category category translation
  const getCategoryFilter = (cat) => {
    switch (cat) {
      case 'Indoor': return 'Indoor Plants';
      case 'Outdoor': return 'Landscaping Plants';
      case 'Flowering': return 'Flowering Plants';
      case 'Fruits': return 'Fruit Plants';
      case 'Bonsai': return 'Bonsai Plants';
      case 'Decorative': return 'Hanging Plants';
      default: return 'All Plants';
    }
  };

  // Smart Plant Finder recommendation algorithm
  const handleQuizChoice = (key, value) => {
    setQuizAnswers(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleNextStep = () => {
    if (quizStep === 1 && !quizAnswers.placement) return;
    if (quizStep === 2 && !quizAnswers.sunlight) return;
    if (quizStep === 3) {
      if (!quizAnswers.maintenance) return;
      // Calculate results on third step completion
      const matches = plants.filter(plant => {
        const matchesPlacement = quizAnswers.placement === 'Indoor' 
          ? plant.indoorOutdoor === 'Indoor' 
          : plant.indoorOutdoor === 'Outdoor';
        
        const isSunlightHigh = quizAnswers.sunlight === 'High';
        const matchesSunlight = isSunlightHigh
          ? (plant.sunlight?.toLowerCase().includes('full') || plant.sunlight?.toLowerCase().includes('bright') || plant.sunlight?.toLowerCase().includes('direct'))
          : (plant.sunlight?.toLowerCase().includes('low') || plant.sunlight?.toLowerCase().includes('partial') || plant.sunlight?.toLowerCase().includes('shade') || plant.sunlight?.toLowerCase().includes('indirect'));
          
        const isMaintenanceLow = quizAnswers.maintenance === 'Low';
        const matchesMaintenance = isMaintenanceLow
          ? plant.maintenance === 'Low'
          : (plant.maintenance === 'Medium' || plant.maintenance === 'High');
          
        return matchesPlacement && matchesSunlight && matchesMaintenance;
      });

      setRecommendedList(matches.slice(0, 3));
      setQuizStep(4);
    } else {
      setQuizStep(prev => prev + 1);
    }
  };

  const resetQuiz = () => {
    setQuizAnswers({ placement: '', sunlight: '', maintenance: '' });
    setRecommendedList([]);
    setQuizStep(1);
  };

  // Catalog dynamic filtering
  const filteredPlants = plants.filter(plant => {
    // Search query search match
    const matchesSearch = searchQuery.trim() === '' || 
      plant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plant.scientificName && plant.scientificName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (plant.description && plant.description.toLowerCase().includes(searchQuery.toLowerCase()));

    // Category button filter match
    let matchesCategory = true;
    if (selectedCategory !== 'All Plants') {
      const translated = getCategoryFilter(selectedCategory);
      if (translated === 'Indoor Plants') {
        matchesCategory = plant.indoorOutdoor === 'Indoor' || plant.category === 'Indoor Plants' || plant.category === 'Succulents';
      } else if (translated === 'Landscaping Plants') {
        matchesCategory = plant.indoorOutdoor === 'Outdoor' || plant.category === 'Landscaping Plants' || plant.category === 'Vegetable Plants';
      } else {
        matchesCategory = plant.category === translated;
      }
    }

    // Sunlight dropdown filter match
    let matchesSunlight = true;
    if (selectedSunlight !== 'All Sunlight') {
      if (selectedSunlight === 'Full Sun') {
        matchesSunlight = plant.sunlight?.toLowerCase().includes('full') || plant.sunlight?.toLowerCase().includes('direct');
      } else if (selectedSunlight === 'Indirect/Shade') {
        matchesSunlight = plant.sunlight?.toLowerCase().includes('indirect') || plant.sunlight?.toLowerCase().includes('low') || plant.sunlight?.toLowerCase().includes('shade') || plant.sunlight?.toLowerCase().includes('partial');
      }
    }

    // Budget dropdown filter match
    let matchesBudget = true;
    if (selectedBudget !== 'All Budgets') {
      if (selectedBudget === 'Under ₹200') {
        matchesBudget = plant.price < 200;
      } else if (selectedBudget === '₹200 - ₹500') {
        matchesBudget = plant.price >= 200 && plant.price <= 500;
      } else if (selectedBudget === 'Over ₹500') {
        matchesBudget = plant.price > 500;
      }
    }

    return matchesSearch && matchesCategory && matchesSunlight && matchesBudget;
  });

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme overflow-hidden relative">
      
      {/* Background ambient light details */}
      <div className="absolute top-0 left-[-20%] w-[600px] h-[600px] bg-primary-900/10 rounded-full blur-[160px] pointer-events-none dark:block hidden" />
      <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-emerald-950/15 rounded-full blur-[140px] pointer-events-none dark:block hidden" />

      {/* 1. Immersive Hero Section */}
      <section className="relative min-h-[95vh] flex flex-col justify-between pt-24 pb-12 px-4 overflow-hidden border-b border-gray-150 dark:border-green-950/20 z-10">
        
        {/* Backdrop Image with Dark/Glow Overlays */}
        <div className="absolute inset-0 z-0">
          <img
            src="/nursery_hero_ai.png"
            alt="Sivanjaneya Nursery grounds in Kadiyam"
            className="w-full h-full object-cover filter brightness-[0.6] dark:brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(236,195,71,0.06)_0%,transparent_60%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-gray-900/50 to-black/40 dark:from-[#020a05] dark:via-black/75 dark:to-black/30" />
        </div>

        {/* Floating Leaf Particles */}
        <LeafParticles />

        {/* Hero Copy (Centered) */}
        <div className="relative z-10 max-w-5xl mx-auto text-center my-auto space-y-8 px-4">
          
          {/* Legacy Pill Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center"
          >
            <span className="px-5 py-2 bg-black/60 border border-[#ecc347]/30 text-[#ecc347] font-extrabold text-[10px] sm:text-xs uppercase tracking-[0.2em] rounded-full shadow-2xl backdrop-blur-md">
              ESTD 1991 · 35+ YEARS LEGACY
            </span>
          </motion.div>
          
          {/* Big Bold Headline */}
          <motion.h1 
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
            className="font-serif font-extrabold text-4xl sm:text-6xl lg:text-7.5xl text-white leading-[1.15] tracking-tight max-w-4xl mx-auto"
          >
            Bring <span className="text-[#ecc347] drop-shadow-[0_2px_15px_rgba(236,195,71,0.3)] font-serif italic">Nature</span> Home
          </motion.h1>
          
          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 0.9, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-xs sm:text-sm md:text-base text-gray-300 max-w-3xl mx-auto leading-relaxed font-semibold"
          >
            Healthy Plants, Expert Care, and Trusted Nursery Services. Cultivating high-quality botanical masterpieces in Kadiyapulanka, Andhra Pradesh.
          </motion.p>

          {/* Premium CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Link
              to="/catalog"
              className="px-8 py-3.5 bg-[#ecc347] hover:bg-[#d8a82d] text-black font-extrabold rounded-xl shadow-xl shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300 hover:scale-102 flex items-center justify-center gap-2 cursor-pointer text-xs sm:text-sm"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span>Explore Plants</span>
            </Link>
            
            <a
              href={`https://api.whatsapp.com/send?phone=${whatsappNumber}&text=Hello%20Sivanjaneya%20Nursery%2C%20I%20am%20interested%20in%20your%20plant%20catalog%20and%20landscape%20services.`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 bg-black/50 border border-white/20 hover:border-white/45 text-white font-extrabold rounded-xl shadow-lg transition-all duration-300 hover:scale-102 flex items-center justify-center gap-2 cursor-pointer backdrop-blur-md text-xs sm:text-sm"
            >
              <Send className="w-4.5 h-4.5 text-emerald-400" />
              <span>Order on WhatsApp</span>
            </a>
          </motion.div>

          {/* Review badge below */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="pt-2 flex items-center justify-center gap-2 text-[10px] sm:text-xs text-gray-300 font-bold uppercase tracking-wider"
          >
            <div className="flex text-[#ecc347] gap-0.5">
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span>5000+ Happy Customers Nationwide</span>
          </motion.div>

        </div>

        {/* Mouse scroll indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5, y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative z-10 flex flex-col items-center gap-1.5 mt-8 pointer-events-none"
        >
          <span className="text-[9px] uppercase font-extrabold tracking-[0.25em] text-white/50">Scroll Down</span>
          <div className="w-5 h-8 border border-white/30 rounded-full flex justify-center p-1 bg-black/10">
            <motion.div 
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-1.5 bg-[#ecc347] rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* 2. Operations Metrics Bar */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'YEARS EXPERIENCE', count: '35+', icon: Award },
            { label: 'HAPPY CUSTOMERS', count: '5000+', icon: Users },
            { label: 'PLANTS DELIVERED', count: '10000+', icon: Truck },
            { label: 'LANDSCAPING PROJECTS', count: '500+', icon: Compass }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="glass-card p-5 rounded-2xl border border-green-950/20 bg-[#081b10]/40 backdrop-blur-md shadow-xl text-center flex flex-col items-center justify-between group hover:border-[#10b981]/25 transition duration-300"
            >
              <stat.icon className="w-6 h-6 text-[#10b981] mb-2 stroke-[1.5]" />
              <div className="text-2xl sm:text-3xl font-extrabold text-[#10b981] block font-sans tracking-tight">
                <AnimatedCounter value={stat.count} />
              </div>
              <div className="text-[9px] sm:text-[10px] text-gray-400 font-extrabold tracking-wider block mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Our Story Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 border-t border-green-950/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Greenhouse Image */}
          <motion.div 
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 relative rounded-3xl overflow-hidden shadow-2xl border border-green-950/20 aspect-square max-h-[500px]"
          >
            <img 
              src="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80" 
              alt="Greenhouse flora crop" 
              className="w-full h-full object-cover filter brightness-[0.85] hover:scale-[1.02] transition duration-700" 
            />
            {/* Overlay Badge */}
            <div className="absolute top-6 left-6 bg-[#22c55e] text-white p-5 rounded-2xl shadow-xl flex flex-col items-center justify-center text-center max-w-[160px] border border-white/10">
              <span className="text-4xl font-extrabold block font-sans">
                <AnimatedCounter value="35+" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-widest block mt-1 text-white/95">Years Of</span>
              <span className="text-[10px] font-extrabold uppercase tracking-widest block text-emerald-100/90 leading-tight mt-0.5">Pure Cultivation</span>
            </div>
          </motion.div>

          {/* Right Text Details */}
          <motion.div 
            initial={{ opacity: 0, x: 25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 space-y-6 text-left"
          >
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#22c55e] block">
              OUR STORY
            </span>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white leading-[1.15]">
              Cultivating Thriving Legacies Since 1991
            </h2>
            <div className="space-y-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
              <p>
                Sivanjaneya Nursery, a family-owned botanical treasure nestled in Kadiyapulanka, Andhra Pradesh, has been breathing life and color into spaces for over three decades. Our journey began with a deep-rooted passion for sustainable plant growth and a dedication to ecological harmony.
              </p>
              <p>
                Today, our nursery spans acres of state-of-the-art green spaces, harboring hundreds of plant varieties. Under our expert care, each plant is monitored from root to leaf, ensuring disease-free quality and high-yielding genetics. We merge traditional growing methods with modern technology, cultivating botanical beauty with ultimate respect for nature.
              </p>
            </div>

            {/* Bullet Point Leaf */}
            <div className="flex items-start gap-3 bg-[#081b10]/30 border border-green-950/20 p-4 rounded-2xl">
              <Leaf className="w-5.5 h-5.5 text-[#22c55e] shrink-0 mt-0.5" />
              <div className="text-left">
                <span className="font-extrabold text-[#22c55e] block mb-0.5 text-sm sm:text-base">Sustainable Green Living</span>
                <span className="text-gray-450 dark:text-gray-400 block font-semibold leading-normal text-xs sm:text-sm">
                  Providing fresh air, peace of mind, and organic beauty across India.
                </span>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* 4. Why Choose Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 border-t border-green-950/10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-[1.5px] bg-[#10b981]/50" />
            <span className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] text-[#10b981] block">
              PREMIUM QUALITY ONLY
            </span>
            <div className="w-10 h-[1.5px] bg-[#10b981]/50" />
          </div>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white">
            Why Choose <span className="text-[#10b981] font-serif">Sivanjaneya Nursery</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-550 dark:text-gray-400 leading-relaxed font-semibold max-w-xl mx-auto">
            We cultivate superior plant varieties using eco-friendly practices to guarantee gorgeous growth in your living spaces.
          </p>
        </div>

        {/* 8 Grid Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: '35+ Years Legacy',
              desc: 'Family-owned nursery delivering decades of trust, specialized genetics knowledge, and botanical authority.',
              icon: Award
            },
            {
              title: 'Disease-Free Plants',
              desc: 'Every plant is carefully insulated and treated with organic solutions to ensure healthy leaves and stems.',
              icon: ShieldCheck
            },
            {
              title: 'Daily Monitoring',
              desc: 'Our expert botanists conduct daily visual checkups on leaf vitality, water absorption, and soil conditions.',
              icon: Monitor
            },
            {
              title: 'Organic Grow Methods',
              desc: 'We rely heavily on vermicompost, cow manure, and chemical-free methods to raise plants naturally.',
              icon: Leaf
            },
            {
              title: 'Quality Guaranteed',
              desc: 'We strictly verify healthy root networks and leaf structure before packaging plants for dispatch.',
              icon: Check
            },
            {
              title: 'Expert Mentorship',
              desc: 'Get direct lifetime plant care support and watering guidance from our horticultural experts.',
              icon: GraduationCap
            },
            {
              title: 'Safe Plant Delivery',
              desc: 'We utilize customized double-walled protective cartons and breathable packaging for safe transport.',
              icon: Truck
            },
            {
              title: 'Landscaping Experts',
              desc: 'A highly skilled landscaping and design team to transform empty plots into luxurious resort gardens.',
              icon: Compass
            }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08, duration: 0.5 }}
              className="glass-card p-6 rounded-2xl border border-green-950/15 bg-[#081b10]/40 backdrop-blur-md shadow-xl text-left flex flex-col justify-between group hover:border-[#10b981]/25 hover:bg-[#081b10]/50 transition duration-300 min-h-[180px]"
            >
              <item.icon className="w-8 h-8 text-[#10b981] mb-4 stroke-[1.25] group-hover:scale-105 transition" />
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-[11px] sm:text-xs text-gray-550 dark:text-gray-400 font-semibold leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. Smart Plant Finder Interactive Matcher */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 border-t border-green-950/10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#10b981] block">
            INTERACTIVE MATCHES
          </span>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white">
            Smart Plant <span className="text-[#10b981] font-serif">Finder</span>
          </h2>
          <p className="text-xs sm:text-sm text-gray-550 dark:text-gray-400 leading-relaxed font-semibold max-w-xl mx-auto">
            Take our quick 1-minute interactive quiz to discover the perfect plant selections matching your space, sunlight, and care style.
          </p>
        </div>

        {/* Interactive Quiz Box Container */}
        <div className="max-w-xl mx-auto glass-card border border-gray-200 dark:border-green-950/20 bg-white/80 dark:bg-[#081b10]/40 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl relative">
          
          <AnimatePresence mode="wait">
            {/* Step 1: Indoor/Outdoor placement */}
            {quizStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <h3 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100 uppercase tracking-wider border-b border-gray-200 dark:border-green-950/20 pb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#10b981] font-bold text-[10px] flex items-center justify-center">1</span>
                  Where do you plan to place your plant?
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleQuizChoice('placement', 'Indoor')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.placement === 'Indoor'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Compass className="w-6 h-6 text-[#10b981] mb-2" />
                    <span className="font-extrabold text-xs block mb-1">Indoor Spaces</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">Bedrooms, living rooms, or office spaces</span>
                  </button>
                  
                  <button
                    onClick={() => handleQuizChoice('placement', 'Outdoor')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.placement === 'Outdoor'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Leaf className="w-6 h-6 text-[#10b981] mb-2" />
                    <span className="font-extrabold text-xs block mb-1">Outdoor Garden</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">Balconies, terraces, compound walls</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Sunlight exposure */}
            {quizStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <h3 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100 uppercase tracking-wider border-b border-gray-200 dark:border-green-950/20 pb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#10b981] font-bold text-[10px] flex items-center justify-center">2</span>
                  How much direct sunlight does your space receive?
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleQuizChoice('sunlight', 'High')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.sunlight === 'High'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Sparkles className="w-6 h-6 text-[#ecc347] mb-2" />
                    <span className="font-extrabold text-xs block mb-1">Bright Direct Sun</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">6+ hours of intense hot sunlight daily</span>
                  </button>
                  
                  <button
                    onClick={() => handleQuizChoice('sunlight', 'Low')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.sunlight === 'Low'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Droplets className="w-6 h-6 text-blue-400 mb-2" />
                    <span className="font-extrabold text-xs block mb-1">Low / Partial Shade</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">Indirect, filtered light or partial shadow shade</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Maintenance level */}
            {quizStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 text-left"
              >
                <h3 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100 uppercase tracking-wider border-b border-gray-200 dark:border-green-950/20 pb-3 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-[#10b981] font-bold text-[10px] flex items-center justify-center">3</span>
                  What level of plant maintenance do you prefer?
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleQuizChoice('maintenance', 'Low')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.maintenance === 'Low'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Award className="w-6 h-6 text-emerald-400 mb-2" />
                    <span className="font-extrabold text-xs block mb-1">Low Maintenance</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">Easy-going, requires watering once a week</span>
                  </button>
                  
                  <button
                    onClick={() => handleQuizChoice('maintenance', 'Medium')}
                    className={`p-5 rounded-xl border text-left transition duration-200 cursor-pointer ${
                      quizAnswers.maintenance === 'Medium'
                        ? 'bg-emerald-500/10 dark:bg-emerald-950/30 border-[#10b981] text-emerald-700 dark:text-white'
                        : 'bg-gray-100 dark:bg-black/30 border-gray-200 dark:border-green-950/20 text-gray-700 dark:text-gray-300 hover:border-green-800/40'
                    }`}
                  >
                    <Settings className="w-6 h-6 text-amber-500 mb-2 animate-spin duration-[6000ms]" />
                    <span className="font-extrabold text-xs block mb-1">Experienced Care</span>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 block font-semibold leading-normal">Enjoys daily pruning, consistent fertilization</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Show Recommended Matches */}
            {quizStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6 text-left"
              >
                <div className="flex items-center justify-between border-b border-gray-205 dark:border-green-950/20 pb-3">
                  <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ecc347]" />
                    Your Recommended Species Matches
                  </h3>
                  <button 
                    onClick={resetQuiz}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#10b981] hover:underline cursor-pointer"
                  >
                    Restart Quiz
                  </button>
                </div>

                {recommendedList.length === 0 ? (
                  <div className="text-center py-6 text-gray-550 dark:text-gray-400 text-xs font-semibold">
                    No exact match found in our seed registry. Try resetting with different sunlight settings!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {recommendedList.map((plant, idx) => (
                      <div key={idx} className="flex gap-4 p-3 bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-green-950/25 rounded-2xl items-center">
                        <img 
                          src={plant.images?.[0]} 
                          alt="" 
                          className="w-14 h-14 object-cover rounded-xl border border-gray-200 dark:border-green-950/30 shrink-0" 
                        />
                        <div className="min-w-0 flex-grow">
                          <span className="font-extrabold text-gray-900 dark:text-white text-xs block truncate">{plant.name}</span>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 italic block mt-0.5">{plant.scientificName}</span>
                          <span className="text-[10px] text-[#10b981] font-extrabold block mt-1">₹{plant.price}</span>
                        </div>
                        <Link
                          to={`/plant/${plant.id}`}
                          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[10px] shadow shrink-0 cursor-pointer transition"
                        >
                          View Species
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quiz Action Buttons */}
          {quizStep < 4 && (
            <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-200 dark:border-green-950/15">
              <button
                disabled={quizStep === 1}
                onClick={() => setQuizStep(prev => prev - 1)}
                className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-gray-200 dark:border-green-950/20 text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-pointer disabled:opacity-0 disabled:cursor-default transition"
              >
                Back
              </button>

              <button
                onClick={handleNextStep}
                className="px-5 py-2 bg-[#10b981] hover:bg-emerald-600 text-white font-extrabold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition shadow-md"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

        </div>
      </section>



      {/* 7. Cleanliness & Organic Practices */}
      <section className="py-20 px-4 bg-primary-950/5 dark:bg-[#07160d]/30 border-y border-gray-150 dark:border-green-950/30 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative pt-[70%] rounded-3xl overflow-hidden border border-gray-200 dark:border-green-950/20 bg-white dark:bg-[#081b10] shadow-lg"
          >
            <img
              src="https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&w=800&q=80"
              alt="Organic growing practices"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6 text-left"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-[#10b981]">
              Quality Assurance
            </span>
            <h2 className="font-serif font-bold text-3xl text-gray-900 dark:text-white leading-tight">
              We propagate 100% organic, disease-free root networks.
            </h2>
            <p className="text-xs sm:text-sm text-gray-505 dark:text-gray-400 leading-relaxed font-semibold">
              Sivanjaneya Nursery strictly maintains clean, solarized red soils mixed with natural vermicompost and neem cake powder. We prevent weed expansion, quarantine inbound specimens, and inspect leaf water levels daily.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold text-gray-700 dark:text-gray-300">
              {[
                'Zero Fungal Vector Inoculation',
                'Solar-Sterilized Red Soil Bases',
                'Accredited Root Bag Transfers',
                'Precision Micro-Drip Irrigation'
              ].map((text, index) => (
                <div key={index} className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#10b981] shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/quality"
                className="inline-flex items-center gap-1.5 px-6 py-3 bg-[#10b981] hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                <span>Read Quality Policies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      {/* 8. Success Stories (Testimonials) */}
      <section className="py-24 px-4 max-w-7xl mx-auto text-center relative z-10">
        <div className="max-w-xl mx-auto mb-16 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#10b981]">
            Success Stories
          </span>
          <h2 className="font-serif font-bold text-3xl text-gray-900 dark:text-white">
            Testimonials From Customer Homes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {reviews.slice(0, 3).map((review, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              key={review.id}
              className="glass-card rounded-2xl p-6 border border-gray-200 dark:border-green-950/20 bg-white dark:bg-[#081b10]/40 backdrop-blur-md space-y-4 flex flex-col justify-between shadow-lg hover:border-[#10b981]/15 transition duration-300 min-h-[200px]"
            >
              <div className="space-y-3">
                <div className="flex text-amber-500 items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3.5 h-3.5 fill-[#ecc347] text-[#ecc347]`} 
                    />
                  ))}
                  <span className="text-xs font-bold text-gray-400 ml-1.5">{review.rating}.0</span>
                </div>
                <p className="text-xs sm:text-sm text-gray-550 dark:text-gray-400 italic leading-relaxed font-semibold">
                  "{review.comment}"
                </p>
              </div>

              <div className="flex items-center gap-3 border-t border-gray-150 dark:border-green-950/10 pt-4 mt-4">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-[#10b981] flex items-center justify-center font-bold text-xs uppercase shrink-0 border border-[#10b981]/20">
                  {review.name.charAt(0)}
                </div>
                <div className="text-[11px] sm:text-xs font-semibold">
                  <span className="text-gray-900 dark:text-white block font-extrabold">{review.name}</span>
                  <span className="text-gray-400 block font-normal">{review.location}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Home;
