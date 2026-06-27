import React, { useState, useEffect } from 'react';
import { useNursery } from '../context/NurseryContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Trash2, 
  ArrowLeft, 
  Send, 
  User, 
  MapPin, 
  Phone, 
  FileText,
  CheckCircle2,
  Leaf,
  Mail,
  Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PlantCard from '../components/PlantCard';

const Cart = () => {
  const { 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    placeWhatsAppOrder,
    currentUser,
    settings,
    favorites,
    plants
  } = useNursery();

  const navigate = useNavigate();

  const [checkoutForm, setCheckoutForm] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    note: ''
  });

  const [activeTab, setActiveTab] = useState('cart');

  const wishlistPlants = plants.filter(plant => favorites.includes(plant.id));

  useEffect(() => {
    if (currentUser) {
      setCheckoutForm(prev => ({
        ...prev,
        name: currentUser.name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || ''
      }));
    }
  }, [currentUser]);

  const [orderCompleted, setOrderCompleted] = useState(false);
  const [generatedOrderId, setGeneratedOrderId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Autofill from current session if logged in
  useEffect(() => {
    if (currentUser) {
      setCheckoutForm(prev => ({
        ...prev,
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        address: currentUser.address || ''
      }));
    }
  }, [currentUser]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCheckoutForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Your shopping cart is empty.');
      return;
    }

    try {
      const response = await placeWhatsAppOrder(
        checkoutForm.name,
        checkoutForm.email,
        checkoutForm.phone,
        checkoutForm.address,
        checkoutForm.note
      );

      if (response && response.whatsappUrl) {
        setGeneratedOrderId(response.orderId);
        setOrderCompleted(true);
        // Open WhatsApp checkout link in new window
        window.open(response.whatsappUrl, '_blank');
      } else {
        setErrorMsg('Failed to process checkout. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('A system error occurred. Please try again.');
    }
  };

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.plant.price * item.quantity, 0);
  const deliveryCharges = subtotal > 1500 ? 0 : subtotal === 0 ? 0 : 150;
  const grandTotal = subtotal + deliveryCharges;

  // Render Order Completed Screen
  if (orderCompleted) {
    return (
      <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 flex items-center justify-center py-16 px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 sm:p-10 rounded-3xl border border-gray-250 dark:border-green-950/20 max-w-md w-full text-center space-y-6 bg-white dark:bg-[#0b1f14]"
        >
          <div className="mx-auto w-16 h-16 bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-450 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          
          <div className="space-y-2">
            <h2 className="font-serif font-bold text-2xl text-gray-900 dark:text-white">Order Initialized!</h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
              Your order ticket *{generatedOrderId}* has been successfully recorded. We have redirected you to WhatsApp to coordinate final delivery and payment details.
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-[#020a05]/60 p-4 rounded-xl border border-gray-200 dark:border-green-950/20 text-xs text-gray-500 font-bold space-y-1">
            <p className="text-gray-650 dark:text-gray-400">If the WhatsApp tab didn't open automatically, please click below:</p>
            <a 
              href={`https://api.whatsapp.com/send?phone=${settings?.whatsapp || '918125326472'}&text=Hi Sivanjaneya Nursery, checking status of order reference ${generatedOrderId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-650 dark:text-primary-400 underline block"
            >
              Resume WhatsApp chat
            </a>
          </div>

          <button
            onClick={() => navigate('/catalog')}
            className="w-full py-3 bg-primary-600 hover:bg-primary-750 text-white font-bold rounded-xl text-sm transition-all cursor-pointer shadow-md"
          >
            Continue Shopping
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-[#020a05] min-h-screen text-gray-800 dark:text-gray-100 transition-theme py-8 sm:py-12 px-4 text-left">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-gray-150 dark:border-green-950/20 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
              Your Green Cart
            </span>
            <div className="flex gap-4 mt-2">
              <button 
                onClick={() => setActiveTab('cart')}
                className={`font-serif font-bold text-2xl sm:text-3xl flex items-center gap-2 transition-colors ${
                  activeTab === 'cart' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'
                }`}
              >
                <ShoppingBag className="w-6 h-6 text-primary-550" />
                Cart
              </button>
              <button 
                onClick={() => setActiveTab('wishlist')}
                className={`font-serif font-bold text-2xl sm:text-3xl flex items-center gap-2 transition-colors ${
                  activeTab === 'wishlist' ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'
                }`}
              >
                <Heart className="w-6 h-6 text-primary-550" />
                Wishlist
              </button>
            </div>
          </div>
          
          <Link 
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary-650 dark:text-primary-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {activeTab === 'wishlist' ? (
          wishlistPlants.length === 0 ? (
            <div className="glass-card p-12 rounded-3xl border border-gray-200 dark:border-gray-850 flex flex-col items-center justify-center text-center max-w-lg mx-auto bg-white/40 dark:bg-[#0b1f14]/30 mt-8">
              <Heart className="w-12 h-12 text-primary-450 mb-4 animate-float" />
              <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white mb-2">Wishlist is Empty</h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-6 font-semibold">
                You haven't saved any plants to your wishlist yet.
              </p>
              <Link
                to="/catalog"
                className="px-6 py-3 bg-primary-650 hover:bg-primary-750 text-white font-bold rounded-xl text-sm transition-all shadow-md"
              >
                Discover Plants
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
              {wishlistPlants.map(plant => (
                <PlantCard key={plant.id} plant={plant} />
              ))}
            </div>
          )
        ) : cart.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl border border-gray-200 dark:border-gray-850 flex flex-col items-center justify-center text-center max-w-lg mx-auto bg-white/40 dark:bg-[#0b1f14]/30 mt-8">
            <Leaf className="w-12 h-12 text-primary-450 mb-4 animate-float" />
            <h2 className="font-serif font-bold text-xl text-gray-900 dark:text-white mb-2">Cart is Empty</h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-6 font-semibold">
              You haven't added any plants to your cart yet. Visit our greenhouse catalog to choose your favorites.
            </p>
            <Link
              to="/catalog"
              className="px-6 py-3 bg-primary-650 hover:bg-primary-750 text-white font-bold rounded-xl text-sm transition-all shadow-md"
            >
              Shop Green Plants
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.plant.id}
                  className="glass-card p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14] flex gap-4 items-center"
                >
                  <div className="w-20 h-20 flex items-center justify-center bg-gray-50/50 dark:bg-[#07170e]/50 rounded-xl shrink-0 border border-gray-100 dark:border-gray-800 overflow-hidden p-0">
                    <img
                      src={item.plant.images?.[0] || 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=500'}
                      alt={item.plant.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h3 className="font-serif font-bold text-sm sm:text-base text-gray-905 dark:text-white truncate">
                      {item.plant.name}
                    </h3>
                    <span className="text-[10px] text-gray-450 dark:text-gray-400 block font-semibold">
                      Category: {item.plant.category}
                    </span>
                    <span className="text-sm font-bold text-primary-750 dark:text-primary-400 mt-1 block">
                      ₹{item.plant.price}
                    </span>
                  </div>

                  {/* Quantity controls */}
                  <div className="flex items-center border border-gray-200 dark:border-gray-800 rounded-lg p-0.5 shrink-0 bg-gray-50 dark:bg-transparent">
                    <button
                      onClick={() => updateCartQuantity(item.plant.id, item.quantity - 1)}
                      className="w-7 h-7 flex items-center justify-center font-bold text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-900 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-gray-950 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.plant.id, item.quantity + 1)}
                      className="w-7 h-7 flex items-center justify-center font-bold text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-900 cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.plant.id)}
                    className="p-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer shrink-0"
                    title="Remove item"
                  >
                    <Trash2 className="w-4.5 h-4.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Right Column: Checkout Delivery Form */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Order Summary Receipt */}
              <div className="glass-card p-5 sm:p-6 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14]">
                <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white mb-4 border-b border-gray-150 dark:border-green-950/20 pb-2">
                  Order Summary
                </h3>
                
                <div className="space-y-3.5 text-xs sm:text-sm font-semibold">
                  <div className="flex justify-between text-gray-500 dark:text-gray-400">
                    <span>Subtotal ({cart.reduce((s,i) => s + i.quantity, 0)} items)</span>
                    <span className="font-bold text-gray-900 dark:text-white">₹{subtotal}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-500 dark:text-gray-400">
                    <span>Delivery Charges</span>
                    <span className="font-bold text-gray-900 dark:text-white">
                      {deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges}`}
                    </span>
                  </div>

                  {deliveryCharges > 0 && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold -mt-2">
                      💡 Tip: Add ₹{1500 - subtotal} more for FREE delivery.
                    </p>
                  )}

                  <div className="border-t border-gray-150 dark:border-green-950/20 pt-3 flex justify-between text-base font-extrabold text-primary-750 dark:text-primary-400">
                    <span>Total Amount</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Address Form */}
              <div className="glass-card p-5 sm:p-6 rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0b1f14]">
                <h3 className="font-serif font-bold text-lg text-gray-900 dark:text-white mb-4">
                  Delivery Details
                </h3>
                
                {errorMsg && (
                  <div className="p-3 mb-4 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/20 rounded-xl border border-rose-250">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="customerName" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-primary-500" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="customerName"
                      name="name"
                      required
                      value={checkoutForm.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="customerEmail" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-primary-500" />
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="customerEmail"
                      name="email"
                      required
                      value={checkoutForm.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="customerPhone" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-primary-500" />
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      id="customerPhone"
                      name="phone"
                      required
                      placeholder="+91 or 10-digit number"
                      value={checkoutForm.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label htmlFor="customerAddress" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary-500" />
                      Delivery Address
                    </label>
                    <textarea
                      id="customerAddress"
                      name="address"
                      required
                      rows="3"
                      placeholder="Street, Landmark, City, State, Pincode"
                      value={checkoutForm.address}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white resize-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="customerNote" className="block text-xs font-bold uppercase tracking-wider text-gray-450 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-primary-500" />
                      Special Instructions (Optional)
                    </label>
                    <textarea
                      id="customerNote"
                      name="note"
                      rows="2"
                      placeholder="e.g. Leave with security, call before arrival..."
                      value={checkoutForm.note}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-[#020a05]/75 border border-gray-250 dark:border-green-950/40 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer hover:scale-101 duration-200"
                  >
                    <Send className="w-4 h-4" />
                    <span>Checkout via WhatsApp</span>
                  </button>
                </form>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Cart;
