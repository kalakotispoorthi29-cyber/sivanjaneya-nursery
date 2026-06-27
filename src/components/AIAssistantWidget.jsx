import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useNursery } from '../context/NurseryContext';
import { aiService } from '../services/aiService';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  ArrowRight,
  HelpCircle,
  PhoneCall
} from 'lucide-react';

const PlantRobot = ({ isHovered, isOpen, showTooltip }) => {
  const isWaving = isHovered || showTooltip;
  
  return (
    <motion.svg
      width="72" height="72" viewBox="0 0 72 72" fill="none"
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      className="drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]"
    >
      {/* Background Glow */}
      <circle cx="36" cy="36" r="30" fill="#10b981" opacity="0.15" className="animate-pulse" />
      
      {/* Leaf Left */}
      <motion.path 
        d="M36 20 C26 12, 22 20, 28 26 C30 26, 36 24, 36 20 Z" 
        fill="#10b981"
        animate={{ rotate: [5, -5, 5], transformOrigin: "36px 24px" }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Leaf Right */}
      <motion.path 
        d="M36 18 C36 10, 48 10, 48 18 C48 22, 36 26, 36 18 Z" 
        fill="#059669"
        animate={{ rotate: [-5, 5, -5], transformOrigin: "36px 24px" }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Antennas/Ears */}
      <rect x="14" y="34" width="8" height="12" rx="4" fill="#059669" />
      <rect x="50" y="34" width="8" height="12" rx="4" fill="#059669" />
      
      {/* Head */}
      <rect x="18" y="26" width="36" height="28" rx="12" fill="#e2e8f0" stroke="#059669" strokeWidth="2"/>
      
      {/* Visor / Face */}
      <rect x="22" y="30" width="28" height="18" rx="8" fill="#022c22" />
      
      {/* Face details inside Visor */}
      <motion.g
        animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
        transition={{ duration: 4, repeat: Infinity, times: [0, 0.9, 0.95, 0.98, 1] }}
      >
        {/* Happy Eyes */}
        <path d="M 26 36 Q 29 33 32 36" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 40 36 Q 43 33 46 36" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Blush */}
        <circle cx="26" cy="42" r="2.5" fill="#ec4899" opacity="0.6"/>
        <circle cx="46" cy="42" r="2.5" fill="#ec4899" opacity="0.6"/>
      </motion.g>

      {/* Little mouth (optional) */}
      <path d="M 34 40 Q 36 42 38 40" fill="none" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      
      {/* Body base */}
      <path d="M28 54 L44 54 L46 62 L26 62 Z" fill="#e2e8f0" stroke="#059669" strokeWidth="2" strokeLinejoin="round"/>
      
      {/* Chest Plant Symbol */}
      <path d="M36 56 L36 60 M33 57 Q36 56 36 58 M39 57 Q36 57 36 59" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      
      {/* Arms */}
      <motion.path 
        d="M26 56 Q18 56 20 64" 
        fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round"
        animate={{ rotate: isWaving ? [0, -40, 20, -40, 0] : 0, transformOrigin: "26px 56px" }}
        transition={{ duration: 1.2, repeat: isWaving ? Infinity : 0, ease: "easeInOut" }}
      />
      <motion.path 
        d="M46 56 Q54 56 52 64" 
        fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round"
        animate={{ rotate: isOpen ? [-20, 20, -20] : 0, transformOrigin: "46px 56px" }}
        transition={{ duration: 1, repeat: isOpen ? Infinity : 0 }}
      />
    </motion.svg>
  );
};

const AIAssistantWidget = () => {
  const navigate = useNavigate();
  const { settings, plants, reviews, BASE_CATEGORIES } = useNursery();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasNewMessageAlert, setHasNewMessageAlert] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);

  // Auto-hide tooltip, but also make it pop up periodically to catch attention
  useEffect(() => {
    // Initial hide after 8 seconds
    const initialTimer = setTimeout(() => {
      setShowTooltip(false);
    }, 8000);

    // Periodically show it every 60 seconds for 6 seconds
    const interval = setInterval(() => {
      setShowTooltip(true);
      setTimeout(() => {
        setShowTooltip(false);
      }, 6000);
    }, 60000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  const messagesEndRef = useRef(null);
  const chatWindowRef = useRef(null);

  // If AI Assistant is disabled globally in settings, do not render
  const isEnabled = settings?.aiEnabled !== false;

  const welcomeMessage = settings?.aiWelcomeMessage || 'Hello! I am your AI Nursery Assistant. How can I help you choose or care for your plants today?';
  const suggestedQuestions = settings?.aiSuggestedQuestions || [
    'What are the best indoor plants?',
    'How often should I water my Snake Plant?',
    'Do you provide landscaping services?',
    'How can I order on WhatsApp?'
  ];

  // Initialize welcome message when opened for the first time
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: welcomeMessage,
          timestamp: new Date(),
          showWhatsAppCTA: false
        }
      ]);
      aiService.startNewConversation();
    }
  }, [isOpen, messages.length, welcomeMessage]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  if (!isEnabled) return null;

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      // Gather context to pass to AI
      const contextData = {
        settings,
        plants: plants || [],
        categories: BASE_CATEGORIES || []
      };

      // Format conversation history for context
      const history = messages
        .filter(m => m.id !== 'welcome')
        .map(m => ({
          sender: m.sender,
          text: m.text
        }));

      // Call AI Service
      const aiResult = await aiService.sendMessage(textToSend, history, contextData);

      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'assistant',
          text: aiResult.response,
          timestamp: new Date(),
          showWhatsAppCTA: aiResult.showWhatsAppCTA,
          recommendedPlantIds: aiResult.recommendedPlantIds || [],
          whatsappMessage: aiResult.whatsappMessage
        }
      ]);
    } catch (error) {
      console.error("Chat Error:", error);
      
      // Extract meaningful error message
      let errorMsg = "An unexpected error occurred.";
      if (error.message) {
        errorMsg = error.message;
        // Clean up common Gemini SDK error prefixes for the UI if desired
        if (errorMsg.includes('API key not valid')) errorMsg = "Invalid API Key. Please check your .env file.";
        if (errorMsg.includes('403')) errorMsg = "403 Forbidden. The API key might lack permissions.";
        if (errorMsg.includes('429')) errorMsg = "429 Too Many Requests. API quota exceeded.";
        if (errorMsg.includes('400')) errorMsg = "400 Bad Request. " + errorMsg;
      }
      
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: `⚠️ **Error:** ${errorMsg}`,
          timestamp: new Date()
        }
      ]);
    }
  };

  const handleQuestionClick = async (question) => {
    await handleSendMessage(question);
    aiService.trackQuestionClick(question);
  };

  const handleWhatsAppRedirect = (customMsg) => {
    const waPhone = settings?.whatsapp || '918125326472';
    let contextText = customMsg || "Hello Sivanjaneya Nursery, I am inquiring through your AI Assistant.";
    const msg = encodeURIComponent(contextText);
    window.open(`https://api.whatsapp.com/send?phone=${waPhone}&text=${msg}`, '_blank');
  };

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 font-sans pointer-events-auto flex flex-col items-end">
      
      {/* Speech Bubble Tooltip (Idle / Hover state) */}
      <AnimatePresence>
        {!isOpen && (showTooltip || isHovered) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className="mb-4 mr-2 relative bg-[#10b981]/20 backdrop-blur-md border border-emerald-500/50 text-white px-4 py-2.5 rounded-2xl rounded-br-sm shadow-lg max-w-[280px]"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">Hii plant lovers, I'm here to help you...</span>
              <span className="flex gap-0.5 shrink-0">
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (Robot) */}
      <motion.button
        onClick={() => {
          setIsOpen(!isOpen);
          setHasNewMessageAlert(false);
          setShowTooltip(false);
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative bg-transparent outline-none border-none flex items-center justify-center cursor-pointer overflow-visible"
      >
        <PlantRobot isHovered={isHovered} isOpen={isOpen} showTooltip={showTooltip && !isOpen} />
        {hasNewMessageAlert && !isOpen && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-amber-500 rounded-full border-2 border-white animate-pulse" />
        )}
      </motion.button>

      {/* Chat Window Popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            ref={chatWindowRef}
            className="absolute bottom-16 right-0 w-[calc(100vw-32px)] sm:w-[400px] h-[500px] max-h-[calc(100vh-180px)] flex flex-col glass-card border border-green-900/25 bg-[#031309]/95 rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-green-950 via-[#041d0e] to-emerald-950 border-b border-green-950/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-450 overflow-hidden">
                  <PlantRobot isHovered={false} isOpen={false} showTooltip={false} />
                </div>
                <div className="text-left">
                  <h3 className="text-sm font-bold text-white leading-none">AI Plant Assistant</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Online & Ready</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Panel */}
            <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.02)_0%,transparent_70%)]">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                    msg.sender === 'user' 
                      ? 'bg-amber-500/20 text-[#ecc347]' 
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className="max-w-[75%] space-y-2">
                    <div className={`p-3 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed text-left ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-br from-[#ecc347] to-amber-600 text-black rounded-tr-none'
                        : 'bg-[#0b2416]/70 border border-green-950/30 text-gray-200 rounded-tl-none backdrop-blur-sm'
                    }`}>
                      {msg.text.split('\n').map((line, idx) => (
                        <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>
                          {/* Basic markdown renderer for bold/bullets */}
                          {line.startsWith('* ') ? (
                            <span className="block pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-emerald-500">
                              {line.substring(2)}
                            </span>
                          ) : (
                            line.split('**').map((part, i) => i % 2 === 1 ? <strong key={i} className="font-extrabold text-white">{part}</strong> : part)
                          )}
                        </p>
                      ))}
                    </div>

                    {/* Rendering Plant Recommendations Cards */}
                    {msg.sender === 'assistant' && msg.recommendedPlantIds && msg.recommendedPlantIds.length > 0 && (
                      <div className="mt-2 space-y-2.5">
                        {msg.recommendedPlantIds.map(plantId => {
                          const plant = plants.find(p => p.id === plantId);
                          if (!plant) return null;
                          return (
                            <div key={plant.id} className="p-3 rounded-2xl border border-green-950/30 bg-[#061b0f]/80 backdrop-blur-sm flex gap-3 text-left">
                              <div className="w-14 h-14 flex items-center justify-center bg-[#05140d] rounded-xl border border-green-950/30 shrink-0 overflow-hidden p-0">
                                <img 
                                  src={plant.images?.[0] || 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=200'} 
                                  alt={plant.name}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <div className="flex-grow flex flex-col justify-between">
                                <div className="space-y-0.5">
                                  <h4 className="text-xs font-bold text-white leading-tight">{plant.name}</h4>
                                  <p className="text-[9px] font-bold text-emerald-450 uppercase">{plant.category}</p>
                                  <div className="flex flex-wrap gap-x-2 text-[9px] text-gray-400 font-semibold mt-0.5">
                                    <span>Care: {plant.maintenance}</span>
                                    <span>•</span>
                                    <span>Water: {plant.water}</span>
                                  </div>
                                </div>
                                <div className="flex gap-2 mt-2">
                                  <button
                                    onClick={() => {
                                      setIsOpen(false);
                                      navigate(`/plant/${plant.id}`);
                                    }}
                                    className="px-2 py-1 bg-[#ecc347] hover:bg-[#d8a82d] text-black text-[9px] font-extrabold rounded-lg flex items-center gap-1 shadow cursor-pointer transition"
                                  >
                                    <span>View Plant</span>
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      const msgText = encodeURIComponent(`Hello Sivanjaneya Nursery, I am interested in buying the "${plant.name}" plant (Price: ₹${plant.price}) I saw on your website.`);
                                      window.open(`https://api.whatsapp.com/send?phone=${settings?.whatsapp || '918125326472'}&text=${msgText}`, '_blank');
                                    }}
                                    className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-[9px] font-extrabold rounded-lg flex items-center gap-1 shadow cursor-pointer transition"
                                  >
                                    <PhoneCall className="w-2.5 h-2.5" />
                                    <span>Order</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* WhatsApp Inquiry CTA Button */}
                    {msg.sender === 'assistant' && msg.showWhatsAppCTA && (
                      <motion.button
                        onClick={() => handleWhatsAppRedirect(msg.whatsappMessage)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs shadow-md shadow-emerald-500/10 cursor-pointer transition mt-2 w-full justify-center"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>Order/Inquire on WhatsApp</span>
                      </motion.button>
                    )}
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-[#0b2416]/50 border border-green-950/20 p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions (Show only if no typing and limited user input) */}
            {!isTyping && messages.length <= 2 && (
              <div className="px-4 py-2 flex flex-wrap gap-2 border-t border-green-950/15 bg-black/20">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleQuestionClick(q)}
                    className="text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-lg border border-green-950/30 bg-[#061b0f]/50 hover:bg-[#10b981]/15 text-emerald-400 hover:text-white transition cursor-pointer max-w-full text-ellipsis overflow-hidden whitespace-nowrap"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 bg-gradient-to-t from-green-950 to-[#041d0e] border-t border-green-950/20 flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about plant care, prices, design..."
                disabled={isTyping}
                className="flex-grow px-4 py-2.5 bg-[#020a05] border border-green-950/50 rounded-xl focus:outline-none focus:border-emerald-500 text-xs sm:text-sm text-white placeholder-gray-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isTyping}
                className="p-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-xl shadow-lg transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIAssistantWidget;
