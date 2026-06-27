import React, { createContext, useContext, useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { 
  auth as firebaseAuth, 
  googleProvider, 
  isFirebaseInitialized 
} from '../services/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup, 
  sendPasswordResetEmail, 
  sendEmailVerification, 
  onAuthStateChanged 
} from 'firebase/auth';
import { serverTimestamp } from 'firebase/firestore';
import { emailService } from '../services/emailService';

export const BASE_CATEGORIES = [
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Fruit Plants',
  'Cactus',
  'Hanging Plants'
];

const NurseryContext = createContext();

export const useNursery = () => useContext(NurseryContext);

export const NurseryProvider = ({ children }) => {
  const [dynamicCategories, setDynamicCategories] = useState(BASE_CATEGORIES);
  // Theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('nursery_dark_mode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Data states
  const [plants, setPlants] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Business settings state (Loaded dynamically from Firestore)
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('nursery_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      let changed = false;
      if (parsed.whatsappUrl && parsed.whatsappUrl.includes('wa.me/')) {
        parsed.whatsappUrl = parsed.whatsappUrl.replace('wa.me/', 'api.whatsapp.com/send?phone=');
        changed = true;
      }
      if (!parsed.facebookUrl || parsed.facebookUrl === 'https://facebook.com/sivanjaneyanursery') {
        parsed.facebookUrl = 'https://www.facebook.com/sivanjaneyanurserykadiyapulanka';
        changed = true;
      }
      if (!parsed.instagramUrl || 
          parsed.instagramUrl === 'https://instagram.com/sivanjaneyanursery' || 
          parsed.instagramUrl === 'https://www.instagram.com/sivanjaneyanursery' || 
          parsed.instagramUrl === 'https://instagram.com/sivanjaneyanursery/' || 
          parsed.instagramUrl === 'https://www.instagram.com/sivanjaneyanursery/') {
        parsed.instagramUrl = 'https://www.instagram.com/sivanjaneya_nursery_and_pots/';
        changed = true;
      }
      if (changed) {
        localStorage.setItem('nursery_settings', JSON.stringify(parsed));
      }
      return parsed;
    }
    return {
      businessName: 'Sivanjaneya Nursery',
      tagline: 'Premium Plants & Landscaping Services',
      about: 'Sivanjaneya Nursery is one of the leading nurseries in India...',
      phone: '+91 8125326472',
      whatsapp: '918125326472',
      email: 'info@sivanjaneyanursery.com',
      businessHours: 'Mon - Sat: 8:00 AM - 7:00 PM',
      address: 'Near Anjaneya Temple, NH 16, Kadiyapulanka, Kadiyam, AP - 533126',
      googleMapsEmbed: '',
      whatsappUrl: 'https://api.whatsapp.com/send?phone=918125326472',
      logoUrl: '/nursery_logo.png'
    };
  });

  // Cart & Favorites state
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('nursery_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('nursery_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Current logged in user profile
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Sync dark mode class with HTML
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('nursery_dark_mode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Load all initial database records
  const loadData = async () => {
    setLoading(true);
    try {
      const config = await dbService.getSettings();
      setSettings(config);
      localStorage.setItem('nursery_settings', JSON.stringify(config));

      let plantsList = await dbService.getPlants();
      const ignoredCats = ['Medicinal Plants', 'Bonsai Plants', 'Succulents', 'Landscaping Plants'];
      plantsList = plantsList.filter(p => !ignoredCats.includes(p.category));

      const blogsList = await dbService.getBlogs();
      const reviewsList = await dbService.getReviews();
      const ordersList = await dbService.getOrders();
      const galleryList = await dbService.getGallery();
      const notifsList = await dbService.getNotifications();

      setPlants(plantsList);
      setBlogs(blogsList);
      setReviews(reviewsList);
      setOrders(ordersList);
      setGallery(galleryList);
      setNotifications(notifsList);

      if (currentUser) {
        const scansList = await dbService.getScans(currentUser.uid);
        setScans(scansList);
      } else {
        setScans([]);
      }

      // Fetch users list if current user is admin
      if (currentUser?.role === 'admin') {
        const directory = await dbService.getUsers();
        setUsersList(directory);
      }

      // Check for low stock alerts dynamically and trigger automated notifications
      plantsList.forEach(plant => {
        const limit = plant.lowStockLimit || 10;
        if (plant.stockCount <= limit && !notifsList.some(n => n.type === 'low_stock' && n.message.includes(plant.name))) {
          const newNotif = {
            title: 'Critical Low Stock',
            message: `${plant.name} is running low on stock (${plant.stockCount} remaining).`,
            type: 'low_stock'
          };
          dbService.addNotification(newNotif).then(added => {
            setNotifications(prev => [added, ...prev]);
          });
        }
      });

    } catch (error) {
      console.error('Failed to load database content:', error);
    } finally {
      setLoading(false);
    }
  };

  // Listen for Firebase Auth state changes
  useEffect(() => {
    if (isFirebaseInitialized) {
      setAuthLoading(true);
      const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
        if (user) {
          const isAdminEmail = user.email && (user.email.toLowerCase() === 'sivanjaneyanurseryofficial@gmail.com' || user.email.toLowerCase() === 'admin@sivanjaneya_nursery.com');
          if (!isAdminEmail) {
            // Force sign out non-admins
            await signOut(firebaseAuth);
            setCurrentUser(null);
            setAuthLoading(false);
            return;
          }
          try {
            // Get user document from firestore
            const users = await dbService.getUsers();
            let profile = users.find(u => u.uid === user.uid);
            
            if (!profile) {
              profile = {
                uid: user.uid,
                name: user.displayName || user.email.split('@')[0],
                email: user.email,
                photoURL: user.photoURL || null,
                role: 'admin',
                phone: user.phoneNumber || '',
                address: '',
                lastLogin: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
                createdAt: isFirebaseInitialized ? serverTimestamp() : new Date().toISOString()
              };
              await dbService.updateUser(user.uid, profile);
            } else {
              profile = {
                ...profile,
                lastLogin: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
                role: 'admin'
              };
              await dbService.updateUser(user.uid, profile);
            }
            setCurrentUser(profile);
          } catch (err) {
            console.error("Auth state profile fetch error:", err);
            setCurrentUser({
              uid: user.uid,
              name: user.displayName || user.email.split('@')[0],
              email: user.email,
              role: 'admin'
            });
          }
        } else {
          setCurrentUser(null);
        }
        setAuthLoading(false);
      });
      return unsubscribe;
    } else {
      // Fallback local mock user session if Firebase is not active
      const savedMock = localStorage.getItem('nursery_user');
      if (savedMock) {
        const parsed = JSON.parse(savedMock);
        if (parsed?.role === 'admin') {
          setCurrentUser(parsed);
        } else {
          localStorage.removeItem('nursery_user');
          setCurrentUser(null);
        }
      }
      setAuthLoading(false);
    }
  }, []);

  // Reload database data whenever auth user loads or changes
  useEffect(() => {
    const saved = localStorage.getItem('nursery_plants');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.some(p => p.price === 1349 || p.price === 1499 || p.price === 1249)) {
          localStorage.removeItem('nursery_plants');
        }
      } catch (e) {
        console.error("Local storage seed check error:", e);
      }
    }
    loadData();
  }, [currentUser?.uid]);

  useEffect(() => {
    if (plants.length > 0) {
      const uniqueCats = new Set(BASE_CATEGORIES);
      const ignoredCategories = ['Medicinal Plants', 'Bonsai Plants', 'Succulents', 'Landscaping Plants'];
      plants.forEach(plant => {
        if (plant.category && !ignoredCategories.includes(plant.category)) {
          uniqueCats.add(plant.category);
        }
      });
      setDynamicCategories(Array.from(uniqueCats));
    } else {
      setDynamicCategories(BASE_CATEGORIES);
    }
  }, [plants]);

  // Sync states to local storage
  useEffect(() => {
    localStorage.setItem('nursery_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('nursery_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (currentUser && !isFirebaseInitialized) {
      localStorage.setItem('nursery_user', JSON.stringify(currentUser));
    } else if (!currentUser) {
      localStorage.removeItem('nursery_user');
    }
  }, [currentUser]);

  // --- THEME ---
  const toggleTheme = () => setDarkMode(!darkMode);

  // --- AUTH ACTIONS ---
  const loginUser = async (email, password) => {
    const isSandboxAdmin = email && (email.toLowerCase() === 'sivanjaneyanurseryofficial@gmail.com' || email.toLowerCase() === 'admin@sivanjaneya_nursery.com');
    if (!isSandboxAdmin) {
      throw new Error("Unauthorized access: Admin role required.");
    }

    if (isFirebaseInitialized) {
      const result = await signInWithEmailAndPassword(firebaseAuth, email, password);
      return result.user;
    } else {
      // Local Mock Authenticator for development
      if (password !== 'Polaraju@admin') {
        throw new Error("Invalid admin credentials.");
      }
      const mockProfile = {
        uid: 'admin_sandbox',
        name: 'MD Executive',
        email: email,
        role: 'admin',
        phone: '+91 8125326472',
        address: 'Near Anjaneya Temple, Kadiyam, AP'
      };
      setCurrentUser(mockProfile);
      return mockProfile;
    }
  };

  const logoutUser = async () => {
    if (isFirebaseInitialized) {
      await signOut(firebaseAuth);
    }
    setCurrentUser(null);
  };

  // --- SETTINGS ACTIONS ---
  const updateSettings = async (updatedData) => {
    const dataToSave = {
      ...updatedData,
      whatsappUrl: `https://api.whatsapp.com/send?phone=${updatedData.whatsapp}`
    };
    const config = await dbService.saveSettings(dataToSave);
    setSettings(config);
    return config;
  };

  // --- CART ACTIONS ---
  const addToCart = (plant, quantity = 1) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.plant.id === plant.id);
      if (existing) {
        return prevCart.map((item) =>
          item.plant.id === plant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { plant, quantity }];
    });
  };

  const removeFromCart = (plantId) => {
    setCart((prevCart) => prevCart.filter((item) => item.plant.id !== plantId));
  };

  const updateCartQuantity = (plantId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(plantId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.plant.id === plantId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  // --- FAVORITES ACTIONS ---
  const toggleFavorite = async (plantId) => {
    let updatedFavs = [];
    setFavorites((prevFavs) => {
      if (prevFavs.includes(plantId)) {
        updatedFavs = prevFavs.filter((id) => id !== plantId);
      } else {
        updatedFavs = [...prevFavs, plantId];
      }
      return updatedFavs;
    });

    if (currentUser) {
      const updatedUser = { ...currentUser, savedPlants: updatedFavs };
      await dbService.updateUser(currentUser.uid, updatedUser);
      setCurrentUser(updatedUser);
    }
  };

  // --- PLANT CRUD ACTIONS ---
  const addPlant = async (plantData) => {
    const added = await dbService.addPlant(plantData);
    setPlants((prev) => [...prev, added]);
    
    // Add admin alert notification
    const newNotif = {
      title: 'Catalog Update',
      message: `Plant ${added.name} added to inventory catalog.`,
      type: 'admin'
    };
    const notif = await dbService.addNotification(newNotif);
    setNotifications(prev => [notif, ...prev]);

    // Broadcast new plant collection email to all registered users (async)
    dbService.getUsers().then(users => {
      users.forEach(user => {
        if (user.email) {
          emailService.sendNewCollectionEmail(user.email, user.name || user.email.split('@')[0], added.name, added.description || '', added.price);
        }
      });
    }).catch(err => console.error("Failed to broadcast new collection email:", err));

    return added;
  };

  const updatePlant = async (plantId, updatedData) => {
    const updated = await dbService.updatePlant(plantId, updatedData);
    setPlants((prev) => prev.map((p) => (p.id === plantId ? updated : p)));
    return updated;
  };

  const deletePlant = async (plantId) => {
    await dbService.deletePlant(plantId);
    setPlants((prev) => prev.filter((p) => p.id !== plantId));
  };

  // --- BLOG OPERATIONS ---
  const addBlog = async (blogData) => {
    const added = await dbService.addBlog(blogData);
    setBlogs((prev) => [added, ...prev]);
    return added;
  };

  const updateBlog = async (blogId, updatedData) => {
    const updated = await dbService.updateBlog(blogId, updatedData);
    setBlogs((prev) => prev.map((b) => (b.id === blogId ? updated : b)));
    return updated;
  };

  const deleteBlog = async (blogId) => {
    await dbService.deleteBlog(blogId);
    setBlogs((prev) => prev.filter((b) => b.id !== blogId));
  };

  // --- REVIEW OPERATIONS ---
  const addReview = async (reviewData) => {
    const added = await dbService.addReview(reviewData);
    setReviews((prev) => [added, ...prev]);
    
    const newNotif = {
      title: 'New Review Moderation',
      message: `New review submitted by ${added.name} for approval.`,
      type: 'review'
    };
    const notif = await dbService.addNotification(newNotif);
    setNotifications(prev => [notif, ...prev]);
    return added;
  };

  const approveReview = async (reviewId) => {
    const updated = await dbService.updateReviewStatus(reviewId, 'approved');
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
  };

  const rejectReview = async (reviewId) => {
    const updated = await dbService.updateReviewStatus(reviewId, 'rejected');
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
  };

  const hideReview = async (reviewId) => {
    const updated = await dbService.updateReviewStatus(reviewId, 'hidden');
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
  };

  const updateReview = async (reviewId, updatedData) => {
    const updated = await dbService.updateReview(reviewId, updatedData);
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
    return updated;
  };

  const toggleFeatureReview = async (reviewId, featured) => {
    const updated = await dbService.featureReview(reviewId, featured);
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
  };

  const deleteReview = async (reviewId) => {
    await dbService.deleteReview(reviewId);
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  // --- ORDER & CHECKOUT ACTIONS ---
  const placeWhatsAppOrder = async (name, email, phone, address, note = '') => {
    if (cart.length === 0) return null;

    const orderItems = cart.map((item) => ({
      plantId: item.plant.id,
      name: item.plant.name,
      price: item.plant.price,
      quantity: item.quantity,
    }));

    const totalAmount = cart.reduce(
      (sum, item) => sum + item.plant.price * item.quantity,
      0
    );

    const orderData = {
      customerName: name,
      customerPhone: phone,
      deliveryAddress: address,
      items: orderItems,
      totalAmount,
      note,
      userUid: currentUser ? currentUser.uid : 'guest',
    };

    const savedOrder = await dbService.addOrder(orderData);
    setOrders((prev) => [savedOrder, ...prev]);

    // Update customer stats if logged in
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        totalOrders: (currentUser.totalOrders || 0) + 1,
        totalSpend: (currentUser.totalSpend || 0) + totalAmount
      };
      await dbService.updateUser(currentUser.uid, updatedUser);
      setCurrentUser(updatedUser);
    }

    // Trigger Admin Notification
    const newNotif = {
      title: 'New WhatsApp Order Inquiry',
      message: `Order reference ${savedOrder.id} placed by ${name}.`,
      type: 'new_order'
    };
    const notif = await dbService.addNotification(newNotif);
    setNotifications(prev => [notif, ...prev]);

    // Build the WhatsApp message text
    let message = `Hello Sivanjaneya Nursery,\n\nI would like to order:\n\n`;
    cart.forEach((item, index) => {
      const subtotal = item.plant.price * item.quantity;
      message += `${index + 1}. Plant Name: *${item.plant.name}*\n`;
      message += `   Quantity: ${item.quantity}\n`;
      message += `   Price: ₹${item.plant.price} (Subtotal: ₹${subtotal})\n\n`;
    });
    
    message += `*Total Order Value: ₹${totalAmount}*\n\n`;
    message += `*Customer Details:*\n`;
    message += `- Name: ${name}\n`;
    message += `- Phone: ${phone}\n`;
    message += `- Delivery Address: ${address}\n`;
    if (note.trim() !== '') {
      message += `- Special Instructions: ${note}\n`;
    }
    message += `\nOrder Reference: ${savedOrder.id}\n`;
    message += `Please confirm availability and share payment details.`;

    const whatsNumberSetting = settings.whatsapp || '918125326472';
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsNumberSetting}&text=${encodeURIComponent(message)}`;
    
    // Trigger Inquiry Email Confirmation
    if (email && email.trim() !== '') {
      emailService.sendInquiryConfirmationEmail(email, name, savedOrder.id, totalAmount, orderItems);
    }
    
    clearCart();

    return { whatsappUrl, orderId: savedOrder.id };
  };

  const updateOrderStatus = async (orderId, status) => {
    const updated = await dbService.updateOrderStatus(orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    return updated;
  };

  const addOrderNote = async (orderId, note) => {
    const updated = await dbService.addOrderNote(orderId, note);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    return updated;
  };

  // --- AI SCANS ACTIONS ---
  const addAIAnalysisScan = async (scanDetails) => {
    if (!currentUser) return null;
    const addedScan = await dbService.addScan({
      ...scanDetails,
      userUid: currentUser.uid
    });
    setScans(prev => [addedScan, ...prev]);

    // Update scan count in user profile
    const updatedUser = {
      ...currentUser,
      aiAnalysisCount: (currentUser.aiAnalysisCount || 0) + 1
    };
    await dbService.updateUser(currentUser.uid, updatedUser);
    setCurrentUser(updatedUser);

    return addedScan;
  };

  // --- USERS MANAGEMENT ---
  const disableUserAccount = async (uid, disabled) => {
    const updated = await dbService.disableUser(uid, disabled);
    setUsersList(prev => prev.map(u => u.uid === uid ? updated : u));
    return updated;
  };

  // --- NOTIFICATIONS ACTIONS ---
  const markNotificationAsRead = async (notifId) => {
    const updated = await dbService.markNotificationRead(notifId);
    setNotifications(prev => prev.map(n => n.id === notifId ? updated : n));
  };

  // --- GALLERY ACTIONS ---
  const addGalleryMedia = async (mediaData) => {
    const added = await dbService.addGalleryItem(mediaData);
    setGallery(prev => [added, ...prev]);
    return added;
  };

  const deleteGalleryMedia = async (mediaId) => {
    await dbService.deleteGalleryItem(mediaId);
    setGallery(prev => prev.filter(g => g.id !== mediaId));
  };

  return (
    <NurseryContext.Provider
      value={{
        darkMode,
        toggleTheme,
        settings,
        whatsappNumber: settings?.whatsapp || '918125326472',
        updateSettings,
        plants,
        blogs,
        reviews,
        orders,
        gallery,
        notifications,
        usersList,
        scans,
        loading,
        authLoading,
        cart,
        favorites,
        currentUser,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleFavorite,
        // Auth actions
        loginUser,
        logoutUser,
        // Plant actions (Admin operations)
        addPlant,
        updatePlant,
        deletePlant,
        // Blog operations
        addBlog,
        updateBlog,
        deleteBlog,
        BASE_CATEGORIES,
        dynamicCategories,
        addReview,
        approveReview,
        rejectReview,
        hideReview,
        updateReview,
        toggleFeatureReview,
        deleteReview,
        // Order operations
        placeWhatsAppOrder,
        updateOrderStatus,
        addOrderNote,
        // Users operations
        disableUserAccount,
        // AI scans
        addAIAnalysisScan,
        // Notifications
        markNotificationAsRead,
        // Gallery
        addGalleryMedia,
        deleteGalleryMedia,
        refreshData: loadData
      }}
    >
      {children}
    </NurseryContext.Provider>
  );
};
