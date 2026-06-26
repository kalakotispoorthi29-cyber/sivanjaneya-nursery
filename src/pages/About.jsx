import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Leaf, 
  Sprout, 
  Milestone, 
  CheckCircle2, 
  Globe, 
  Trees, 
  Scissors, 
  TrendingUp, 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  Calendar,
  Layers,
  Droplets,
  Award as AwardIcon,
  FileCheck,
  Handshake
} from 'lucide-react';

const TEAM = {
  founder: {
    name: 'Mr. Mallu Polaraju',
    role: 'Founder & Head Nurseryman',
    description: 'Began Sivanjaneya Nursery in Kadiyapulanka with a small seedling bed and a singular vision: to populate Indian homes with premium, robust organic flora. With over 35 years of personal experience in horticulture, Mr. Polaraju (widely known as "Nursery Raju") guides our traditional propagation techniques, soil solarization processes, and community partnerships.',
    photo: '/mallu_polaraju.png',
    badges: [
      { text: '35+ Yrs Experience', icon: Milestone },
      { text: 'Master Propagator', icon: Sprout },
      { text: 'Soil Solarization Specialist', icon: Layers },
      { text: 'Community President', icon: Leaf }
    ]
  },
  md: {
    name: 'Dr. Mallu Veerendra Kumar (MD)',
    role: 'Managing Director',
    description: 'Leading the nursery with a passion for innovation and sustainability. He oversees the expansion of our collection by importing rare and premium plant varieties from across the globe, ensuring excellence in modern horticulture.',
    photo: '/mallu_veerendra.jpg',
    badges: [
      { text: 'Global Importing', icon: Globe },
      { text: 'Rare Plant Varieties', icon: Trees },
      { text: 'Modern Practices', icon: Scissors },
      { text: 'Sustainable Growth', icon: TrendingUp }
    ]
  }
};

const PROCESS_STEPS = [
  {
    step: 'STEP 01',
    title: 'Plant Selection',
    desc: 'Choose the perfect plants for your garden with expert guidance for healthy growth.',
    icon: Sprout
  },
  {
    step: 'STEP 02',
    title: 'Soil Preparation',
    desc: 'Prepare the soil with nutrient-rich compost to ensure strong roots and healthy plants.',
    icon: Layers
  },
  {
    step: 'STEP 03',
    title: 'Patience & Care',
    desc: 'Observe and nurture your plants regularly to promote healthy growth and vibrant gardens.',
    icon: Droplets
  },
  {
    step: 'STEP 04',
    title: 'Book Appointment',
    desc: 'Schedule consultations with our gardening experts to get professional guidance and support.',
    icon: Calendar
  }
];

const AWARDS = [
  {
    title: 'Excellence in Sustainable Gardening',
    org: 'AWARDED BY NALP',
    year: '2021',
    desc: 'Honored for pioneering eco-friendly gardening solutions across India in 2021.'
  },
  {
    title: 'Best Innovative Garden Design',
    org: 'AWARDED BY AGRONA',
    year: '2022',
    desc: 'Recognized for creative landscaping and plant arrangement excellence in 2022.'
  },
  {
    title: 'Top Landscaping Services',
    org: 'AWARDED BY GARDELA',
    year: '2023',
    desc: 'Celebrated for delivering premium garden services and client satisfaction in 2023.'
  },
  {
    title: 'Green Initiative Recognition',
    org: 'AWARDED BY ECOINDIA',
    year: '2020',
    desc: 'Awarded for promoting sustainable planting and environmental awareness in 2020.'
  },
  {
    title: 'Excellence in Plant Care',
    org: 'AWARDED BY GREENWORLD',
    year: '2019',
    desc: 'Recognized for maintaining top-quality plants and customer satisfaction in 2019.'
  }
];

const REVIEWS = [
  {
    name: 'Somilla D. Silva',
    location: 'AP',
    comment: 'On the other hand denounce righteous indignation and dislike men who beguile and demoralize charms pleasure the moment.',
    rating: 5
  },
  {
    name: 'Ramesh Kumar',
    location: 'Vijayawada',
    comment: 'Ordered 15 Areca Palms for our office. The plants arrived in pristine condition, very green and well-hydrated. The WhatsApp coordination was extremely fast and delivery was done the same evening!',
    rating: 5
  },
  {
    name: 'Suhasini Reddy',
    location: 'Guntur',
    comment: 'The Holy Basil and Thai Mango plants are thriving in my terrace garden. The care instructions provided on the details page were spot-on. Will definitely order more fruit plants!',
    rating: 5
  },
  {
    name: 'Priya Sharma',
    location: 'Amaravati',
    comment: 'Sivanjaneya Nursery has the cleanest nursery space. Visited them in person and ordered online later. Their potting soil mix is very organic and root systems are thick. Highly recommended!',
    rating: 4.8
  }
];

const About = () => {
  const [activeLeader, setActiveLeader] = useState('founder'); // founder or md
  const [reviewIndex, setReviewIndex] = useState(0);

  const nextReview = () => {
    setReviewIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  const prevReview = () => {
    setReviewIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const tabContentVariants = {
    hidden: { opacity: 0, x: activeLeader === 'founder' ? -20 : 20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.4, ease: 'easeOut' }
    },
    exit: { 
      opacity: 0, 
      x: activeLeader === 'founder' ? 20 : -20,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-0 overflow-hidden">
      
      {/* Hero Banner Section */}
      <section className="relative h-[45vh] sm:h-[50vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/nursery_hero_ai.png"
            alt="Sivanjaneya Nursery about banner"
            className="w-full h-full object-cover filter brightness-[0.65]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-gray-50 dark:to-[#020a05]" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <motion.span 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary-400 bg-black/50 border border-primary-850 px-4 py-1.5 rounded-full mb-4"
          >
            Welcome to Our Nursery!
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl text-white drop-shadow-md"
          >
            About Us
          </motion.h1>
        </div>
      </section>

      {/* About Overview Section */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Photos Grid Collage */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative w-[85%] aspect-[4/3] rounded-3xl overflow-hidden border-2 border-white dark:border-gray-800 shadow-xl z-10">
              <img
                src="/nursery_about_history.png"
                alt="Sivanjaneya Greenhouse"
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="absolute -bottom-10 -right-2 w-[55%] aspect-[4/3] rounded-3xl overflow-hidden border-4 border-white dark:border-[#020a05] shadow-2xl z-20">
              <img
                src="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80"
                alt="Working in Nursery"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          {/* Description Copy */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-8 text-left"
          >
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-650 dark:text-primary-400 bg-primary-100 dark:bg-primary-950/40 px-3.5 py-1.5 rounded-full">
                <Leaf className="w-3.5 h-3.5" />
                ABOUT SIVANJANEYA NURSERY
              </span>
              <h2 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white leading-tight">
                Rooted in Tradition, <br />
                Growing for the Future.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
              Sivanjaneya Nursery is a trusted and well-established plant nursery with over 35 years of experience in horticulture. Founded and guided by Mr. Mallu Polaraju, a dedicated and highly professional nurseryman, we proudly serve plant lovers, landscapers, and institutions with quality plants and expert guidance.
            </p>

            {/* Stat and Bullet Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-center border-t border-gray-200 dark:border-gray-800 pt-8">
              <div className="sm:col-span-4 flex flex-col items-start text-left">
                <span className="text-5xl font-serif font-bold text-primary-600 dark:text-primary-400">35+</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wide mt-1">
                  Years of Nursery Experience
                </span>
              </div>
              <div className="sm:col-span-8 space-y-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-primary-600 dark:text-primary-400 shrink-0" />
                  <span>Ornamental, Flowering & Garden Plants</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-primary-600 dark:text-primary-400 shrink-0" />
                  <span>Indoor, Outdoor Plants & Saplings</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-primary-600 dark:text-primary-400 shrink-0" />
                  <span>Decorative Pots & Expert Plant Guidance</span>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* India's Greenery Solution Section */}
      <section className="py-16 sm:py-20 bg-white dark:bg-[#030e08] border-t border-gray-200 dark:border-green-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-650 dark:text-primary-400 bg-primary-100/50 dark:bg-primary-950/30 px-3.5 py-1.5 rounded-full">
              <Globe className="w-3.5 h-3.5" />
              Nationwide Delivery
            </span>
            <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed font-semibold">
              From the Himalayan foothills to the coastal plains, we bring healthy plants and greenery solutions to every corner of India, helping you build a lush, sustainable garden.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Feature 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex gap-4 p-6 rounded-2xl bg-gray-50 dark:bg-[#0b1f14] border border-gray-150 dark:border-green-950/20 hover:border-primary-500/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#98a83d]/20 dark:bg-[#98a83d]/10 text-[#7a8c26] dark:text-[#98a83d] flex items-center justify-center shrink-0 border border-[#98a83d]/30 group-hover:scale-110 transition-transform">
                <FileCheck className="w-6 h-6" />
              </div>
              <div className="space-y-2 text-left">
                <h3 className="text-gray-900 dark:text-white font-serif font-bold text-lg leading-snug">
                  Most Trusted in India
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                  Serving gardeners and plant lovers nationwide, we provide top-quality plants and services that thrive in India's diverse climates.
                </p>
              </div>
            </motion.div>

            {/* Feature 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex gap-4 p-6 rounded-2xl bg-gray-50 dark:bg-[#0b1f14] border border-gray-150 dark:border-green-950/20 hover:border-primary-500/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#98a83d]/20 dark:bg-[#98a83d]/10 text-[#7a8c26] dark:text-[#98a83d] flex items-center justify-center shrink-0 border border-[#98a83d]/30 group-hover:scale-110 transition-transform">
                <Handshake className="w-6 h-6" />
              </div>
              <div className="space-y-2 text-left">
                <h3 className="text-gray-900 dark:text-white font-serif font-bold text-lg leading-snug">
                  Our Higher Standards
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
                  We follow strict quality and sustainability standards for all our plants in India—ensuring robust growth and absolute satisfaction.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Leadership Switcher Section */}
      <section className="py-16 sm:py-24 bg-primary-950/5 dark:bg-primary-950/10 border-y border-gray-150 dark:border-green-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-650 dark:text-primary-400 block mb-2">
              Our Experts
            </span>
            <h2 className="font-serif font-bold text-3xl text-gray-900 dark:text-white">
              Our Leadership
            </h2>
          </div>

          {/* Switcher Buttons */}
          <div className="flex justify-center gap-3 mb-12">
            <button
              onClick={() => setActiveLeader('founder')}
              className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                activeLeader === 'founder'
                  ? 'bg-primary-600 dark:bg-primary-500 text-white shadow-md'
                  : 'bg-white dark:bg-[#0b1f14] border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-350 hover:bg-gray-55'
              }`}
            >
              Founder
            </button>
            <button
              onClick={() => setActiveLeader('md')}
              className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                activeLeader === 'md'
                  ? 'bg-primary-600 dark:bg-primary-500 text-white shadow-md'
                  : 'bg-white dark:bg-[#0b1f14] border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-350 hover:bg-gray-55'
              }`}
            >
              Managing Director
            </button>
          </div>

          {/* Tab content panel */}
          <div className="max-w-5xl mx-auto min-h-[420px] lg:min-h-[360px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeLeader}
                variants={tabContentVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center bg-white dark:bg-[#0b1f14] border border-gray-200 dark:border-gray-855 rounded-3xl p-6 sm:p-10 shadow-lg"
              >
                {/* Leader Bio Info */}
                <div className="md:col-span-7 space-y-6 text-left order-2 md:order-1">
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-2xl sm:text-3xl text-gray-955 dark:text-white leading-tight">
                      {TEAM[activeLeader].name}
                    </h3>
                    <span className="block text-sm font-semibold uppercase tracking-wider text-primary-655 dark:text-primary-400">
                      {TEAM[activeLeader].role}
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed">
                    {TEAM[activeLeader].description}
                  </p>

                  {/* Leader Badges */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100 dark:border-gray-850">
                    {TEAM[activeLeader].badges.map((badge, idx) => {
                      const Icon = badge.icon;
                      return (
                        <div key={idx} className="flex items-center gap-2.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                          <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-950/40 text-primary-650 dark:text-primary-400 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span>{badge.text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Leader Image */}
                <div className="md:col-span-5 flex justify-center order-1 md:order-2">
                  <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 shadow-md">
                    <img
                      src={TEAM[activeLeader].photo}
                      alt={TEAM[activeLeader].name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </section>

      {/* Vision & Mission Row */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Vision Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card rounded-3xl p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] space-y-4 text-left shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-serif font-bold text-xl text-gray-900 dark:text-white">Our Vision</h3>
              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
            </div>
            <div className="w-full h-[1px] bg-gray-150 dark:bg-gray-800 my-1" />
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
              To become a trusted global leader in plant import and export by delivering superior quality plants and fostering sustainable trade relationships.
            </p>
          </motion.div>

          {/* Mission Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="glass-card rounded-3xl p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] space-y-4 text-left shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex justify-between items-start">
              <h3 className="font-serif font-bold text-xl text-gray-900 dark:text-white">Our Mission</h3>
              <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                <Leaf className="w-5 h-5" />
              </div>
            </div>
            <div className="w-full h-[1px] bg-gray-150 dark:bg-gray-800 my-1" />
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-medium">
              To consistently supply healthy, export-ready plants while maintaining transparency, reliability, and compliance with international standards.
            </p>
          </motion.div>

        </div>
      </section>

      {/* Visual Care Process Timeline */}
      <section className="py-16 sm:py-24 bg-primary-950/5 dark:bg-primary-950/10 border-y border-gray-150 dark:border-green-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 block mb-2">
              Growth Protocol
            </span>
            <h2 className="font-serif font-bold text-3xl text-gray-900 dark:text-white">
              Our Plant Care & Growth Process
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {PROCESS_STEPS.map((step, idx) => {
              const StepIcon = step.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.12 }}
                  className="glass-card rounded-2xl p-6 border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] space-y-4 text-left shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary-500/5 dark:bg-primary-500/3 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-300" />
                  
                  <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-950/40 text-primary-650 dark:text-primary-400 flex items-center justify-center shrink-0">
                    <StepIcon className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 block tracking-wider uppercase">
                      {step.step}
                    </span>
                    <h4 className="font-bold text-base text-gray-900 dark:text-white leading-tight">
                      {step.title}
                    </h4>
                  </div>

                  <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Awards & Recognitions Section */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-655 dark:text-primary-400 block mb-2">
            Industry Standards
          </span>
          <h2 className="font-serif font-bold text-3xl text-gray-900 dark:text-white">
            Awards & Recognitions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch justify-center">
          {AWARDS.slice(0, 3).map((award, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.12 }}
              className="glass-card rounded-3xl p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex flex-col justify-between text-center shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-950/40 text-primary-650 dark:text-primary-400 flex items-center justify-center mx-auto">
                  <AwardIcon className="w-6 h-6" />
                </div>
                
                <h4 className="font-serif font-bold text-lg text-gray-900 dark:text-white leading-snug">
                  {award.title}
                </h4>

                <span className="inline-block text-[10px] font-bold text-gray-400 border border-gray-200 dark:border-gray-850 px-3 py-1 rounded-full uppercase tracking-wider">
                  {award.org}
                </span>

                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed pt-2">
                  {award.desc}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-gray-150 dark:border-gray-850">
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                  Year of Award: {award.year}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Remaining 2 Awards Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-8 items-stretch">
          {AWARDS.slice(3, 5).map((award, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (idx + 3) * 0.12 }}
              className="glass-card rounded-3xl p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex flex-col justify-between text-center shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-950/40 text-primary-650 dark:text-primary-400 flex items-center justify-center mx-auto">
                  <AwardIcon className="w-6 h-6" />
                </div>
                
                <h4 className="font-serif font-bold text-lg text-gray-900 dark:text-white leading-snug">
                  {award.title}
                </h4>

                <span className="inline-block text-[10px] font-bold text-gray-400 border border-gray-200 dark:border-gray-855 px-3 py-1 rounded-full uppercase tracking-wider">
                  {award.org}
                </span>

                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed pt-2">
                  {award.desc}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-gray-150 dark:border-gray-850">
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
                  Year of Award: {award.year}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials Review Slider */}
      <section className="py-16 sm:py-24 bg-primary-950/5 dark:bg-primary-950/10 border-y border-gray-150 dark:border-green-950/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400 block mb-2">
            Book Your Favorite Service Now!
          </span>
          <h2 className="font-serif font-bold text-3xl sm:text-4xl text-gray-950 dark:text-white mb-2 leading-tight">
            What They’re Talking About Us
          </h2>
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-12">
            35 years Sivanjaneyanursery has been AP\'s premier nursery.
          </p>

          {/* Testimonial Box */}
          <div className="bg-white dark:bg-[#0b1f14] border border-gray-200 dark:border-green-950/35 rounded-3xl p-8 sm:p-10 shadow-lg relative min-h-[220px] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex justify-center text-amber-500 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-5 h-5 fill-amber-500 ${i < Math.floor(REVIEWS[reviewIndex].rating) ? 'text-amber-500' : 'text-gray-300'}`} 
                  />
                ))}
              </div>
              
              <blockquote className="text-base sm:text-lg text-gray-750 dark:text-gray-200 italic leading-relaxed max-w-2xl mx-auto font-medium">
                "{REVIEWS[reviewIndex].comment}"
              </blockquote>
            </div>

            <div className="mt-8 pt-4 border-t border-gray-150 dark:border-green-950/25 flex items-center justify-between">
              <div className="text-left">
                <span className="font-bold text-gray-900 dark:text-white block text-sm sm:text-base">
                  {REVIEWS[reviewIndex].name}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider block">
                  Location: {REVIEWS[reviewIndex].location}
                </span>
              </div>

              {/* Navigation Arrows */}
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={prevReview}
                  className="p-2.5 rounded-lg border border-gray-200 dark:border-green-950/25 bg-gray-50 dark:bg-[#0b1f14] hover:bg-gray-100 dark:hover:bg-primary-950/20 text-gray-650 dark:text-gray-300 transition-all cursor-pointer shadow-sm active:scale-95"
                  aria-label="Previous Review"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextReview}
                  className="p-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white transition-all cursor-pointer shadow-sm active:scale-95 flex items-center justify-center"
                  aria-label="Next Review"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
};

export default About;
