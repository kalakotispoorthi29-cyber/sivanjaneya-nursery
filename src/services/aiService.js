import { getFunctions, httpsCallable } from 'firebase/functions';
import { app, isFirebaseInitialized } from './firebase';
import { dbService } from './db';
import { GoogleGenerativeAI } from '@google/generative-ai';

const DEFAULT_SYSTEM_PROMPT = `You are the official AI Assistant for Sivanjaneya Nursery.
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
If you recommend or suggest any plants from the catalog, list their exact IDs in the "recommendedPlantIds" array. If no specific plants are recommended, leave it as an empty array.`;

// Client-Side RAG Context Retriever
const retrieveContext = (contextData) => {
  const plants = contextData.plants || [];
  const s = contextData.settings || {};
  
  // Compile comprehensive context string
  const nurseryInfo = `${s.businessName || 'Sivanjaneya Nursery'} located in Kadiyapulanka, Kadiyam, Andhra Pradesh. Established in 1991 by Mr. Mallu Polaraju. Family-owned botanical nursery with over 30 years of legacy.`;
  const contactInfo = `Phone/WhatsApp: ${s.phone || '+91 8125326472'}\nEmail: ${s.email || 'info@sivanjaneyanursery.com'}\nHours: ${s.businessHours || 'Mon - Sat: 8:00 AM - 7:00 PM (Sunday Closed)'}\nAddress: ${s.address || 'Near Anjaneya Temple, NH 16, Kadiyapulanka, Kadiyam, AP - 533126'}`;
  const servicesInfo = `Professional landscaping and garden layout design, bulk supply of nursery plants nationwide, organic soil customization (sterilized red soils mixed with vermicompost and neem cake powder).`;
  
  // Send the entire catalog (reduced to essential fields to save tokens)
  const availablePlants = plants.map(p => 
    `- ID: ${p.id} | Name: ${p.name} | Category: ${p.category} | Price: ₹${p.price} | Care: ${p.maintenance || 'N/A'} | Sunlight: ${p.sunlight || 'N/A'} | Water: ${p.water || 'N/A'}`
  ).join('\n');

  const websiteContext = `
[NURSERY INFO]
${nurseryInfo}

[CONTACT INFO]
${contactInfo}

[SERVICES]
${servicesInfo}

[PLANT CATALOG]
${availablePlants}
  `.trim();

  return websiteContext;
};

export const aiService = {
  async sendMessage(message, history = [], contextData = {}) {
    try {
      await dbService.incrementAIStat('messages');
    } catch (e) {
      console.warn("Failed to increment statistics:", e);
    }

    // 1. Perform Retrieval-Augmented Context Gathering
    const websiteContext = retrieveContext(contextData);

    // 2. Build Customized System Prompt using Template
    const promptTemplate = contextData.settings?.aiSystemPrompt || DEFAULT_SYSTEM_PROMPT;
    const systemInstruction = promptTemplate
      .replace('{websiteContext}', websiteContext)
      .replace('{userMessage}', message);

    // 3. Live Firebase Mode
    if (isFirebaseInitialized) {
      try {
        const functions = getFunctions(app);
        const chatFn = httpsCallable(functions, 'chatWithNurseryAI');
        const result = await chatFn({ message, history, contextData, systemInstruction });
        
        if (result?.data) {
          return {
            response: result.data.response || "I encountered an issue processing your request.",
            showWhatsAppCTA: !!result.data.showWhatsAppCTA,
            recommendedPlantIds: result.data.recommendedPlantIds || [],
            whatsappMessage: result.data.whatsappMessage || null
          };
        }
      } catch (err) {
        console.error("Firebase Function chat error:", err);
      }
    }

    // 4. Client-side bypass (VITE_GEMINI_API_KEY present in .env)
    const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (geminiKey && geminiKey !== "your-gemini-key-here") {
      try {
        // Detect models using ListModels API to prevent outdated model crashes
        let targetModelName = "gemini-2.5-flash"; // Default fallback
        try {
          const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`);
          if (modelsRes.ok) {
            const data = await modelsRes.json();
            const availableModels = data.models.map(m => m.name.replace('models/', ''));
            
            // Preferred order
            const preferred = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-pro"];
            const found = preferred.find(p => availableModels.includes(p));
            
            if (found) {
              targetModelName = found;
            } else {
              // Fallback to any stable flash model
              const anyFlash = availableModels.find(n => n.includes('flash') && !n.includes('preview') && !n.includes('embedding') && !n.includes('image'));
              if (anyFlash) targetModelName = anyFlash;
            }
          }
        } catch (e) {
          console.warn("Failed to fetch available models, proceeding with default.", e);
        }

        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ 
          model: targetModelName,
          systemInstruction: systemInstruction 
        });

        // Format history
        const formattedHistory = history.map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        }));

        const chatSession = model.startChat({
          history: formattedHistory,
          generationConfig: {
            responseMimeType: "application/json"
          }
        });

        const result = await chatSession.sendMessage(message);
        const rawText = result.response.text();
        
        try {
          const parsed = JSON.parse(rawText.trim());
          return {
            response: parsed.response,
            showWhatsAppCTA: !!parsed.showWhatsAppCTA,
            recommendedPlantIds: parsed.recommendedPlantIds || [],
            whatsappMessage: parsed.whatsappMessage || null
          };
        } catch (e) {
          // Fallback if parsing fails but API succeeded
          return {
            response: rawText,
            showWhatsAppCTA: rawText.toLowerCase().includes('whatsapp'),
            recommendedPlantIds: [],
            whatsappMessage: null
          };
        }
      } catch (err) {
        console.error("Gemini SDK Error:", err);
        throw err; // Re-throw to be caught by the UI
      }
    }

    // 5. No Gemini Key Configured
    return {
      response: "The AI Assistant requires a valid Gemini API key to function. Please configure VITE_GEMINI_API_KEY in your environment variables.",
      showWhatsAppCTA: false,
      recommendedPlantIds: [],
      whatsappMessage: null
    };
  },

  async startNewConversation() {
    try {
      await dbService.incrementAIStat('conversations');
    } catch (e) {
      console.warn("Failed to increment conversation stat:", e);
    }
  },

  async trackQuestionClick(questionText) {
    try {
      await dbService.incrementAIStat('questionClick', questionText);
    } catch (e) {
      console.warn("Failed to track question click:", e);
    }
  }
};
