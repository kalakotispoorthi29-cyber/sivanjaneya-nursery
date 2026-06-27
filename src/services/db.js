import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import imageCompression from "browser-image-compression";
import { db as firestoreDb, isFirebaseInitialized, storage } from './firebase';

// SEED DATA FOR DEMO MODE
const SEED_PLANTS = [
  {
    id: 'p1',
    name: 'Snake Plant (Sansevieria)',
    scientificName: 'Sansevieria trifasciata',
    category: 'Indoor Plants',
    price: 1000,
    size: 'Medium',
    sunlight: 'Low to Partial Shade',
    water: 'Every 2-3 weeks',
    maintenance: 'Low',
    indoorOutdoor: 'Indoor',
    tags: ['Air Purifying', 'Hardy'],
    isAirPurifying: true,
    isPetFriendly: false,
    stockStatus: 'In Stock',
    stockCount: 45,
    lowStockLimit: 10,
    description: 'The Snake Plant is one of the most resilient indoor plants. It has upright, sword-like leaves with green and yellow striping. Excellent for bedrooms as it releases oxygen at night.',
    careGuide: {
      light: 'Thrives in indirect sunlight but tolerates low light or full sun.',
      water: 'Allow the soil to dry out completely between waterings. Overwatering is its main enemy.',
      temperature: 'Best kept between 15°C and 30°C.',
      fertilizer: 'Feed once in spring and once in summer with balanced houseplant food.',
      growth: 'Slow grower, reaches up to 3-4 feet in height.'
    },
    images: [
      'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80'
    ]
  },
  {
    id: 'p2',
    name: 'Areca Palm',
    scientificName: 'Dypsis lutescens',
    category: 'Indoor Plants',
    price: 1000,
    size: 'Large',
    sunlight: 'Bright Indirect Light',
    water: 'Twice a week',
    maintenance: 'Medium',
    indoorOutdoor: 'Indoor',
    tags: ['Air Purifying', 'Pet Friendly', 'Tropical'],
    isAirPurifying: true,
    isPetFriendly: true,
    stockStatus: 'In Stock',
    stockCount: 20,
    lowStockLimit: 5,
    description: 'A beautiful tropical palm that features feathery, arching fronds. Acts as an excellent natural humidifier and purifies the air of toxic elements.',
    careGuide: {
      light: 'Requires bright, indirect sunlight. Harsh sun will scorch the leaves.',
      water: 'Keep the soil lightly moist, but not soggy. Avoid letting it stand in water.',
      temperature: 'Prefers warm temperatures around 18°C to 25°C.',
      fertilizer: 'Feed monthly during the active growing season with liquid fertilizer.',
      growth: 'Can grow up to 6-8 feet indoors, creating a lush green screen.'
    },
    images: [
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1525498128493-380d1990a112?auto=format&fit=crop&w=600&q=80'
    ]
  },
  {
    id: 'p3',
    name: 'Bougainvillea (Paperflower)',
    scientificName: 'Bougainvillea spectabilis',
    category: 'Flowering Plants',
    price: 1000,
    size: 'Medium',
    sunlight: 'Full Sun',
    water: 'Once a week',
    maintenance: 'Low',
    indoorOutdoor: 'Outdoor',
    tags: ['Vibrant Flowers', 'Drought Resistant', 'Climber'],
    isAirPurifying: false,
    isPetFriendly: false,
    stockStatus: 'In Stock',
    stockCount: 60,
    lowStockLimit: 15,
    description: 'A showstopping climber known for its paper-like bracts in shades of pink, purple, and red. Perfect for terrace borders or sunny entryways.',
    careGuide: {
      light: 'Needs at least 6 hours of direct sunlight daily for rich flowering.',
      water: 'Water thoroughly, then let the top 2 inches of soil dry. Highly drought tolerant.',
      temperature: 'Thrives in hot tropical climates.',
      fertilizer: 'Use a high-potassium fertilizer monthly to encourage massive blooming.',
      growth: 'Fast-growing climber, can be pruned into bushes or trained on walls.'
    },
    images: [
      'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1508780709619-7956203a464d?auto=format&fit=crop&w=600&q=80'
    ]
  },
  {
    id: 'p4',
    name: 'Thai Mango Plant',
    scientificName: 'Mangifera indica "Nam Dok Mai"',
    category: 'Fruit Plants',
    price: 1000,
    size: 'Large',
    sunlight: 'Full Sun',
    water: 'Regularly when young',
    maintenance: 'Medium',
    indoorOutdoor: 'Outdoor',
    tags: ['Edible Fruit', 'Grafted', 'High Yield'],
    isAirPurifying: false,
    isPetFriendly: true,
    stockStatus: 'Low Stock',
    stockCount: 5,
    lowStockLimit: 10,
    description: 'Premium grafted mango plant that produces sweet, fiber-free fruits. Can bear fruit in 1-2 years, suitable for spacious gardens or large containers.',
    careGuide: {
      light: 'Direct sunlight is crucial for fruit development.',
      water: 'Water deep weekly. Once established, mangoes are moderately drought tolerant.',
      temperature: 'Enjoys hot tropical or subtropical climates.',
      fertilizer: 'Apply organic compost or fruit-specialist NPK fertilizer every 3 months.',
      growth: 'Can be pruned to maintain a height of 8-10 feet in home gardens.'
    },
    images: [
      'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80'
    ]
  },
  {
    id: 'p5',
    name: 'Holy Basil (Tulsi)',
    scientificName: 'Ocimum tenuiflorum',
    category: 'Outdoor Plants',
    price: 1000,
    size: 'Small',
    sunlight: 'Full Sun to Partial',
    water: 'Daily (moderate)',
    maintenance: 'Low',
    indoorOutdoor: 'Outdoor',
    tags: ['Medicinal', 'Aromatic', 'Sacred'],
    isAirPurifying: true,
    isPetFriendly: true,
    stockStatus: 'In Stock',
    stockCount: 120,
    lowStockLimit: 20,
    description: 'A highly sacred plant in Indian households. Used in herbal tea to boost immunity, relieve stress, and treat respiratory ailments.',
    careGuide: {
      light: 'Thrives in bright sunlight. Needs at least 4 hours of sun.',
      water: 'Keep soil moist but never waterlogged. Water daily during hot summer months.',
      temperature: 'Thrives in warm, tropical temperatures.',
      fertilizer: 'Feed with organic liquid compost once a month.',
      growth: 'Bushy herb growing up to 2 feet tall.'
    },
    images: [
      'https://images.unsplash.com/photo-1618251216997-c812d46e917d?auto=format&fit=crop&w=600&q=80'
    ]
  }
];

const SEED_BLOGS = [
  {
    id: 'b1',
    title: '5 Crucial Tips for Thriving Indoor Plants',
    excerpt: 'Keeping houseplants happy is easier than you think. Learn the basic mistakes to avoid regarding water, light, and potting mixes.',
    content: '<p>Growing plants indoors brings fresh energy, natural air filtration, and aesthetic joy to any space. However, many beginners find their plants dying within a few weeks. Here are the 5 golden rules to ensure your indoor plants thrive:</p><h3>1. Master the Soil Dryness Test</h3><p>Overwatering is the single most common cause of houseplant death. Instead of watering on a strict calendar schedule, push your finger about 2 inches into the soil. If it feels dry, it is time to water. If it feels cool or damp, wait!</p><h3>2. Match Light to the Plant</h3><p>Not all plants are built the same. A Snake Plant will tolerate a dim corner, but an Areca Palm will slowly wilt. Observe your rooms: south-facing windows get intense bright light, while north-facing windows receive gentle shadow light.</p><h3>3. Choose Pots with Proper Drainage</h3><p>Always use pots that have holes in the bottom. Sitting water rots the roots, leading to root rot which is very difficult to cure.</p>',
    author: 'Dr. Mallu Veerendra Kumar (MD)',
    date: 'June 10, 2026',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
    category: 'Plant Care Tips',
    status: 'published',
    seoTitle: '5 Tips for Thriving Indoor Plants | Sivanjaneya Nursery',
    seoDescription: 'Master houseplant watering, lighting, and drainage with expert tips from Dr. Mallu Veerendra Kumar.',
    keywords: 'indoor plants care, houseplant tips, snake plant care, watering plants'
  },
  {
    id: 'b2',
    title: 'The Organic Secret to Massive Bougainvillea Blooms',
    excerpt: 'Struggling to get your paperflowers to bloom? Discover the soil composition, pruning schedules, and fertilization techniques we use at Sivanjaneya Nursery.',
    content: '<p>Bougainvillea plants are known for their incredibly intense, neon-bright paper bracts. Yet, we often get customers asking, "Why is my plant just growing leaves and no flowers?" The answer lies in how you treat them. Bougainvilleas flourish on neglect. Here is our secret recipe for blooms:</p><h3>1. Starve Them of Excess Water</h3><p>Bougainvilleas are drought-loving plants. Let the plant wilt slightly before watering deeply. This water stress triggers a survival instinct that causes them to drop leaves and explode in flowers.</p>',
    author: 'Mr. Mallu Polaraju (Founder)',
    date: 'May 24, 2026',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=600&q=80',
    category: 'Gardening Advice',
    status: 'published',
    seoTitle: 'How to Bloom Bougainvillea Organically | Nursery Secret',
    seoDescription: 'Discover the secret watering stress and pruning methods for massive Bougainvillea blooms from our founder.',
    keywords: 'bougainvillea flowering tips, paper flower blooms, organic garden hacks'
  }
];

const SEED_REVIEWS = [
  {
    id: 'r1',
    name: 'Somilla D. Silva',
    rating: 5,
    date: 'June 18, 2026',
    comment: 'Wonderful collection of plants! The quality is premium and the pricing is very reasonable. Highly recommend their landscaping consulting.',
    location: 'AP',
    status: 'approved',
    featured: true
  },
  {
    id: 'r2',
    name: 'Ramesh Kumar',
    rating: 5,
    date: 'June 14, 2026',
    comment: 'Ordered 15 Areca Palms for our office. The plants arrived in pristine condition, very green and well-hydrated. The WhatsApp coordination was extremely fast and delivery was done the same evening!',
    location: 'Vijayawada',
    status: 'approved',
    featured: true
  },
  {
    id: 'r3',
    name: 'Suhasini Reddy',
    rating: 5,
    date: 'June 05, 2026',
    comment: 'The Holy Basil and Thai Mango plants are thriving in my terrace garden. The care instructions provided on the details page were spot-on. Will definitely order more fruit plants!',
    location: 'Guntur',
    status: 'approved',
    featured: false
  }
];

const SEED_ORDERS = [
  {
    id: 'ord_1',
    customerName: 'Venkatesh Rao',
    customerPhone: '9848022338',
    deliveryAddress: 'Door No: 4-12, Kadiyapulanka, Kadiyam, AP',
    items: [
      { plantId: 'p1', name: 'Snake Plant (Sansevieria)', price: 349, quantity: 2 },
      { plantId: 'p2', name: 'Areca Palm', price: 499, quantity: 1 }
    ],
    totalAmount: 1197,
    note: 'Please deliver in the evening',
    userUid: 'user_venky',
    date: 'June 15, 2026',
    status: 'Delivered',
    notes: 'Delivered and verified.'
  },
  {
    id: 'ord_2',
    customerName: 'Lakshmi Prasanna',
    customerPhone: '7013554489',
    deliveryAddress: 'Apartment 4B, Rajahmundry, AP',
    items: [
      { plantId: 'p5', name: 'Holy Basil (Tulsi)', price: 99, quantity: 5 }
    ],
    totalAmount: 495,
    note: 'Gift wrapping if possible',
    userUid: 'user_lakshmi',
    date: 'June 16, 2026',
    status: 'Confirmed',
    notes: 'Customer contacted on WhatsApp.'
  }
];

const SEED_GALLERY = [
  { id: 'g1', url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600', type: 'image', category: 'Nursery Stock', album: 'Indoor Foliage', createdAt: 'June 01, 2026' },
  { id: 'g2', url: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=600', type: 'image', category: 'Landscaping', album: 'Villa Gardens', createdAt: 'June 02, 2026' },
  { id: 'g3', url: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=600', type: 'image', category: 'Nursery Stock', album: 'Fruit Orchards', createdAt: 'June 03, 2026' }
];

const SEED_NOTIFICATIONS = [
  { id: 'n1', title: 'Low Stock Alert', message: 'Thai Mango Plant is below limit (5 left).', type: 'low_stock', read: false, createdAt: 'June 18, 2026' },
  { id: 'n2', title: 'New Order Received', message: 'Order ord_2 placed by Lakshmi Prasanna.', type: 'new_order', read: false, createdAt: 'June 16, 2026' }
];

const DEFAULT_SETTINGS = {
  businessName: 'Sivanjaneya Nursery',
  tagline: 'Premium Plants & Landscaping Services',
  about: 'Sivanjaneya Nursery is one of the leading nurseries in India, based in Kadiyapulanka, Andhra Pradesh. We offer premium plants, professional landscaping, and organic gardening services.',
  phone: '+91 8125326472',
  whatsapp: '918125326472',
  email: 'info@sivanjaneyanursery.com',
  businessHours: 'Mon - Sat: 8:00 AM - 7:00 PM (Sunday Closed)',
  address: 'Near Anjaneya Temple, NH 16, Kadiyapulanka, Kadiyam, Andhra Pradesh, India - 533126',
  googleMapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3816.035787611681!2d81.87979607516499!3d16.948216383868666!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a37a3f4e3c50937%3A0xc07aef4a5957b4de!2sKadiyapulanka%2C%20Kadiyam%2C%20Andhra%20Pradesh%20533126!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
  instagramUrl: 'https://www.instagram.com/sivanjaneya_nursery_and_pots/',
  facebookUrl: 'https://www.facebook.com/sivanjaneyanurserykadiyapulanka',
  youtubeUrl: 'https://www.youtube.com/@sivanjaneyanursery',
  googleReviewsUrl: 'https://g.page/r/sivanjaneyanursery/review',
  whatsappUrl: 'https://api.whatsapp.com/send?phone=918125326472',
  metaTitle: 'Sivanjaneya Nursery - Live Plant Shop & Landscaping Kadiyam',
  metaDescription: 'Buy premium plants online from India\'s top nursery in Kadiyapulanka, AP. We provide indoor foliage, flowering creepers, hybrid fruit saplings, bonsai, and landscaping consultation.',
  keywords: 'nursery, plant shop, kadiyapulanka, kadiyam nursery, fruit plants online, landscaping andhra pradesh, buy plants online india, bonsai trees',
  logoUrl: '/nursery_logo.png',
  faviconUrl: '/favicon.ico',
  heroVideoUrl: '',
  themeColors: {
    primary: '#10b981',
    darkBg: '#020a05'
  },
  aiEnabled: true,
  aiWelcomeMessage: 'Hello! I am your AI Nursery Assistant. How can I help you choose or care for your plants today?',
  aiSuggestedQuestions: [
    'What are the best indoor plants?',
    'How often should I water my Snake Plant?',
    'Do you provide landscaping services?',
    'How can I order on WhatsApp?'
  ],
  aiSystemPrompt: `You are the official AI Assistant for Sivanjaneya Nursery.
Answer using the business information below whenever possible.

Business Context:
{websiteContext}

User Question:
{userMessage}

Rules:
1. Prefer business information over general knowledge.
2. If the answer is not found in the business context, answer using your plant and gardening knowledge.
3. Never say you cannot answer unless the question is completely unrelated (e.g., coding, politics, sports).
4. Keep responses friendly, professional, and concise.
5. When users want to buy plants, suggest the WhatsApp Order button.
6. Format output STRICTLY as a JSON object with keys: 
   - "response" (markdown string)
   - "showWhatsAppCTA" (boolean)
   - "recommendedPlantIds" (array of strings, e.g. ["p1", "p2"])
   - "whatsappMessage" (string, a suggested message for the user to send to the nursery on WhatsApp based on their intent, or null)
If you recommend or suggest any plants from the catalog, list their exact IDs in the "recommendedPlantIds" array. If no specific plants are recommended, leave it as an empty array.`
};

// Seed initial values in local storage
const initializeSeeds = () => {
  if (!localStorage.getItem('nursery_plants')) {
    localStorage.setItem('nursery_plants', JSON.stringify(SEED_PLANTS));
  }
  if (!localStorage.getItem('nursery_blogs')) {
    localStorage.setItem('nursery_blogs', JSON.stringify(SEED_BLOGS));
  }
  if (!localStorage.getItem('nursery_reviews')) {
    localStorage.setItem('nursery_reviews', JSON.stringify(SEED_REVIEWS));
  }
  if (!localStorage.getItem('nursery_orders')) {
    localStorage.setItem('nursery_orders', JSON.stringify(SEED_ORDERS));
  }
  if (!localStorage.getItem('nursery_gallery')) {
    localStorage.setItem('nursery_gallery', JSON.stringify(SEED_GALLERY));
  }
  if (!localStorage.getItem('nursery_notifications')) {
    localStorage.setItem('nursery_notifications', JSON.stringify(SEED_NOTIFICATIONS));
  }

  // Check if we need to update the default settings or prompt template in local storage
  const existingSettings = localStorage.getItem('nursery_settings');
  if (existingSettings) {
    try {
      let needsUpdate = false;
      const parsed = JSON.parse(existingSettings);
      if (!parsed.aiSystemPrompt || !parsed.aiSystemPrompt.includes('{websiteContext}')) {
        parsed.aiSystemPrompt = DEFAULT_SETTINGS.aiSystemPrompt;
        needsUpdate = true;
      }
      if (parsed.youtubeUrl === 'https://youtube.com/sivanjaneyanursery') {
        parsed.youtubeUrl = 'https://www.youtube.com/@sivanjaneyanursery';
        needsUpdate = true;
      }
      if (needsUpdate) {
        localStorage.setItem('nursery_settings', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn("Failed to update settings in local storage:", e);
    }
  } else {
    localStorage.setItem('nursery_settings', JSON.stringify(DEFAULT_SETTINGS));
  }

  if (!localStorage.getItem('nursery_users')) {
    const mockUsers = [
      { uid: 'user123', name: 'John Doe', email: 'john@example.com', role: 'customer', phone: '+91 8125326472', address: 'Near Anjaneya Temple, Kadiyam, AP', lastLogin: 'June 18, 2026', totalOrders: 0, totalSpend: 0, savedPlants: ['p1', 'p2'], aiAnalysisCount: 2 },
      { uid: 'user_venky', name: 'Venkatesh Rao', email: 'venky@example.com', role: 'customer', phone: '9848022338', address: 'Door No: 4-12, Kadiyapulanka, Kadiyam, AP', lastLogin: 'June 15, 2026', totalOrders: 1, totalSpend: 1197, savedPlants: ['p1'], aiAnalysisCount: 1 },
      { uid: 'user_lakshmi', name: 'Lakshmi Prasanna', email: 'lakshmi@example.com', role: 'customer', phone: '7013554489', address: 'Apartment 4B, Rajahmundry, AP', lastLogin: 'June 16, 2026', totalOrders: 1, totalSpend: 495, savedPlants: ['p5'], aiAnalysisCount: 0 }
    ];
    localStorage.setItem('nursery_users', JSON.stringify(mockUsers));
  }
};

initializeSeeds();

export const dbService = {
  // --- IMAGE UPLOAD ---
  async uploadImage(file, folder = "plants") {

    // Compress image before upload
    const options = {
      maxSizeMB: 0.4,          // Compress to around 400 KB
      maxWidthOrHeight: 1200,  // Resize if larger
      useWebWorker: true,
    };

    const compressedFile = await imageCompression(file, options);

    const formData = new FormData();
    formData.append("file", compressedFile);
    formData.append("upload_preset", "sivanjaneya-nursery");
    formData.append("folder", folder);

    const response = await fetch(
      "https://api.cloudinary.com/v1_1/duxh3b86g/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Image upload failed");
    }

    const data = await response.json();

    return data.secure_url;
  },

  // --- SETTINGS ---
  async getSettings() {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'settings', 'nursery_settings');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          return docSnap.data();
        } else {
          await setDoc(docRef, DEFAULT_SETTINGS);
          return DEFAULT_SETTINGS;
        }
      } catch (err) {
        console.error('Firestore getSettings error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_settings') || JSON.stringify(DEFAULT_SETTINGS));
  },

  async saveSettings(settingsData) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'settings', 'nursery_settings');
        await setDoc(docRef, settingsData, { merge: true });
        return settingsData;
      } catch (err) {
        console.error('Firestore saveSettings error:', err);
      }
    }
    localStorage.setItem('nursery_settings', JSON.stringify(settingsData));
    return settingsData;
  },

  async getAIStats() {
    const defaultStats = {
      conversationsCount: 0,
      messagesCount: 0,
      questionClicks: {},
      mostAskedQuestions: {}
    };
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'settings', 'ai_stats');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          return { ...defaultStats, ...docSnap.data() };
        } else {
          await setDoc(docRef, defaultStats);
          return defaultStats;
        }
      } catch (err) {
        console.error('Firestore getAIStats error:', err);
      }
    }
    return { ...defaultStats, ...JSON.parse(localStorage.getItem('nursery_ai_stats') || '{}') };
  },

  async incrementAIStat(statType, detail = null) {
    let stats = await this.getAIStats();
    if (statType === 'conversations') {
      stats.conversationsCount = (stats.conversationsCount || 0) + 1;
    } else if (statType === 'messages') {
      stats.messagesCount = (stats.messagesCount || 0) + 1;
    } else if (statType === 'questionClick' && detail) {
      if (!stats.questionClicks) stats.questionClicks = {};
      stats.questionClicks[detail] = (stats.questionClicks[detail] || 0) + 1;
    } else if (statType === 'mostAskedQuestion' && detail) {
      if (!stats.mostAskedQuestions) stats.mostAskedQuestions = {};
      stats.mostAskedQuestions[detail] = (stats.mostAskedQuestions[detail] || 0) + 1;
    }

    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'settings', 'ai_stats');
        await setDoc(docRef, stats, { merge: true });
        return stats;
      } catch (err) {
        console.error('Firestore incrementAIStat error:', err);
      }
    }
    localStorage.setItem('nursery_ai_stats', JSON.stringify(stats));
    return stats;
  },

  // --- PLANTS ---
  async getPlants() {
    let list = [];
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'plants'));
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        if (list.length === 0) {
          const local = JSON.parse(localStorage.getItem('nursery_plants') || '[]');
          for (const p of local) {
            await setDoc(doc(firestoreDb, 'plants', p.id), p);
            list.push(p);
          }
        }
      } catch (err) {
        console.error('Firestore getPlants error:', err);
      }
    } else {
      list = JSON.parse(localStorage.getItem('nursery_plants') || '[]');
    }

    // Force starting cost to be 1000 or above for all plants
    let changed = false;
    const updatedList = list.map(plant => {
      const pPrice = Number(plant.price);
      if (pPrice < 1000) {
        changed = true;
        return {
          ...plant,
          price: 1000
        };
      }
      return plant;
    });

    if (changed && !isFirebaseInitialized) {
      localStorage.setItem('nursery_plants', JSON.stringify(updatedList));
    }
    return updatedList;
  },

  async addPlant(plantData) {
    const id = plantData.id || `p_${Date.now()}`;
    const pPrice = Number(plantData.price);
    const finalPrice = pPrice < 1000 ? 1000 : pPrice;
    const newPlant = { ...plantData, id, price: finalPrice };

    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'plants', id), newPlant);
        return newPlant;
      } catch (err) {
        console.error('Firestore addPlant error:', err);
      }
    }
    const plants = JSON.parse(localStorage.getItem('nursery_plants') || '[]');
    plants.push(newPlant);
    localStorage.setItem('nursery_plants', JSON.stringify(plants));
    return newPlant;
  },

  async updatePlant(plantId, updatedData) {
    const dataToUpdate = { ...updatedData };
    if (updatedData.price !== undefined) {
      const pPrice = Number(updatedData.price);
      dataToUpdate.price = pPrice < 1000 ? 1000 : pPrice;
    }

    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'plants', plantId);
        await updateDoc(docRef, dataToUpdate);
        const docSnap = await getDoc(docRef);
        return { id: plantId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updatePlant error:', err);
      }
    }
    const plants = JSON.parse(localStorage.getItem('nursery_plants') || '[]');
    const index = plants.findIndex((p) => p.id === plantId);
    if (index !== -1) {
      plants[index] = { ...plants[index], ...dataToUpdate };
      localStorage.setItem('nursery_plants', JSON.stringify(plants));
      return plants[index];
    }
    throw new Error('Plant not found');
  },

  async deletePlant(plantId) {
    if (isFirebaseInitialized) {
      try {
        await deleteDoc(doc(firestoreDb, 'plants', plantId));
        return true;
      } catch (err) {
        console.error('Firestore deletePlant error:', err);
      }
    }
    let plants = JSON.parse(localStorage.getItem('nursery_plants') || '[]');
    plants = plants.filter((p) => p.id !== plantId);
    localStorage.setItem('nursery_plants', JSON.stringify(plants));
    return true;
  },

  async bulkImportPlants(plantsArray) {
    for (const p of plantsArray) {
      await this.addPlant(p);
    }
    return true;
  },

  // --- BLOGS ---
  async getBlogs() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'blogs'));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        if (list.length === 0) {
          const local = JSON.parse(localStorage.getItem('nursery_blogs') || '[]');
          for (const b of local) {
            await setDoc(doc(firestoreDb, 'blogs', b.id), b);
            list.push(b);
          }
        }
        return list;
      } catch (err) {
        console.error('Firestore getBlogs error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_blogs') || '[]');
  },

  async addBlog(blogData) {
    const id = `b_${Date.now()}`;
    const newBlog = {
      ...blogData,
      id,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'blogs', id), newBlog);
        return newBlog;
      } catch (err) {
        console.error('Firestore addBlog error:', err);
      }
    }
    const blogs = JSON.parse(localStorage.getItem('nursery_blogs') || '[]');
    blogs.unshift(newBlog);
    localStorage.setItem('nursery_blogs', JSON.stringify(blogs));
    return newBlog;
  },

  async updateBlog(blogId, updatedData) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'blogs', blogId);
        await updateDoc(docRef, updatedData);
        const docSnap = await getDoc(docRef);
        return { id: blogId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updateBlog error:', err);
      }
    }
    const blogs = JSON.parse(localStorage.getItem('nursery_blogs') || '[]');
    const idx = blogs.findIndex((b) => b.id === blogId);
    if (idx !== -1) {
      blogs[idx] = { ...blogs[idx], ...updatedData };
      localStorage.setItem('nursery_blogs', JSON.stringify(blogs));
      return blogs[idx];
    }
    throw new Error('Blog not found');
  },

  async deleteBlog(blogId) {
    if (isFirebaseInitialized) {
      try {
        await deleteDoc(doc(firestoreDb, 'blogs', blogId));
        return true;
      } catch (err) {
        console.error('Firestore deleteBlog error:', err);
      }
    }
    let blogs = JSON.parse(localStorage.getItem('nursery_blogs') || '[]');
    blogs = blogs.filter((b) => b.id !== blogId);
    localStorage.setItem('nursery_blogs', JSON.stringify(blogs));
    return true;
  },

  // --- REVIEWS ---
  async getReviews() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'reviews'));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        if (list.length === 0) {
          const local = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
          for (const r of local) {
            await setDoc(doc(firestoreDb, 'reviews', r.id), r);
            list.push(r);
          }
        }
        return list;
      } catch (err) {
        console.error('Firestore getReviews error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
  },

  async addReview(reviewData) {
    const id = `r_${Date.now()}`;
    const newReview = {
      ...reviewData,
      id,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      status: reviewData.status || 'pending',
      featured: reviewData.featured || false
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'reviews', id), newReview);
        return newReview;
      } catch (err) {
        console.error('Firestore addReview error:', err);
      }
    }
    const reviews = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
    reviews.unshift(newReview);
    localStorage.setItem('nursery_reviews', JSON.stringify(reviews));
    return newReview;
  },

  async updateReview(reviewId, updatedData) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'reviews', reviewId);
        await updateDoc(docRef, updatedData);
        const docSnap = await getDoc(docRef);
        return { id: reviewId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updateReview error:', err);
      }
    }
    const reviews = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx !== -1) {
      reviews[idx] = { ...reviews[idx], ...updatedData };
      localStorage.setItem('nursery_reviews', JSON.stringify(reviews));
      return reviews[idx];
    }
    throw new Error('Review not found');
  },

  async updateReviewStatus(reviewId, status) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'reviews', reviewId);
        await updateDoc(docRef, { status });
        const docSnap = await getDoc(docRef);
        return { id: reviewId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updateReviewStatus error:', err);
      }
    }
    const reviews = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx !== -1) {
      reviews[idx].status = status;
      localStorage.setItem('nursery_reviews', JSON.stringify(reviews));
      return reviews[idx];
    }
    throw new Error('Review not found');
  },

  async featureReview(reviewId, featured) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'reviews', reviewId);
        await updateDoc(docRef, { featured });
        const docSnap = await getDoc(docRef);
        return { id: reviewId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore featureReview error:', err);
      }
    }
    const reviews = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
    const idx = reviews.findIndex((r) => r.id === reviewId);
    if (idx !== -1) {
      reviews[idx].featured = featured;
      localStorage.setItem('nursery_reviews', JSON.stringify(reviews));
      return reviews[idx];
    }
    throw new Error('Review not found');
  },

  async deleteReview(reviewId) {
    if (isFirebaseInitialized) {
      try {
        await deleteDoc(doc(firestoreDb, 'reviews', reviewId));
        return true;
      } catch (err) {
        console.error('Firestore deleteReview error:', err);
      }
    }
    let reviews = JSON.parse(localStorage.getItem('nursery_reviews') || '[]');
    reviews = reviews.filter((r) => r.id !== reviewId);
    localStorage.setItem('nursery_reviews', JSON.stringify(reviews));
    return true;
  },

  // --- ORDERS ---
  async getOrders() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'orders'));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        if (list.length === 0) {
          const local = JSON.parse(localStorage.getItem('nursery_orders') || '[]');
          for (const o of local) {
            await setDoc(doc(firestoreDb, 'orders', o.id), o);
            list.push(o);
          }
        }
        return list;
      } catch (err) {
        console.error('Firestore getOrders error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_orders') || '[]');
  },

  async addOrder(orderData) {
    const id = `ord_${Date.now()}`;
    const newOrder = {
      ...orderData,
      id,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      status: 'New',
      notes: ''
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'orders', id), newOrder);
        return newOrder;
      } catch (err) {
        console.error('Firestore addOrder error:', err);
      }
    }
    const orders = JSON.parse(localStorage.getItem('nursery_orders') || '[]');
    orders.unshift(newOrder);
    localStorage.setItem('nursery_orders', JSON.stringify(orders));
    return newOrder;
  },

  async updateOrderStatus(orderId, status) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'orders', orderId);
        await updateDoc(docRef, { status });
        const docSnap = await getDoc(docRef);
        return { id: orderId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updateOrderStatus error:', err);
      }
    }
    const orders = JSON.parse(localStorage.getItem('nursery_orders') || '[]');
    const index = orders.findIndex((o) => o.id === orderId);
    if (index !== -1) {
      orders[index].status = status;
      localStorage.setItem('nursery_orders', JSON.stringify(orders));
      return orders[index];
    }
    throw new Error('Order not found');
  },

  async addOrderNote(orderId, notes) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'orders', orderId);
        await updateDoc(docRef, { notes });
        const docSnap = await getDoc(docRef);
        return { id: orderId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore addOrderNote error:', err);
      }
    }
    const orders = JSON.parse(localStorage.getItem('nursery_orders') || '[]');
    const index = orders.findIndex((o) => o.id === orderId);
    if (index !== -1) {
      orders[index].notes = notes;
      localStorage.setItem('nursery_orders', JSON.stringify(orders));
      return orders[index];
    }
    throw new Error('Order not found');
  },

  // --- USERS ---
  async getUsers() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'users'));
        const list = [];
        snap.forEach((doc) => list.push({ uid: doc.id, ...doc.data() }));
        return list;
      } catch (err) {
        console.error('Firestore getUsers error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_users') || '[]');
  },

  async updateUser(uid, userData) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'users', uid);
        await setDoc(docRef, userData, { merge: true });
        const docSnap = await getDoc(docRef);
        return { uid, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore updateUser error:', err);
      }
    }
    const users = JSON.parse(localStorage.getItem('nursery_users') || '[]');
    const index = users.findIndex((u) => u.uid === uid);
    const updated = { uid, ...userData };
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
    } else {
      users.push(updated);
    }
    localStorage.setItem('nursery_users', JSON.stringify(users));
    return updated;
  },

  async disableUser(uid, disabled) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'users', uid);
        await updateDoc(docRef, { disabled });
        const docSnap = await getDoc(docRef);
        return { uid, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore disableUser error:', err);
      }
    }
    const users = JSON.parse(localStorage.getItem('nursery_users') || '[]');
    const index = users.findIndex((u) => u.uid === uid);
    if (index !== -1) {
      users[index].disabled = disabled;
      localStorage.setItem('nursery_users', JSON.stringify(users));
      return users[index];
    }
    throw new Error('User not found');
  },

  // --- NOTIFICATIONS ---
  async getNotifications() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'notifications'));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        return list;
      } catch (err) {
        console.error('Firestore getNotifications error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_notifications') || '[]');
  },

  async addNotification(notificationData) {
    const id = `n_${Date.now()}`;
    const newNotif = {
      ...notificationData,
      id,
      read: false,
      createdAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'notifications', id), newNotif);
        return newNotif;
      } catch (err) {
        console.error('Firestore addNotification error:', err);
      }
    }
    const notifications = JSON.parse(localStorage.getItem('nursery_notifications') || '[]');
    notifications.unshift(newNotif);
    localStorage.setItem('nursery_notifications', JSON.stringify(notifications));
    return newNotif;
  },

  async markNotificationRead(notificationId) {
    if (isFirebaseInitialized) {
      try {
        const docRef = doc(firestoreDb, 'notifications', notificationId);
        await updateDoc(docRef, { read: true });
        const docSnap = await getDoc(docRef);
        return { id: notificationId, ...docSnap.data() };
      } catch (err) {
        console.error('Firestore markNotificationRead error:', err);
      }
    }
    const notifications = JSON.parse(localStorage.getItem('nursery_notifications') || '[]');
    const index = notifications.findIndex((n) => n.id === notificationId);
    if (index !== -1) {
      notifications[index].read = true;
      localStorage.setItem('nursery_notifications', JSON.stringify(notifications));
      return notifications[index];
    }
    throw new Error('Notification not found');
  },

  // --- AI SCANS ---
  async getScans(userUid) {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(query(collection(firestoreDb, 'scans'), where('userUid', '==', userUid)));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } catch (err) {
        console.error('Firestore getScans error:', err);
      }
    }
    const scans = JSON.parse(localStorage.getItem('nursery_scans') || '[]');
    return scans.filter(s => s.userUid === userUid).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async addScan(scanData) {
    const id = `scan_${Date.now()}`;
    const newScan = {
      ...scanData,
      id,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      createdAt: new Date().toISOString()
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'scans', id), newScan);
        return newScan;
      } catch (err) {
        console.error('Firestore addScan error:', err);
      }
    }
    const scans = JSON.parse(localStorage.getItem('nursery_scans') || '[]');
    scans.unshift(newScan);
    localStorage.setItem('nursery_scans', JSON.stringify(scans));
    return newScan;
  },

  // --- GALLERY ---
  async getGallery() {
    if (isFirebaseInitialized) {
      try {
        const snap = await getDocs(collection(firestoreDb, 'gallery'));
        const list = [];
        snap.forEach((doc) => list.push({ id: doc.id, ...doc.data() }));
        if (list.length === 0) {
          const local = JSON.parse(localStorage.getItem('nursery_gallery') || '[]');
          for (const g of local) {
            await setDoc(doc(firestoreDb, 'gallery', g.id), g);
            list.push(g);
          }
        }
        return list;
      } catch (err) {
        console.error('Firestore getGallery error:', err);
      }
    }
    return JSON.parse(localStorage.getItem('nursery_gallery') || '[]');
  },

  async addGalleryItem(itemData) {
    const id = `g_${Date.now()}`;
    const newItem = {
      ...itemData,
      id,
      createdAt: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    if (isFirebaseInitialized) {
      try {
        await setDoc(doc(firestoreDb, 'gallery', id), newItem);
        return newItem;
      } catch (err) {
        console.error('Firestore addGalleryItem error:', err);
      }
    }
    const gallery = JSON.parse(localStorage.getItem('nursery_gallery') || '[]');
    gallery.unshift(newItem);
    localStorage.setItem('nursery_gallery', JSON.stringify(gallery));
    return newItem;
  },

  async deleteGalleryItem(itemId) {
    if (isFirebaseInitialized) {
      try {
        await deleteDoc(doc(firestoreDb, 'gallery', itemId));
        return true;
      } catch (err) {
        console.error('Firestore deleteGalleryItem error:', err);
      }
    }
    let gallery = JSON.parse(localStorage.getItem('nursery_gallery') || '[]');
    gallery = gallery.filter((g) => g.id !== itemId);
    localStorage.setItem('nursery_gallery', JSON.stringify(gallery));
    return true;
  }
};
