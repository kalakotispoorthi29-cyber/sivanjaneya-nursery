import React, { useState, useMemo, useEffect } from 'react';
import { useNursery } from '../context/NurseryContext';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { emailService } from '../services/emailService';
import { dbService } from '../services/db';
import { 
  Package, 
  Sprout, 
  PlusCircle, 
  Trash2, 
  Edit, 
  ShieldCheck, 
  ArrowLeft,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  Search,
  CheckCircle,
  Sliders,
  ChevronDown,
  ChevronUp,
  Leaf,
  RefreshCw,
  BookOpen,
  Settings as SettingsIcon,
  Copy,
  Check,
  X,
  Image as ImageIcon,
  HelpCircle,
  Star,
  MessageSquare,
  Bot,
  Menu
} from 'lucide-react';
import ImageUpload from '../components/ImageUpload';

// Import Recharts components
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

const Admin = () => {
  const { 
    darkMode,
    plants, 
    orders, 
    blogs,
    gallery,
    addPlant, 
    updatePlant, 
    deletePlant, 
    addBlog,
    updateBlog,
    deleteBlog,
    updateOrderStatus,
    addOrderNote,
    addGalleryMedia,
    deleteGalleryMedia,
    settings,
    updateSettings,
    refreshData,
    reviews,
    addReview,
    approveReview,
    rejectReview,
    hideReview,
    updateReview,
    deleteReview,
    toggleFeatureReview,
    BASE_CATEGORIES,
    dynamicCategories
  } = useNursery();

  const navigate = useNavigate();

  // Navigation Sidebar Tabs
  // 'dashboard' | 'plants' | 'gallery' | 'blog' | 'inquiries' | 'settings'
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Search/Filter states
  const [plantSearch, setPlantSearch] = useState('');
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryFilterStatus, setInquiryFilterStatus] = useState('All');
  const [galleryFilterCategory, setGalleryFilterCategory] = useState('All');
  const [gallerySearch, setGallerySearch] = useState('');
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewFilterStatus, setReviewFilterStatus] = useState('All');

  // Expandable inquiries state
  const [expandedInquiries, setExpandedInquiries] = useState({});

  // Form Modals states
  const [showPlantModal, setShowPlantModal] = useState(false);
  const [editingPlant, setEditingPlant] = useState(null);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [plantForm, setPlantForm] = useState({
    name: '',
    scientificName: '',
    category: 'Indoor Plants',
    price: 1000,
    size: 'Medium',
    sunlight: 'Bright Indirect Light',
    water: 'Once a week',
    maintenance: 'Low',
    indoorOutdoor: 'Indoor',
    stockStatus: 'In Stock',
    stockCount: 50,
    lowStockLimit: 10,
    description: '',
    images: ['https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'],
    tags: []
  });

  // Blog Form State
  const [showBlogModal, setShowBlogModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    excerpt: '',
    content: '',
    author: 'Dr. Mallu Veerendra Kumar (MD)',
    image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500',
    category: 'Plant Care Tips',
    status: 'draft',
    seoTitle: '',
    seoDescription: '',
    keywords: ''
  });

  // Gallery Form State
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    url: '',
    type: 'image',
    category: 'Nursery Collection'
  });

  // Review / Testimonial Form Modal states
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    name: '',
    rating: 5,
    comment: '',
    location: '',
    image: '',
    status: 'approved',
    featured: true,
    plantId: ''
  });

  const [activeReviewImage, setActiveReviewImage] = useState(null);

  // Settings State Form
  const [settingsForm, setSettingsForm] = useState({
    businessName: settings?.businessName || '',
    tagline: settings?.tagline || '',
    about: settings?.about || '',
    phone: settings?.phone || '',
    whatsapp: settings?.whatsapp || '',
    email: settings?.email || '',
    businessHours: settings?.businessHours || '',
    address: settings?.address || '',
    googleMapsEmbed: settings?.googleMapsEmbed || '',
    instagramUrl: settings?.instagramUrl || '',
    facebookUrl: settings?.facebookUrl || '',
    youtubeUrl: settings?.youtubeUrl || '',
    googleReviewsUrl: settings?.googleReviewsUrl || '',
    whatsappUrl: settings?.whatsappUrl || '',
    metaTitle: settings?.metaTitle || '',
    metaDescription: settings?.metaDescription || '',
    keywords: settings?.keywords || '',
    logoUrl: settings?.logoUrl || '',
    faviconUrl: settings?.faviconUrl || '',
    heroVideoUrl: settings?.heroVideoUrl || '',
    themeColors: {
      primary: settings?.themeColors?.primary || '#10b981',
      darkBg: settings?.themeColors?.darkBg || '#020a05'
    },
    aiEnabled: settings?.aiEnabled !== false,
    aiWelcomeMessage: settings?.aiWelcomeMessage || 'Hello! I am your AI Nursery Assistant. How can I help you choose or care for your plants today?',
    aiSuggestedQuestions: settings?.aiSuggestedQuestions || [
      'What are the best indoor plants?',
      'How often should I water my Snake Plant?',
      'Do you provide landscaping services?',
      'How can I order on WhatsApp?'
    ]
  });

  const [settingsSuccess, setSettingsSuccess] = useState(false);
  const [aiStats, setAiStats] = useState({
    conversationsCount: 0,
    messagesCount: 0,
    questionClicks: {}
  });
  const [aiSettingsSuccess, setAiSettingsSuccess] = useState(false);
  const [aiSettingsLoading, setAiSettingsLoading] = useState(false);

  React.useEffect(() => {
    const fetchAIStats = async () => {
      try {
        const stats = await dbService.getAIStats();
        setAiStats(stats);
      } catch (e) {
        console.error("Error fetching AI stats:", e);
      }
    };
    fetchAIStats();
  }, []);

  // Toggle order/inquiry expansion
  const toggleInquiryExpand = (id) => {
    setExpandedInquiries(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Plant actions
  const handleOpenAddPlant = () => {
    setEditingPlant(null);
    setIsCustomCategory(false);
    setPlantForm({
      name: '',
      scientificName: '',
      category: 'Indoor Plants',
      price: 1000,
      size: 'Medium',
      sunlight: 'Bright Indirect Light',
      water: 'Once a week',
      maintenance: 'Low',
      indoorOutdoor: 'Indoor',
      stockStatus: 'In Stock',
      stockCount: 50,
      lowStockLimit: 10,
      description: '',
      images: [],
      tags: []
    });
    setShowPlantModal(true);
  };

  const handleOpenEditPlant = (plant) => {
    setEditingPlant(plant);
    setIsCustomCategory(!BASE_CATEGORIES.includes(plant.category));
    setPlantForm({
      name: plant.name,
      scientificName: plant.scientificName || '',
      category: plant.category || 'Indoor Plants',
      price: plant.price,
      size: plant.size || 'Medium',
      sunlight: plant.sunlight || 'Bright Indirect Light',
      water: plant.water || 'Once a week',
      maintenance: plant.maintenance || 'Low',
      indoorOutdoor: plant.indoorOutdoor || 'Indoor',
      stockStatus: plant.stockStatus || 'In Stock',
      stockCount: plant.stockCount || 50,
      lowStockLimit: plant.lowStockLimit || 10,
      description: plant.description || '',
      images: plant.images || ['https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'],
      tags: plant.tags || []
    });
    setShowPlantModal(true);
  };

  const handlePlantSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPlant) {
        await updatePlant(editingPlant.id, plantForm);
      } else {
        await addPlant(plantForm);
      }
      setShowPlantModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePlantInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'category') {
      let autoDefaults = {};
      
      switch (value) {
        case 'Indoor Plants':
          autoDefaults = { sunlight: 'Bright Indirect Light', water: 'Once a week', maintenance: 'Low', indoorOutdoor: 'Indoor' };
          break;
        case 'Outdoor Plants':
          autoDefaults = { sunlight: 'Full Sun', water: '2–3 times a week', maintenance: 'Medium', indoorOutdoor: 'Outdoor' };
          break;
        case 'Flowering Plants':
          autoDefaults = { sunlight: 'Full Sun to Partial Sun', water: 'Every 2–3 days', maintenance: 'Medium' };
          break;
        case 'Fruit Plants':
          autoDefaults = { sunlight: 'Full Sun (6–8 hours)', water: 'Daily or when soil is dry', maintenance: 'High' };
          break;
        case 'Cactus':
          autoDefaults = { sunlight: 'Direct Sunlight', water: 'Once every 2–3 weeks', maintenance: 'Very Low' };
          break;
        case 'Air Plants':
          autoDefaults = { sunlight: 'Bright Indirect Light', water: 'Mist 2–3 times a week or soak weekly', maintenance: 'Low' };
          break;
        default:
          break;
      }

      if (value === 'Others') {
        setIsCustomCategory(true);
        setPlantForm(prev => ({ ...prev, category: '', ...autoDefaults }));
      } else {
        setIsCustomCategory(false);
        setPlantForm(prev => ({ ...prev, category: value, ...autoDefaults }));
      }
    } else {
      setPlantForm(prev => ({
        ...prev,
        [name]: name === 'price' || name === 'stockCount' || name === 'lowStockLimit' ? Number(value) : value
      }));
    }
  };

  // Blog actions
  const handleOpenBlogAdd = () => {
    setEditingBlog(null);
    setBlogForm({
      title: '',
      excerpt: '',
      content: '',
      author: 'Dr. Mallu Veerendra Kumar (MD)',
      image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500',
      category: 'Plant Care Tips',
      status: 'draft',
      seoTitle: '',
      seoDescription: '',
      keywords: ''
    });
    setShowBlogModal(true);
  };

  const handleOpenBlogEdit = (blog) => {
    setEditingBlog(blog);
    setBlogForm({
      title: blog.title,
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      author: blog.author || 'Dr. Mallu Veerendra Kumar (MD)',
      image: blog.image || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500',
      category: blog.category || 'Plant Care Tips',
      status: blog.status || 'draft',
      seoTitle: blog.seoTitle || '',
      seoDescription: blog.seoDescription || '',
      keywords: blog.keywords || ''
    });
    setShowBlogModal(true);
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBlog) {
        await updateBlog(editingBlog.id, blogForm);
      } else {
        await addBlog(blogForm);
      }
      setShowBlogModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Gallery action
  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    try {
      await addGalleryMedia(galleryForm);
      setShowGalleryModal(false);
      setGalleryForm({
        url: '',
        type: 'image',
        category: 'Nursery Collection'
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Review / Testimonial manual actions
  const handleOpenAddReview = () => {
    setEditingReview(null);
    setReviewForm({
      name: '',
      rating: 5,
      comment: '',
      location: '',
      image: '',
      status: 'approved',
      featured: true,
      plantId: ''
    });
    setShowReviewModal(true);
  };

  const handleOpenEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({
      name: review.name,
      rating: review.rating,
      comment: review.comment || '',
      location: review.location || '',
      image: review.image || '',
      status: review.status || 'approved',
      featured: !!review.featured,
      plantId: review.plantId || ''
    });
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReview) {
        await updateReview(editingReview.id, reviewForm);
      } else {
        await addReview(reviewForm);
      }
      setShowReviewModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Settings action
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(settingsForm);
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAISettingsSubmit = async (e) => {
    e.preventDefault();
    setAiSettingsLoading(true);
    setAiSettingsSuccess(false);
    try {
      await updateSettings(settingsForm);
      setAiSettingsSuccess(true);
      setTimeout(() => setAiSettingsSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setAiSettingsLoading(false);
    }
  };

  // Restock helper
  const handleRestock = async (plantId, count) => {
    await updatePlant(plantId, {
      stockCount: count + 50,
      stockStatus: 'In Stock'
    });
  };

  // Export plants
  const handleExportPlantsCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Name,Scientific Name,Category,Price,Stock Quantity,Low Stock Limit,Light,Water,Maintenance,Status\n";
    plants.forEach(p => {
      csvContent += `"${p.id}","${p.name}","${p.scientificName || ''}","${p.category || ''}",${p.price},${p.stockCount || 0},${p.lowStockLimit || 10},"${p.sunlight || ''}","${p.water || ''}","${p.maintenance || ''}","${p.stockStatus || ''}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Sivanjaneya_Nursery_Catalog_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filters logic
  const filteredPlants = plants.filter(p => 
    p.name.toLowerCase().includes(plantSearch.toLowerCase()) || 
    (p.scientificName && p.scientificName.toLowerCase().includes(plantSearch.toLowerCase())) ||
    (p.category && p.category.toLowerCase().includes(plantSearch.toLowerCase()))
  );

  const filteredInquiries = orders.filter(o => {
    const matchesSearch = o.id.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                          (o.customerName && o.customerName.toLowerCase().includes(inquirySearch.toLowerCase())) ||
                          (o.customerPhone && o.customerPhone.includes(inquirySearch)) ||
                          (o.deliveryAddress && o.deliveryAddress.toLowerCase().includes(inquirySearch.toLowerCase()));
    
    // Status mapping support (Pending maps to New, Confirmed/Packed maps to Contacted, Delivered maps to Completed)
    const getTabStatus = (status) => {
      if (status === 'New' || status === 'Pending') return 'New';
      if (status === 'Contacted' || status === 'Confirmed' || status === 'Packed') return 'Contacted';
      if (status === 'Completed' || status === 'Delivered') return 'Completed';
      return status; // Cancelled, etc.
    };

    const tabStatus = getTabStatus(o.status);
    const matchesStatus = inquiryFilterStatus === 'All' || tabStatus === inquiryFilterStatus || o.status === inquiryFilterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const filteredGallery = (gallery || []).filter(item => 
    (galleryFilterCategory === 'All' || item.category === galleryFilterCategory) &&
    (gallerySearch.trim() === '' || 
     (item.category && item.category.toLowerCase().includes(gallerySearch.toLowerCase())) ||
     (item.url && item.url.toLowerCase().includes(gallerySearch.toLowerCase())))
  );

  const filteredReviews = useMemo(() => {
    return (reviews || []).filter(r => {
      const plantName = r.plantId ? (plants.find(p => p.id === r.plantId)?.name || '') : '';
      const matchesSearch = r.name.toLowerCase().includes(reviewSearch.toLowerCase()) ||
                            (r.comment && r.comment.toLowerCase().includes(reviewSearch.toLowerCase())) ||
                            plantName.toLowerCase().includes(reviewSearch.toLowerCase());
      
      const matchesStatus = reviewFilterStatus === 'All' || r.status === reviewFilterStatus.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [reviews, reviewSearch, reviewFilterStatus, plants]);

  // Status style maps for Inquiries
  const getInquiryStatusBadge = (status) => {
    switch(status) {
      case 'New':
      case 'Pending': 
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'Contacted':
      case 'Confirmed':
      case 'Packed': 
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'Completed':
      case 'Delivered': 
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      default: 
        return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    }
  };

  // Metrics definitions
  const totalPlants = plants.length;
  const categoriesCount = new Set(plants.map(p => p.category)).size;
  const totalInquiries = orders.length;
  const newInquiriesCount = orders.filter(o => o.status === 'New' || o.status === 'Pending').length;
  const galleryCount = gallery.length;
  const blogCount = blogs.length;
  const totalReviews = (reviews || []).length;
  const pendingReviews = (reviews || []).filter(r => r.status === 'pending').length;

  const lowStockPlants = plants.filter(p => p.stockCount <= (p.lowStockLimit || 10));

  // Dynamic Recent Activity Feed builder
  const recentActivities = useMemo(() => {
    const list = [];
    
    // Inquiries
    orders.forEach(o => {
      list.push({
        id: `inquiry_${o.id}`,
        title: 'WhatsApp Inquiry Placed',
        description: `New quote inquiry from ${o.customerName} (Value: ₹${o.totalAmount})`,
        date: o.date,
        type: 'inquiry',
        timestamp: new Date(o.date || Date.now()).getTime()
      });
    });

    // Low stock alerts
    plants.forEach(p => {
      const limit = p.lowStockLimit || 10;
      if (p.stockCount <= limit) {
        list.push({
          id: `low_${p.id}`,
          title: 'Stock Running Low',
          description: `Plant "${p.name}" stock level: ${p.stockCount} left (Limit: ${limit})`,
          date: 'Warning',
          type: 'stock',
          timestamp: Date.now() - 100 // place near top
        });
      }
    });

    // Blogs
    blogs.slice(0, 3).forEach(b => {
      list.push({
        id: `blog_${b.id}`,
        title: 'Article Status Alert',
        description: `Blog article "${b.title}" published as ${b.status}`,
        date: b.date || 'Recent',
        type: 'blog',
        timestamp: new Date(b.date || Date.now()).getTime()
      });
    });

    // Gallery
    gallery.slice(0, 3).forEach(g => {
      list.push({
        id: `gallery_${g.id}`,
        title: 'Gallery Collection Update',
        description: `New media added under category "${g.category}"`,
        date: 'Recent',
        type: 'gallery',
        timestamp: Date.now() - 500
      });
    });

    // Sort by timestamp desc
    return list.sort((a, b) => b.timestamp - a.timestamp).slice(0, 6);
  }, [orders, plants, blogs, gallery]);

  // Recharts Dataset for visual category split
  const categoryChartData = useMemo(() => {
    const counts = {};
    plants.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).slice(0, 5);
  }, [plants]);

  const COLORS = ['#10b981', '#059669', '#34d399', '#047857', '#6ee7b7'];

  // Dynamic colors for Recharts
  const gridStroke = darkMode ? '#153020' : '#e5e7eb';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#081b10' : '#ffffff',
    borderColor: darkMode ? '#166534' : '#e5e7eb',
    color: darkMode ? '#ffffff' : '#1f2937',
    fontSize: 10
  };

  const NAV_ITEMS = [
    { id: 'dashboard', name: 'Dashboard Overview', icon: Sliders },
    { id: 'plants', name: 'Plant Management', icon: Sprout },
    { id: 'gallery', name: 'Gallery Management', icon: ImageIcon },
    { id: 'blog', name: 'Blog Management', icon: BookOpen },
    { id: 'reviews', name: 'Reviews & Testimonials', icon: Star, count: (reviews || []).filter(r => r.status === 'pending').length },
    { id: 'inquiries', name: 'Inquiry Management', icon: ShoppingBag, count: newInquiriesCount },
    { id: 'settings', name: 'Business Settings', icon: SettingsIcon },
    { id: 'ai-settings', name: 'AI Assistant Settings', icon: MessageSquare }
  ];

  return (
    <div className="admin-console-wrapper bg-gray-50 dark:bg-[#020a05] text-gray-800 dark:text-gray-100 h-screen flex flex-col transition-theme text-left relative overflow-hidden">
      
      {/* Ambient background glows */}
      <div className="absolute top-[-300px] left-[-300px] w-[800px] h-[800px] bg-primary-900/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute bottom-[-200px] right-[-200px] w-[600px] h-[600px] bg-emerald-950/20 rounded-full blur-[160px] pointer-events-none" />

      {/* Header Panel */}
      <div className="flex-none p-4 sm:px-8 sm:py-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 dark:border-green-950/30 bg-white/95 dark:bg-[#020a05]/95 backdrop-blur-md relative z-40 shadow-sm dark:shadow-green-950/20">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMobileDrawerOpen(true)}
            className="md:hidden p-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 hover:text-primary-600 dark:bg-green-950/30 dark:border-green-900/40 dark:hover:bg-green-900/30 dark:text-gray-300 dark:hover:text-white rounded-xl transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-primary-500 dark:text-primary-400 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-primary-500 dark:text-primary-400 animate-pulse" />
              SIVANJANEYA NURSERY
            </span>
            <h1 className="font-serif font-bold text-xl sm:text-3xl text-gray-900 dark:text-white tracking-tight flex items-center gap-2 sm:gap-3">
              <ShieldCheck className="w-6 h-6 sm:w-9 sm:h-9 text-primary-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
              Admin Console
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={() => refreshData()}
            className="p-2 sm:p-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 text-gray-600 hover:text-primary-600 dark:bg-green-950/30 dark:border-green-900/40 dark:hover:bg-green-900/30 dark:text-gray-300 dark:hover:text-white rounded-xl transition-all cursor-pointer"
            title="Refresh console cache"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link 
            to="/"
            className="hidden sm:inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-500 hover:text-primary-600 dark:text-gray-400 dark:hover:text-white transition duration-300 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Site</span>
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative z-10 w-full">
        <div className="max-w-7xl mx-auto h-full p-4 sm:p-8">
          {/* Layout Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-full">
            
            {/* Desktop Sidebar Menu */}
            <div className="hidden md:block md:col-span-4 lg:col-span-3 glass-card p-5 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white/80 dark:bg-[#081b10]/60 backdrop-blur-md overflow-y-auto h-full custom-scrollbar">
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((tab) => {
                  const Icon = tab.icon;
                  const isAct = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                        isAct 
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-950/45'
                          : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-green-950/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{tab.name}</span>
                      </div>
                      {tab.count > 0 && (
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          isAct ? 'bg-white text-primary-700' : 'bg-red-500 text-white animate-pulse'
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Drawer Overlay */}
            <AnimatePresence>
              {isMobileDrawerOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
                  />
                  <motion.div
                    initial={{ x: "-100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "-100%" }}
                    transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
                    className="fixed top-0 left-0 bottom-0 w-[280px] bg-white dark:bg-[#020a05] border-r border-gray-200 dark:border-green-950/40 z-50 shadow-2xl flex flex-col md:hidden"
                  >
                    <div className="p-5 border-b border-gray-200 dark:border-green-950/40 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                        <ShieldCheck className="w-5 h-5 text-primary-500" />
                        <span className="font-serif font-bold text-sm tracking-wide">Menu</span>
                      </div>
                      <button 
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className="p-1.5 text-gray-500 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 dark:text-gray-400 dark:hover:text-white dark:bg-green-950/20 dark:hover:bg-green-950/50 rounded-lg transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                      <nav className="space-y-1.5">
                        {NAV_ITEMS.map((tab) => {
                          const Icon = tab.icon;
                          const isAct = activeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => {
                                setActiveTab(tab.id);
                                setIsMobileDrawerOpen(false);
                              }}
                              className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-bold transition-all flex items-center justify-between cursor-pointer ${
                                isAct 
                                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-950/45'
                                  : 'text-gray-600 hover:text-primary-600 hover:bg-primary-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-green-950/20'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Icon className="w-5 h-5 shrink-0" />
                                <span>{tab.name}</span>
                              </div>
                              {tab.count > 0 && (
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isAct ? 'bg-white text-primary-700' : 'bg-red-550 text-white animate-pulse'
                                }`}>
                                  {tab.count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </nav>
                      <div className="mt-8 pt-6 border-t border-green-950/30">
                        <Link 
                          to="/"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-400 hover:text-white hover:bg-green-950/20 transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-5 h-5" />
                          <span>Back to Main Site</span>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className="col-span-1 md:col-span-8 lg:col-span-9 overflow-y-auto h-full pb-32 pr-1 custom-scrollbar">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: DASHBOARD OVERVIEW */}
              {activeTab === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-6"
                >
                  {/* Quick Stats Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Total Plants</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl font-bold text-white">{totalPlants}</span>
                        <span className="text-[10px] text-primary-400 font-semibold">{categoriesCount} Cats</span>
                      </div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Total Reviews</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl font-bold text-white">{totalReviews}</span>
                        <span className="text-[10px] text-gray-450 font-semibold">Customers</span>
                      </div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Pending Reviews</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className={`text-2xl font-bold ${pendingReviews > 0 ? 'text-amber-500 animate-pulse' : 'text-white'}`}>{pendingReviews}</span>
                        {pendingReviews > 0 && <span className="text-[10px] text-amber-500 font-semibold">Moderation</span>}
                      </div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Gallery Images</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl font-bold text-white">{galleryCount}</span>
                        <span className="text-[10px] text-gray-450 font-semibold">Media Files</span>
                      </div>
                    </div>
                    <div className="glass-card p-4 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between col-span-2 lg:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-gray-400">Inquiries</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl font-bold text-white">{totalInquiries}</span>
                        <span className="text-[10px] text-emerald-450 font-semibold">{newInquiriesCount} New</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Recent Activities */}
                    <div className="md:col-span-7 glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/40 space-y-4">
                      <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
                        <Activity className="w-4.5 h-4.5 text-primary-400" />
                        Recent System Activities
                      </h3>
                      <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                        {recentActivities.map((act) => (
                          <div key={act.id} className="flex gap-3 text-xs sm:text-sm font-semibold border-b border-green-950/10 pb-3">
                            <div className="mt-0.5 shrink-0">
                              {act.type === 'inquiry' && <ShoppingBag className="w-4 h-4 text-emerald-450" />}
                              {act.type === 'stock' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                              {act.type === 'blog' && <BookOpen className="w-4 h-4 text-blue-400" />}
                              {act.type === 'gallery' && <ImageIcon className="w-4 h-4 text-purple-400" />}
                            </div>
                            <div className="space-y-0.5 flex-grow">
                              <div className="flex justify-between items-center gap-2">
                                <span className="font-extrabold text-white">{act.title}</span>
                                <span className="text-[9px] text-gray-500">{act.date}</span>
                              </div>
                              <p className="text-[11px] text-gray-400">{act.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Catalog Insights Category splits */}
                    <div className="md:col-span-5 glass-card p-5 rounded-2xl border border-green-950/30 bg-[#081b10]/40 flex flex-col justify-between">
                      <div className="mb-4">
                        <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
                          <TrendingUp className="w-4.5 h-4.5 text-primary-400" />
                          Category Distribution
                        </h3>
                        <p className="text-[10px] text-gray-400 font-semibold mt-1">Species split across top plant sections.</p>
                      </div>
                      
                      {categoryChartData.length > 0 ? (
                        <div className="h-[200px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryChartData}>
                              <CartesianGrid stroke={gridStroke} strokeDasharray="3 3" />
                              <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 9 }} />
                              <YAxis stroke="#6b7280" style={{ fontSize: 9 }} />
                              <Tooltip contentStyle={tooltipStyle} />
                              <Bar dataKey="value" fill="#10b981">
                                {categoryChartData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                                </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 py-12 text-center">No categories to display</p>
                      )}
                      
                      <div className="text-[10px] text-gray-400 font-bold mt-2 pt-2 border-t border-green-950/20 text-center">
                        Total Catalog Plants count: <span className="text-white font-extrabold">{totalPlants} species</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: PLANT MANAGEMENT */}
              {activeTab === 'plants' && (
                <motion.div
                  key="plants"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Search plants catalog..."
                        value={plantSearch}
                        onChange={(e) => setPlantSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-[#020a05]/50 border border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleExportPlantsCSV}
                        className="px-3 py-2 border border-green-900/40 bg-green-950/15 hover:bg-green-950/45 text-white rounded-xl text-xs font-bold"
                      >
                        Export CSV
                      </button>
                      <button
                        onClick={handleOpenAddPlant}
                        className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>Add New Plant</span>
                      </button>
                    </div>
                  </div>

                  {/* Plants Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-semibold">
                      <thead className="bg-[#020a05]/80 text-gray-400 uppercase tracking-wider text-[9px] border-b border-green-950/30">
                        <tr>
                          <th className="py-3 px-4">Plant Thumbnail</th>
                          <th className="py-3 px-4">Plant Species</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Price</th>
                          <th className="py-3 px-4">Stock</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Controls</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-green-950/15">
                        {filteredPlants.map(plant => (
                          <tr key={plant.id} className="hover:bg-green-950/5">
                            <td className="py-2 px-4">
                              <div className="w-10 h-10 flex items-center justify-center bg-green-950/10 rounded-lg border border-green-950/20 overflow-hidden p-0.5 shrink-0">
                                <img 
                                  src={plant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=100'} 
                                  alt={plant.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            </td>
                            <td className="py-2 px-4">
                              <span className="font-bold text-white block">{plant.name}</span>
                              <span className="text-[10px] italic text-gray-400">{plant.scientificName}</span>
                            </td>
                            <td className="py-2 px-4 text-gray-400">{plant.category}</td>
                            <td className="py-2 px-4 font-bold text-primary-450">₹{plant.price}</td>
                            <td className="py-2 px-4 text-gray-300">{plant.stockCount}</td>
                            <td className="py-2 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                plant.stockStatus === 'Out of Stock' 
                                  ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                                  : plant.stockStatus === 'Low Stock' || plant.stockCount <= (plant.lowStockLimit || 10)
                                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                    : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                              }`}>
                                {plant.stockStatus}
                              </span>
                            </td>
                            <td className="py-2 px-4 text-right flex justify-end gap-1.5 mt-1">
                              <button
                                onClick={() => handleRestock(plant.id, plant.stockCount)}
                                className="p-1 bg-green-950/40 text-green-400 hover:text-white rounded border border-green-900/30"
                                title="Restock +50"
                              >
                                +50
                              </button>
                              <button
                                onClick={() => handleOpenEditPlant(plant)}
                                className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-green-900/30 text-primary-400 cursor-pointer"
                                title="Edit specs"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  const dup = { 
                                    ...plant, 
                                    id: `p_dup_${Date.now()}`, 
                                    name: `${plant.name} (Copy)` 
                                  };
                                  await addPlant(dup);
                                }}
                                className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-green-900/30 text-amber-500 cursor-pointer"
                                title="Duplicate"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (confirm(`Are you sure you want to delete ${plant.name}?`)) {
                                    await deletePlant(plant.id);
                                  }
                                }}
                                className="p-1 bg-green-950/30 border border-green-900/40 rounded hover:bg-red-500/10 text-red-500 cursor-pointer"
                                title="Delete record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: GALLERY MANAGEMENT */}
              {activeTab === 'gallery' && (
                <motion.div
                  key="gallery"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-serif font-bold text-xl text-white flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-primary-500" />
                        Gallery Media Albums
                      </h2>
                      <div className="relative w-full sm:w-48">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Search gallery..."
                          value={gallerySearch}
                          onChange={(e) => setGallerySearch(e.target.value)}
                          className="w-full pl-7 pr-3 py-1 bg-[#020a05]/50 border border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-white"
                        />
                      </div>
                      <select
                        value={galleryFilterCategory}
                        onChange={(e) => setGalleryFilterCategory(e.target.value)}
                        className="px-2.5 py-1 bg-[#020a05] border border-green-950/40 rounded-xl text-xs font-bold text-white cursor-pointer"
                      >
                        <option value="All">All Categories</option>
                        <option value="Nursery Collection">Nursery Collection</option>
                        <option value="Premium Trees">Premium Trees</option>
                        <option value="Bonsai Collection">Bonsai Collection</option>
                        <option value="Landscaping Projects">Landscaping Projects</option>
                        <option value="Events & Recognition">Events & Recognition</option>
                      </select>
                    </div>

                    <button
                      onClick={() => setShowGalleryModal(true)}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Add Media File</span>
                    </button>
                  </div>

                  {/* Gallery Grid */}
                  {filteredGallery.length === 0 ? (
                    <p className="text-xs text-gray-500 py-12 text-center">No images found in this category.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {filteredGallery.map(item => (
                        <div key={item.id} className="group relative rounded-xl overflow-hidden border border-green-950/20 bg-green-950/10 aspect-square flex items-center justify-center">
                          <img 
                            src={item.url} 
                            alt={item.album || item.category}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2 text-left">
                            <span className="text-[8px] bg-green-900 px-1.5 py-0.5 rounded text-white font-extrabold self-start">{item.category}</span>
                            <div className="flex justify-between items-center w-full">
                              <span className="text-[10px] text-gray-300 font-bold truncate pr-2">{item.album || item.category}</span>
                              <button
                                onClick={async () => {
                                  if (confirm("Delete this gallery media?")) {
                                    await deleteGalleryMedia(item.id);
                                  }
                                }}
                                className="p-1 bg-red-600 hover:bg-red-750 text-white rounded-lg cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* TAB 4: BLOG MANAGEMENT */}
              {activeTab === 'blog' && (
                <motion.div
                  key="blog"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="font-serif font-bold text-xl text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-primary-500" />
                      Publications & Blogs CRUD
                    </h2>
                    <button
                      onClick={handleOpenBlogAdd}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Write Article</span>
                    </button>
                  </div>

                  {/* Blog list */}
                  <div className="space-y-4">
                    {blogs.length === 0 ? (
                      <p className="text-xs text-gray-500 py-12 text-center">No blogs cataloged in database.</p>
                    ) : (
                      blogs.map(blog => (
                        <div key={blog.id} className="p-4 bg-[#020a05]/45 border border-green-950/20 rounded-2xl flex justify-between items-center gap-4 text-xs sm:text-sm font-semibold">
                          <div>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${
                              blog.status === 'published' ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                            }`}>
                              {blog.status}
                            </span>
                            <h3 className="font-bold text-sm text-white mt-1.5">{blog.title}</h3>
                            <p className="text-[10px] text-gray-450 mt-0.5">Category: {blog.category} | By {blog.author} | {blog.date}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenBlogEdit(blog)}
                              className="p-1.5 bg-green-950/30 border border-green-900/40 text-primary-400 hover:text-white rounded-lg cursor-pointer"
                              title="Edit post"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (confirm("Delete this blog post?")) {
                                  await deleteBlog(blog.id);
                                }
                              }}
                              className="p-1.5 bg-green-950/30 border border-green-900/40 text-red-500 hover:text-white rounded-lg cursor-pointer"
                              title="Delete post"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB: REVIEWS & TESTIMONIALS MANAGEMENT */}
              {activeTab === 'reviews' && (
                <motion.div
                  key="reviews"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <h2 className="font-serif font-bold text-xl text-white flex items-center gap-2">
                        <Star className="w-5 h-5 text-primary-500" />
                        Reviews & Testimonials Moderation
                      </h2>
                    </div>

                    <button
                      onClick={handleOpenAddReview}
                      className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Add Testimonial</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Search reviews..."
                        value={reviewSearch}
                        onChange={(e) => setReviewSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-[#020a05]/50 border border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-white"
                      />
                    </div>
                    
                    {/* Status filters */}
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Pending', 'Approved', 'Hidden'].map(status => (
                        <button
                          key={status}
                          onClick={() => setReviewFilterStatus(status)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            reviewFilterStatus === status
                              ? 'bg-primary-600 text-white border-primary-500 shadow-sm'
                              : 'bg-green-950/10 text-gray-400 border-green-900/30 hover:border-green-800'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="space-y-4">
                    {filteredReviews.length === 0 ? (
                      <p className="text-xs text-gray-500 py-12 text-center">No reviews match the selected filters.</p>
                    ) : (
                      filteredReviews.map(review => {
                        const plant = plants.find(p => p.id === review.plantId);
                        return (
                          <div 
                            key={review.id} 
                            className="p-4 bg-[#020a05]/45 border border-green-950/20 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs sm:text-sm font-semibold"
                          >
                            <div className="space-y-1 max-w-xl text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider ${
                                  review.status === 'approved' 
                                    ? 'bg-emerald-500/10 text-emerald-450 border border-emerald-500/20' 
                                    : review.status === 'pending'
                                      ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse'
                                      : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                                }`}>
                                  {review.status}
                                </span>
                                {review.featured && (
                                  <span className="px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
                                    Featured Testimonial
                                  </span>
                                )}
                                <span className="text-gray-450 text-[10px]">({review.date || 'Recent'})</span>
                              </div>
                              
                              <h3 className="font-bold text-sm text-white flex items-center gap-2 flex-wrap">
                                {review.name}
                                {review.location && <span className="text-xs text-gray-400 font-semibold">({review.location})</span>}
                                {plant && (
                                  <span className="text-xs text-gray-450 font-normal">
                                    for <Link to={`/plants/${plant.id}`} className="text-primary-400 hover:underline">{plant.name}</Link>
                                  </span>
                                )}
                              </h3>

                              {/* Star display */}
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star 
                                    key={star} 
                                    className={`w-3.5 h-3.5 ${star <= review.rating ? 'text-amber-450 fill-amber-450' : 'text-gray-600'}`} 
                                  />
                                ))}
                              </div>

                              <p className="text-gray-300 text-xs italic mt-1 font-normal">"{review.comment}"</p>
                              
                              {review.image && (
                                <div className="mt-2">
                                  <img 
                                    src={review.image} 
                                    alt="Review attach" 
                                    className="w-16 h-16 object-cover rounded-lg border border-green-950/30 cursor-pointer hover:border-primary-500 transition"
                                    onClick={() => setActiveReviewImage(review.image)}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Control Actions */}
                            <div className="flex flex-wrap gap-2 sm:self-center shrink-0 w-full sm:w-auto">
                              {review.status !== 'approved' && (
                                <button
                                  onClick={() => approveReview(review.id)}
                                  className="px-2.5 py-1.5 bg-emerald-600/25 border border-emerald-500/30 text-emerald-400 hover:text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              {review.status !== 'hidden' && (
                                <button
                                  onClick={() => hideReview(review.id)}
                                  className="px-2.5 py-1.5 bg-amber-600/10 border border-amber-500/20 text-amber-500 hover:text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                                >
                                  Hide
                                </button>
                              )}
                              <button
                                onClick={() => toggleFeatureReview(review.id, !review.featured)}
                                className={`px-2.5 py-1.5 border text-[10px] font-extrabold rounded-lg cursor-pointer ${
                                  review.featured
                                    ? 'bg-purple-600/25 border-purple-500/35 text-purple-400 hover:text-white'
                                    : 'bg-green-950/30 border-green-900/40 text-gray-400 hover:text-white'
                                }`}
                              >
                                {review.featured ? 'Unfeature' : 'Feature'}
                              </button>
                              <button
                                onClick={() => handleOpenEditReview(review)}
                                className="p-1.5 bg-green-950/30 border border-green-900/40 text-primary-400 hover:text-white rounded-lg cursor-pointer"
                                title="Edit review"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={async () => {
                                  if (confirm("Are you sure you want to delete this review permanently?")) {
                                    await deleteReview(review.id);
                                  }
                                }}
                                className="p-1.5 bg-green-950/30 border border-green-900/40 text-red-500 hover:text-white rounded-lg cursor-pointer"
                                title="Delete review"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 5: INQUIRY MANAGEMENT */}
              {activeTab === 'inquiries' && (
                <motion.div
                  key="inquiries"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 rounded-3xl border border-green-950/30 bg-[#081b10]/60 space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Search inquiries (Name, phone, location)..."
                        value={inquirySearch}
                        onChange={(e) => setInquirySearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-[#020a05]/50 border border-green-950/30 rounded-xl text-xs font-semibold focus:outline-none focus:border-primary-500 text-white"
                      />
                    </div>
                    
                    {/* Status filters */}
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'New', 'Contacted', 'Completed'].map(status => (
                        <button
                          key={status}
                          onClick={() => setInquiryFilterStatus(status)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            inquiryFilterStatus === status
                              ? 'bg-primary-600 text-white border-primary-500 shadow-sm'
                              : 'bg-green-950/10 text-gray-400 border-green-900/30 hover:border-green-800'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Accordion list */}
                  <div className="space-y-4">
                    {filteredInquiries.length === 0 ? (
                      <p className="text-xs text-gray-500 py-12 text-center">No customer inquiries match current filters.</p>
                    ) : (
                      filteredInquiries.map(inquiry => {
                        const isExpanded = !!expandedInquiries[inquiry.id];
                        return (
                          <div 
                            key={inquiry.id} 
                            className="bg-[#020a05]/40 border border-green-950/20 rounded-2xl overflow-hidden text-xs"
                          >
                            {/* Accordion Header */}
                            <div 
                              onClick={() => toggleInquiryExpand(inquiry.id)}
                              className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-green-950/10 transition"
                            >
                              <div className="space-y-1">
                                <span className="text-[10px] text-gray-450 block font-bold">Ref: {inquiry.id}</span>
                                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                                  {inquiry.customerName}
                                  <span className="text-[10px] text-gray-400 font-semibold">({inquiry.date})</span>
                                </h3>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-primary-400">Total: ₹{inquiry.totalAmount}</span>
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getInquiryStatusBadge(inquiry.status)}`}>
                                  {inquiry.status}
                                </span>
                                {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                              </div>
                            </div>

                            {/* Accordion Content */}
                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: 'auto' }}
                                  exit={{ height: 0 }}
                                  className="border-t border-green-950/25 bg-green-950/5 overflow-hidden"
                                >
                                  <div className="p-4 sm:p-5 space-y-4 text-gray-400 font-semibold">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div>
                                        <h4 className="text-white text-[10px] uppercase font-bold tracking-wider mb-1">Customer Details</h4>
                                        <p>Phone: <span className="text-white">{inquiry.customerPhone}</span></p>
                                        <p>Location Address: <span className="text-white">{inquiry.deliveryAddress}</span></p>
                                        {inquiry.note && <p className="italic mt-1.5 text-amber-500">Note: "{inquiry.note}"</p>}
                                      </div>
                                      
                                      <div className="space-y-2">
                                        <h4 className="text-white text-[10px] uppercase font-bold tracking-wider mb-1">Update Status</h4>
                                        <div className="flex items-center gap-2">
                                          <select
                                            value={inquiry.status}
                                            onChange={async (e) => await updateOrderStatus(inquiry.id, e.target.value)}
                                            className="px-3 py-1.5 bg-[#020a05] border border-green-950/45 rounded-xl text-xs font-bold text-white cursor-pointer focus:outline-none"
                                          >
                                            <option value="New">New</option>
                                            <option value="Contacted">Contacted</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Cancelled">Cancelled</option>
                                          </select>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Items requested */}
                                    <div>
                                      <h4 className="text-white text-[10px] uppercase font-bold tracking-wider mb-1.5">Requested Plants</h4>
                                      <div className="space-y-1 bg-[#020a05]/20 p-3 rounded-xl border border-green-950/15">
                                        {inquiry.items?.map((item, idx) => (
                                          <div key={idx} className="flex justify-between">
                                            <span className="text-gray-300">{item.name} (Qty: {item.quantity})</span>
                                            <span className="text-white font-bold">₹{item.price * item.quantity}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Admin notes */}
                                    <div className="space-y-1.5">
                                      <label className="text-white text-[10px] uppercase font-bold tracking-wider block">Admin Private Notes</label>
                                      <div className="flex gap-2">
                                        <input
                                          type="text"
                                          placeholder="Add internal shipping or payment status notes..."
                                          defaultValue={inquiry.notes || ''}
                                          onBlur={async (e) => await addOrderNote(inquiry.id, e.target.value)}
                                          className="w-full px-3 py-2 bg-[#020a05] border border-green-950/30 rounded-xl text-xs text-white focus:outline-none focus:border-primary-500"
                                        />
                                        <button className="px-4 py-2 bg-green-950 border border-green-800 text-green-400 font-bold rounded-xl text-xs">Save</button>
                                      </div>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 6: BUSINESS SETTINGS */}
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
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
                            value={settingsForm.businessName}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, businessName: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none focus:border-primary-500 text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Tagline</label>
                          <input 
                            type="text"
                            value={settingsForm.tagline}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, tagline: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none focus:border-primary-500 text-white"
                          />
                        </div>
                        <div className="sm:col-span-2 space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">About Nursery Narrative</label>
                          <textarea 
                            rows="3"
                            value={settingsForm.about}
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
                            value={settingsForm.phone}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, phone: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">WhatsApp Code</label>
                          <input 
                            type="text"
                            value={settingsForm.whatsapp}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, whatsapp: e.target.value }))}
                            placeholder="e.g. 918125326472"
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Business Hours</label>
                          <input 
                            type="text"
                            value={settingsForm.businessHours}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, businessHours: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3 space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Google Maps Embed Frame URL</label>
                          <input 
                            type="text"
                            value={settingsForm.googleMapsEmbed}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, googleMapsEmbed: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-3 space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Location Address</label>
                          <input 
                            type="text"
                            value={settingsForm.address}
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
                            value={settingsForm.instagramUrl}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, instagramUrl: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Facebook URL</label>
                          <input 
                            type="text"
                            value={settingsForm.facebookUrl}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, facebookUrl: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">YouTube URL</label>
                          <input 
                            type="text"
                            value={settingsForm.youtubeUrl}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, youtubeUrl: e.target.value }))}
                            className="w-full px-3.5 py-2.5 bg-[#020a05] border border-green-950/40 rounded-xl focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase font-bold text-gray-400">Google Reviews Page</label>
                          <input 
                            type="text"
                            value={settingsForm.googleReviewsUrl}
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
              )}

              {/* TAB 8: AI ASSISTANT SETTINGS */}
              {activeTab === 'ai-settings' && (
                <motion.div
                  key="ai-settings"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="glass-card p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-green-950/30 bg-white dark:bg-[#081b10]/60 space-y-8"
                >
                  <div className="border-b border-green-950/20 pb-4">
                    <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-emerald-500" />
                      AI Nursery Assistant Panel
                    </h2>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-semibold">Configure the floating chatbot assistant settings and view usage statistics.</p>
                  </div>

                  {aiSettingsSuccess && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-xs text-emerald-400 font-bold">
                      <CheckCircle className="w-4 h-4 text-emerald-450" />
                      <span>AI Settings saved and synced successfully!</span>
                    </div>
                  )}

                  {/* AI Status & Config Form */}
                  <form onSubmit={handleAISettingsSubmit} className="space-y-6 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
                    <div className="space-y-4">
                      <h3 className="text-gray-900 dark:text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-[#10b981] pl-2 text-left">AI Assistant Settings</h3>
                      
                      {/* Toggle Enable/Disable */}
                      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#020a05] border border-gray-200 dark:border-green-950/30 rounded-2xl">
                        <div className="text-left">
                          <label className="text-xs font-bold text-gray-900 dark:text-white block">Enable AI Nursery Assistant</label>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold block mt-0.5">Toggle the floating chat button on/off on public pages.</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer select-none">
                          <input 
                            type="checkbox"
                            checked={settingsForm.aiEnabled}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, aiEnabled: e.target.checked }))}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-green-950/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-white" />
                        </label>
                      </div>

                      {/* Welcome Message */}
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Welcome Message</label>
                        <textarea 
                          rows="2" required
                          value={settingsForm.aiWelcomeMessage}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, aiWelcomeMessage: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white resize-none"
                        />
                      </div>

                      {/* System Prompt Template */}
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400 font-sans">AI System Prompt Template</label>
                        <textarea 
                          rows="6" required
                          value={settingsForm.aiSystemPrompt}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, aiSystemPrompt: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white font-mono text-xs leading-relaxed"
                        />
                        <span className="text-[9px] text-gray-500 dark:text-gray-400 block leading-normal mt-0.5">Use placeholders like <code>{'{businessInfo}'}</code>, <code>{'{availablePlants}'}</code>, and <code>{'{servicesInfo}'}</code> to inject dynamically retrieved website data.</span>
                      </div>

                      {/* Suggested Questions */}
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">Suggested Questions (One per line)</label>
                        <textarea 
                          rows="4" required
                          value={settingsForm.aiSuggestedQuestions.join('\n')}
                          onChange={(e) => setSettingsForm(prev => ({ 
                            ...prev, 
                            aiSuggestedQuestions: e.target.value.split('\n').filter(q => q.trim() !== '') 
                          }))}
                          className="w-full px-3.5 py-2.5 bg-white dark:bg-[#020a05] border border-gray-200 dark:border-green-950/40 rounded-xl focus:outline-none focus:border-[#10b981] text-gray-900 dark:text-white font-sans"
                          placeholder="What are the best indoor plants?&#10;How often should I water my Snake Plant?&#10;Do you provide landscaping services?"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={aiSettingsLoading}
                      className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50"
                    >
                      {aiSettingsLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                      <span>Save AI Configuration</span>
                    </button>
                  </form>

                  {/* Usage Statistics Section */}
                  <div className="space-y-6 pt-6 border-t border-green-950/20">
                    <h3 className="text-gray-900 dark:text-white text-xs uppercase font-extrabold tracking-wider border-l-2 border-[#10b981] pl-2 text-left">Usage Statistics & Analytics</h3>
                    
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 border border-gray-200 dark:border-green-950/30 rounded-2xl flex items-center justify-between text-left">
                        <div>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider block">Conversations Started</span>
                          <span className="text-3xl font-extrabold text-gray-900 dark:text-white block mt-1">{aiStats?.conversationsCount || 0}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-450">
                          <MessageSquare className="w-5 h-5" />
                        </div>
                      </div>
                      
                      <div className="p-4 bg-gray-50 dark:bg-[#020a05]/60 border border-gray-200 dark:border-green-950/30 rounded-2xl flex items-center justify-between text-left">
                        <div>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider block">Messages Processed</span>
                          <span className="text-3xl font-extrabold text-emerald-400 block mt-1">{aiStats?.messagesCount || 0}</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-450">
                          <Bot className="w-5 h-5" />
                        </div>
                      </div>
                    </div>

                    {/* Dual Chart Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Suggested Questions Clicks Chart */}
                      {Object.keys(aiStats?.questionClicks || {}).length > 0 ? (
                        <div className="p-4 sm:p-5 bg-gray-50 dark:bg-[#020a05]/30 border border-gray-200 dark:border-green-950/20 rounded-2xl text-left space-y-4">
                          <h4 className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Suggested Questions Click Activity</h4>
                          <div className="w-full overflow-hidden">
                            <ResponsiveContainer width="100%" height={200}>
                              <BarChart data={Object.entries(aiStats?.questionClicks || {}).map(([key, val]) => ({
                                question: key.length > 20 ? key.substring(0, 18) + '..' : key,
                                clicks: val
                              }))}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.15} />
                                <XAxis dataKey="question" stroke="#6b7280" fontSize={9} tickLine={false} />
                                <YAxis stroke="#6b7280" fontSize={9} tickLine={false} />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#020d06', border: '1px solid #14532d', borderRadius: '12px' }}
                                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="clicks" fill="#10b981" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 bg-gray-50 dark:bg-[#020a05]/10 border border-gray-200 dark:border-green-950/10 rounded-2xl text-center text-xs text-gray-500 font-semibold flex items-center justify-center min-h-[200px]">
                          No click data recorded yet for suggested questions.
                        </div>
                      )}

                      {/* Most Asked Topics Chart */}
                      {Object.keys(aiStats?.mostAskedQuestions || {}).length > 0 ? (
                        <div className="p-4 sm:p-5 bg-gray-50 dark:bg-[#020a05]/30 border border-gray-200 dark:border-green-950/20 rounded-2xl text-left space-y-4">
                          <h4 className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Most Asked Topics (User Queries)</h4>
                          <div className="w-full overflow-hidden">
                            <ResponsiveContainer width="100%" height={200}>
                              <BarChart data={Object.entries(aiStats?.mostAskedQuestions || {}).map(([key, val]) => ({
                                topic: key.replace(' Plants Search', '').replace(' Inquiry', '').replace(' Advice', ''),
                                queries: val
                              }))}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#14532d" opacity={0.15} />
                                <XAxis dataKey="topic" stroke="#6b7280" fontSize={8} tickLine={false} />
                                <YAxis stroke="#6b7280" fontSize={9} tickLine={false} />
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#020d06', border: '1px solid #14532d', borderRadius: '12px' }}
                                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="queries" fill="#ecc347" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 bg-gray-50 dark:bg-[#020a05]/10 border border-gray-200 dark:border-green-950/10 rounded-2xl text-center text-xs text-gray-500 font-semibold flex items-center justify-center min-h-[200px]">
                          No topic inquiry data recorded yet.
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>

      {/* PLANT RECORD ADD / EDIT MODAL */}
      <AnimatePresence>
        {showPlantModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPlantModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#081b10] border border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-300 text-left"
            >
              <h3 className="font-serif font-bold text-lg text-white mb-4">
                {editingPlant ? 'Edit Plant Details' : 'Add New Plant Record'}
              </h3>
              <form onSubmit={handlePlantSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Plant Name</label>
                    <input 
                      type="text" required name="name" value={plantForm.name} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Scientific Name</label>
                    <input 
                      type="text" name="scientificName" value={plantForm.scientificName} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Category</label>
                    <select 
                      name="category" 
                      value={isCustomCategory ? 'Others' : plantForm.category} 
                      onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      {BASE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      {dynamicCategories.filter(cat => !BASE_CATEGORIES.includes(cat)).map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="Others">Others</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Price (₹)</label>
                    <input 
                      type="number" required name="price" value={plantForm.price} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Stock Count</label>
                    <input 
                      type="number" required name="stockCount" value={plantForm.stockCount} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Low Stock Limit</label>
                    <input 
                      type="number" required name="lowStockLimit" value={plantForm.lowStockLimit} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Indoor/Outdoor</label>
                    <select 
                      name="indoorOutdoor" value={plantForm.indoorOutdoor} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    >
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Sunlight</label>
                    <input 
                      type="text" name="sunlight" value={plantForm.sunlight} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Water</label>
                    <input 
                      type="text" name="water" value={plantForm.water} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Maintenance</label>
                    <select 
                      name="maintenance" value={plantForm.maintenance} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    >
                      <option value="Very Low">Very Low</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Availability Status</label>
                    <select 
                      name="stockStatus" value={plantForm.stockStatus} onChange={handlePlantInputChange}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>
                </div>

                {isCustomCategory && (
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Custom Category Name</label>
                    <input 
                      type="text" 
                      required 
                      name="category" 
                      value={plantForm.category} 
                      onChange={(e) => setPlantForm(prev => ({ ...prev, category: e.target.value }))}
                      placeholder="e.g. Exotic Plants"
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Plant Images Upload</label>
                  <ImageUpload 
                    images={plantForm.images}
                    onChange={(urls) => setPlantForm(prev => ({ ...prev, images: urls }))}
                    multiple={true}
                    folder="plants"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Description</label>
                  <textarea 
                    rows="2" name="description" value={plantForm.description} onChange={handlePlantInputChange}
                    className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowPlantModal(false)}
                    className="px-4 py-2 bg-green-950 border border-green-800 text-gray-300 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Plant
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* BLOG MODAL ADD / EDIT */}
      <AnimatePresence>
        {showBlogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBlogModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#081b10] border border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-300 text-left space-y-4"
            >
              <h3 className="font-serif font-bold text-lg text-white">
                {editingBlog ? 'Edit Blog Article' : 'Write New Blog Article'}
              </h3>
              <form onSubmit={handleBlogSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Article Title</label>
                  <input
                    type="text" required
                    value={blogForm.title}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Category</label>
                    <select
                      value={blogForm.category}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    >
                      <option value="Plant Care Tips">Plant Care Tips</option>
                      <option value="Gardening Guides">Gardening Guides</option>
                      <option value="Seasonal Planting">Seasonal Planting</option>
                      <option value="Pest Control">Pest Control</option>
                      <option value="Home Garden Ideas">Home Garden Ideas</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Publication Status</label>
                    <select
                      value={blogForm.status}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Cover Image</label>
                  <ImageUpload 
                    images={blogForm.image}
                    onChange={(url) => setBlogForm(prev => ({ ...prev, image: url }))}
                    multiple={false}
                    folder="blogs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Article Content (HTML supported)</label>
                  <textarea
                    rows="4" required
                    value={blogForm.content}
                    onChange={(e) => setBlogForm(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none resize-none"
                  />
                </div>

                {/* SEO Fields */}
                <div className="space-y-3.5 border-t border-green-950/20 pt-3">
                  <h4 className="text-[10px] uppercase font-extrabold text-primary-400">SEO Meta Settings</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-gray-400">SEO Title</label>
                      <input
                        type="text"
                        value={blogForm.seoTitle}
                        onChange={(e) => setBlogForm(prev => ({ ...prev, seoTitle: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase font-bold text-gray-400">SEO Keywords</label>
                      <input
                        type="text"
                        value={blogForm.keywords}
                        onChange={(e) => setBlogForm(prev => ({ ...prev, keywords: e.target.value }))}
                        className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-gray-400">SEO Meta Description</label>
                    <textarea
                      rows="2"
                      value={blogForm.seoDescription}
                      onChange={(e) => setBlogForm(prev => ({ ...prev, seoDescription: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowBlogModal(false)}
                    className="px-4 py-2 bg-green-950 border border-green-800 text-gray-300 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Article
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GALLERY ADD MEDIA LINK MODAL */}
      <AnimatePresence>
        {showGalleryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGalleryModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-[#081b10] border border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 text-xs sm:text-sm font-semibold text-gray-300 space-y-4 text-left"
            >
              <h3 className="font-serif font-bold text-lg text-white">Add Gallery Media File</h3>
              <form onSubmit={handleGallerySubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Media Image Upload</label>
                  <ImageUpload 
                    images={galleryForm.url}
                    onChange={(url) => setGalleryForm(prev => ({ ...prev, url }))}
                    multiple={false}
                    folder="gallery"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Media Type</label>
                    <select
                      value={galleryForm.type}
                      onChange={(e) => setGalleryForm(prev => ({ ...prev, type: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Category Tag</label>
                    <select
                      value={galleryForm.category}
                      onChange={(e) => setGalleryForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value="Nursery Collection">Nursery Collection</option>
                      <option value="Premium Trees">Premium Trees</option>
                      <option value="Bonsai Collection">Bonsai Collection</option>
                      <option value="Landscaping Projects">Landscaping Projects</option>
                      <option value="Events & Recognition">Events & Recognition</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowGalleryModal(false)}
                    className="px-4 py-2 bg-green-950 border border-green-800 text-gray-300 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Media
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* REVIEW / TESTIMONIAL ADD / EDIT MODAL */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReviewModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-[#081b10] border border-green-950/40 rounded-3xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto text-xs sm:text-sm font-semibold text-gray-300 text-left space-y-4"
            >
              <h3 className="font-serif font-bold text-lg text-white">
                {editingReview ? 'Edit Review / Testimonial' : 'Add New Testimonial'}
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Reviewer Name</label>
                    <input 
                      type="text" required
                      value={reviewForm.name} 
                      onChange={(e) => setReviewForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Location (Optional)</label>
                    <input 
                      type="text"
                      placeholder="e.g. Rajahmundry, AP"
                      value={reviewForm.location || ''} 
                      onChange={(e) => setReviewForm(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Star Rating (1-5)</label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, rating: Number(e.target.value) }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={2}>2 Stars</option>
                      <option value={1}>1 Star</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Associated Plant</label>
                    <select
                      value={reviewForm.plantId || ''}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, plantId: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value="">None (General Testimonial)</option>
                      {plants.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-gray-400">Moderation Status</label>
                    <select
                      value={reviewForm.status}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, status: e.target.value }))}
                      className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none cursor-pointer"
                    >
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </div>

                  <div className="space-y-1 flex items-center gap-2 pt-5">
                    <input 
                      type="checkbox"
                      id="form-review-featured"
                      checked={reviewForm.featured}
                      onChange={(e) => setReviewForm(prev => ({ ...prev, featured: e.target.checked }))}
                      className="rounded border-green-950 bg-[#020a05] text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer"
                    />
                    <label htmlFor="form-review-featured" className="text-[10px] uppercase font-bold text-gray-450 cursor-pointer select-none">
                      Feature as Testimonial
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Review Comments</label>
                  <textarea
                    rows="3" required
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                    className="w-full px-3 py-2 bg-[#020a05] border border-green-950/40 rounded-xl text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-gray-400">Review Photo</label>
                  <ImageUpload 
                    images={reviewForm.image}
                    onChange={(url) => setReviewForm(prev => ({ ...prev, image: url }))}
                    multiple={false}
                    folder="reviews"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 bg-green-950 border border-green-800 text-gray-300 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-750 text-white rounded-xl font-bold cursor-pointer"
                  >
                    Save Review
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lightbox for review image */}
      <AnimatePresence>
        {activeReviewImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveReviewImage(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm cursor-zoom-out"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-3xl max-h-[90vh] z-10"
            >
              <button 
                onClick={() => setActiveReviewImage(null)}
                className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img 
                src={activeReviewImage} 
                alt="Review attached zoom" 
                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Admin;
