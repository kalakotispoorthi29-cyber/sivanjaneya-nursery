import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldCheck, TrendingUp, AlertTriangle, BookOpen, ImageIcon, ShoppingBag, Sprout, Star, MessageSquare, Sliders } from 'lucide-react';
import { useNursery } from '../../context/NurseryContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, AreaChart, Area, Legend
} from 'recharts';

const COLORS = [
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#8b5cf6', // Violet
  '#ec4899', // Pink
  '#06b6d4', // Cyan
  '#84cc16', // Lime
  '#14b8a6', // Teal
  '#f97316', // Orange
  '#6366f1', // Indigo
  '#d946ef', // Fuchsia
];

const DashboardOverview = () => {
  const { plants, gallery, blogs, reviews, inquiries } = useNursery();

  const totalPlants = plants?.length || 0;
  const categoriesCount = new Set(plants?.map(p => p.category) || []).size;
  const lowStockPlants = (plants || []).filter(p => p.stock < 10).length;
  
  const totalReviews = reviews?.length || 0;
  const pendingReviews = (reviews || []).filter(r => r.status === 'pending').length;
  
  const totalGallery = gallery?.length || 0;
  const totalBlogs = blogs?.length || 0;
  const totalInquiries = inquiries?.length || 0;
  const newInquiriesCount = (inquiries || []).filter(i => i.status === 'new').length;

  // Pie Chart Data: Category Distribution
  const categoryChartData = useMemo(() => {
    if (!plants) return [];
    const catCounts = plants.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + 1;
      return acc;
    }, {});
    return Object.keys(catCounts).map(key => ({
      name: key,
      value: catCounts[key]
    })).sort((a, b) => b.value - a.value);
  }, [plants]);

  // Bar Chart Data: Review Ratings
  const reviewRatingsData = useMemo(() => {
    if (!reviews) return [];
    const ratings = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => {
      if (ratings[r.rating] !== undefined) {
        ratings[r.rating]++;
      }
    });
    return [
      { stars: '1 Star', count: ratings[1] },
      { stars: '2 Stars', count: ratings[2] },
      { stars: '3 Stars', count: ratings[3] },
      { stars: '4 Stars', count: ratings[4] },
      { stars: '5 Stars', count: ratings[5] }
    ];
  }, [reviews]);

  // Area Chart: Monthly Inquiry Trends (Mocked/Aggregated based on actual data if available)
  const inquiryTrendsData = useMemo(() => {
    if (!inquiries) return [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const mockData = [];
    for (let i = 5; i >= 0; i--) {
      const mIdx = (currentMonth - i + 12) % 12;
      mockData.push({
        name: months[mIdx],
        inquiries: Math.floor(Math.random() * 20) + 5 // Simulating data for visual ERP feel
      });
    }
    // Add real recent ones to the last month
    if (mockData.length > 0) {
      mockData[mockData.length - 1].inquiries += newInquiriesCount;
    }
    return mockData;
  }, [inquiries, newInquiriesCount]);

  const tooltipStyle = {
    backgroundColor: '#020d06',
    border: '1px solid #14532d',
    borderRadius: '12px',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: '10px'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2">
          <Sliders className="w-6 h-6 text-primary-500" />
          Dashboard Overview
        </h2>
      </div>

      {/* Top Statistic Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total Plants */}
        <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/60 hover:bg-[#0a2013]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Plants</span>
            <div className="p-1.5 rounded-lg bg-emerald-950/30 text-emerald-400 group-hover:scale-110 transition-transform"><Sprout className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-white block">{totalPlants}</span>
            <span className="text-[10px] text-primary-400 font-semibold">{categoriesCount} Categories</span>
          </div>
        </div>

        {/* Low Stock */}
        <div className="glass-card p-4 rounded-2xl border border-rose-950/30 bg-[#1a0808]/60 hover:bg-[#200a0a]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Low Stock</span>
            <div className="p-1.5 rounded-lg bg-rose-950/30 text-rose-400 group-hover:scale-110 transition-transform"><AlertTriangle className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-rose-400 block">{lowStockPlants}</span>
            <span className="text-[10px] text-gray-400 font-semibold">Need restock</span>
          </div>
        </div>

        {/* Total Reviews */}
        <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/60 hover:bg-[#0a2013]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Reviews</span>
            <div className="p-1.5 rounded-lg bg-yellow-950/30 text-yellow-400 group-hover:scale-110 transition-transform"><Star className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-white block">{totalReviews}</span>
            <span className="text-[10px] text-amber-500 font-semibold">{pendingReviews} Pending</span>
          </div>
        </div>

        {/* Customer Inquiries */}
        <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/60 hover:bg-[#0a2013]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Inquiries</span>
            <div className="p-1.5 rounded-lg bg-blue-950/30 text-blue-400 group-hover:scale-110 transition-transform"><MessageSquare className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-white block">{totalInquiries}</span>
            <span className="text-[10px] text-blue-400 font-semibold">{newInquiriesCount} New</span>
          </div>
        </div>

        {/* Gallery */}
        <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/60 hover:bg-[#0a2013]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Gallery</span>
            <div className="p-1.5 rounded-lg bg-purple-950/30 text-purple-400 group-hover:scale-110 transition-transform"><ImageIcon className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-white block">{totalGallery}</span>
            <span className="text-[10px] text-gray-400 font-semibold">Images</span>
          </div>
        </div>

        {/* Blog */}
        <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/60 hover:bg-[#0a2013]/80 transition-all flex flex-col justify-between group">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-gray-400">Blog</span>
            <div className="p-1.5 rounded-lg bg-indigo-950/30 text-indigo-400 group-hover:scale-110 transition-transform"><BookOpen className="w-4 h-4" /></div>
          </div>
          <div className="mt-2">
            <span className="text-2xl sm:text-3xl font-bold text-white block">{totalBlogs}</span>
            <span className="text-[10px] text-gray-400 font-semibold">Articles</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category Distribution - Pie Chart */}
        <div className="glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/60">
          <h3 className="font-serif font-bold text-sm text-white mb-4">Plant Categories</h3>
          {categoryChartData.length > 0 ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Pie
                    data={categoryChartData}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    wrapperStyle={{ fontSize: '10px', color: '#9ca3af', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-xs text-gray-500 py-12 text-center">No categories found</p>
          )}
        </div>

        {/* Monthly Inquiry Trends - Area Chart */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/60">
          <h3 className="font-serif font-bold text-sm text-white mb-4">Inquiry Trends (6 Months)</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={inquiryTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInq" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.3} vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" style={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="inquiries" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorInq)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Review Ratings - Bar Chart */}
        <div className="glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/60">
          <h3 className="font-serif font-bold text-sm text-white mb-4">Review Ratings</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reviewRatingsData} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.3} horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="stars" type="category" stroke="#6b7280" style={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#0a2013' }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20}>
                  {reviewRatingsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.count > 0 ? '#f59e0b' : '#374151'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activities Widget */}
        <div className="lg:col-span-2 glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/60 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-serif font-bold text-sm text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-primary-400" />
              Recent Actions
            </h3>
          </div>
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar flex-1">
            {/* Real implementation would map over recent activities. Fallback to showing recent inquiries as proxy */}
            {(inquiries || []).slice(0, 5).map((inq) => (
              <div key={inq.id} className="flex gap-3 text-xs sm:text-sm font-semibold border-b border-green-950/20 pb-3 last:border-0">
                <div className="mt-0.5 shrink-0">
                  <ShoppingBag className="w-4 h-4 text-emerald-450" />
                </div>
                <div className="space-y-0.5 flex-grow">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-extrabold text-white">New Inquiry: {inq.name}</span>
                    <span className="text-[9px] text-gray-500">
                      {new Date(inq.createdAt?.seconds ? inq.createdAt.seconds * 1000 : Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-400 truncate w-[200px] sm:w-[400px]">{inq.message}</p>
                </div>
              </div>
            ))}
            {(!inquiries || inquiries.length === 0) && (
              <p className="text-xs text-gray-500 text-center py-4">No recent activity.</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DashboardOverview;
