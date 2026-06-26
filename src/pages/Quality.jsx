import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Sun, 
  Activity, 
  Droplet, 
  Award,
  Sprout,
  Users
} from 'lucide-react';

const QUALITY_PILLARS = [
  {
    id: 'qp1',
    icon: Sun,
    title: 'Soil Solarization & Sterilization',
    description: 'Before any seed is sown or sapling potted, our soil beds undergo solar thermal treatment. By covering soil with high-density clear polythene during hot seasons, we raise the temperature to 55°C+, eliminating soil-borne fungi, root-knot nematodes, and weed seeds without chemicals.'
  },
  {
    id: 'qp2',
    icon: Sprout,
    title: 'Root-Secure Grafting Excellence',
    description: 'Our horticulturalists excel in side-grafting and cleft-grafting for mango, guava, and citrus trees. We select mature, high-yield scions and graft them on native, stress-resistant rootstocks. This ensures early fruiting (within 1-2 years) and deep soil anchoring.'
  },
  {
    id: 'qp3',
    icon: Activity,
    title: '100% Organic Nutrition Matrix',
    description: 'We completely avoid chemical boosters that lead to short-term greening but long-term root weakness. We cultivate with a proprietary blend of coco-peat, vermicompost, neem cake, and bio-fertilizers (Azotobacter, Phosphobacteria) to nurture long-term root immunity.'
  },
  {
    id: 'qp4',
    icon: Droplet,
    title: 'Anti-Rot Drainage Infrastructure',
    description: 'Root rot is the leading cause of plant mortality. All our outdoor beds are built on raised gravel frames. Indoor polyhouses utilize sterile grid benches that promote bottom-drainage and air-circulation around the pot base, preventing waterlogged fungal decay.'
  }
];

const Quality = () => {
  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Horticultural Standards
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-gray-900 dark:text-white mt-1.5 mb-3">
            Quality Control Practices
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
            At Sivanjaneya Nursery, we believe that a healthy garden begins with rigorous, scientific plant care. Discover our daily sterilization, nutrition, and grafting protocols.
          </p>
        </div>

        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {QUALITY_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.12 }}
                key={pillar.id}
                className="glass-card p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-850 bg-white dark:bg-[#0b1f14] flex flex-col items-start"
              >
                <div className="bg-primary-100 dark:bg-primary-950/45 text-primary-600 dark:text-primary-400 p-3 rounded-2xl w-fit mb-5">
                  <Icon className="w-5.5 h-5.5" />
                </div>
                <h3 className="font-serif font-bold text-lg sm:text-xl text-gray-905 dark:text-white mb-2.5">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Certifications and Commitment Highlight */}
        <div className="glass-card p-8 rounded-3xl border border-gray-250 dark:border-green-950/20 bg-white dark:bg-[#0b1f14] grid grid-cols-1 lg:grid-cols-3 gap-8 items-center mb-12">
          
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif font-bold text-2xl text-gray-950 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6.5 h-6.5 text-primary-600 dark:text-primary-400" />
              Our Disease-Free Guarantee
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              Every batch of plants exiting our Kadiyam nursery is hand-inspected for insect pests, foliar rust, and structural integrity. If you observe any transport stress or nursery-related diseases within 7 days of delivery, our horticultural consultants will guide you or coordinate a replacement free of charge.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 rounded-2xl border border-gray-150 dark:border-green-950/15 text-center">
              <Award className="w-7 h-7 text-primary-600 dark:text-primary-400 mx-auto mb-1.5" />
              <span className="text-xs font-bold text-gray-900 dark:text-white block">100% Certified</span>
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Horticulture</span>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 rounded-2xl border border-gray-150 dark:border-green-950/15 text-center">
              <Users className="w-7 h-7 text-primary-600 dark:text-primary-400 mx-auto mb-1.5" />
              <span className="text-xs font-bold text-gray-900 dark:text-white block">Nursery Experts</span>
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Nurtured locally</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Quality;
