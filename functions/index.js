const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();

exports.chatWithNurseryAI = onCall({ cors: true }, async (request) => {
  const { message, history, contextData, systemInstruction: clientSystemInstruction } = request.data;

  if (!message) {
    throw new HttpsError("invalid-argument", "The 'message' parameter is required.");
  }

  // Retrieve Gemini API key from environment config or Secret Manager
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!geminiKey) {
    console.error("GEMINI_API_KEY environment variable is not set.");
    throw new HttpsError("failed-precondition", "The AI service is currently misconfigured on the server (missing API key).");
  }

  try {
    const defaultInstruction = `You are a professional nursery consultant for Sivanjaneya Nursery (AP, Kadiyapulanka, ESTD 1991).
Answer user questions regarding plant recommendations, watering/care guides, landscaping, and nursery info.

Nursery Data:
- Business Info: ${JSON.stringify(contextData.settings || {})}
- Available Plants: ${JSON.stringify((contextData.plants || []).map(p => ({ name: p.name, category: p.category, price: p.price, sunlight: p.sunlight, water: p.water })))}
- Services: Landscaping, bulk supply, soil propagation.

Rules:
1. Speak professionally and knowledgeably like a nursery consultant.
2. DO NOT scan/diagnose diseases or do image recognition. Refuse politely if asked.
3. If the user asks about buying plants, prices, bulk orders, or scheduling landscaping services, set showWhatsAppCTA to true.
4. Format output strictly as a JSON object with keys: "response" (markdown string), "showWhatsAppCTA" (boolean), and "recommendedPlantIds" (array of strings, e.g. ["p1", "p2"]).
Return ONLY the raw JSON object, without any markdown formatting wrappers (like \`\`\`json).`;

    const systemInstruction = clientSystemInstruction || defaultInstruction;

    // Format history for Gemini API
    const contents = [];
    
    // Add history
    if (Array.isArray(history)) {
      history.forEach(msg => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    // Add current prompt
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: systemInstruction }]
        },
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API call failed:", errorText);
      throw new HttpsError("internal", "Failed to communicate with the AI language model.");
    }

    const resData = await response.json();
    const rawText = resData.candidates[0].content.parts[0].text;
    
    try {
      const parsed = JSON.parse(rawText.trim());
      return {
        response: parsed.response,
        showWhatsAppCTA: !!parsed.showWhatsAppCTA,
        recommendedPlantIds: parsed.recommendedPlantIds || []
      };
    } catch (e) {
      return {
        response: rawText,
        showWhatsAppCTA: rawText.toLowerCase().includes('whatsapp'),
        recommendedPlantIds: []
      };
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new HttpsError("internal", "An error occurred while processing the chat request.");
  }
});
