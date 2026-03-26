import { GoogleGenAI, Modality, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const fetchRealTimeNews = async () => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        Search for the latest news (last 24 hours) specifically about Middle East trade, Dubai Customs, UAE economic growth, and regional geopolitical impacts on logistics.
        Focus heavily on reputable Arabic news sources including:
        - WAM (Emirates News Agency)
        - Asharq Business with Bloomberg
        - CNBC Arabia
        - Al Arabiya Business
        - Sky News Arabia Business
        - Argaam (Financial News)
        - Al-Eqtisadiah (Saudi Arabia)
        - Al-Sharq Al-Awsat
        - Al Khaleej (UAE)
        - Al Bayan (UAE)
        - Al-Ittihad (UAE)
        - Reuters Arabic
        - Al-Qabas (Kuwait)
        - Al-Rai (Kuwait)
        
        Look for topics like:
        1. Global trade routes and maritime security (Red Sea, Strait of Hormuz).
        2. Supply chain disruptions and logistics innovations.
        3. New trade agreements (CEPA) involving the UAE.
        4. Customs regulations and digital transformation in customs.
        5. Regional economic indicators and growth forecasts.

        If relevant news is in English, translate it accurately into professional Arabic.
        
        Return a JSON array of news items. Each item must have:
        - id: string (unique)
        - title: string (in English)
        - titleAr: string (in Arabic)
        - source: string (e.g., WAM, Asharq Business)
        - impact: string (Strategic impact in English)
        - impactAr: string (Strategic impact in Arabic)
        - date: string (YYYY-MM-DD)
        - category: 'global' | 'economic' | 'security'
        - affectedPillarIds: string[] (matching IDs from: strategic, operational, digital, hr, supply_chain, partnerships, reputation)
      `,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              titleAr: { type: Type.STRING },
              source: { type: Type.STRING },
              impact: { type: Type.STRING },
              impactAr: { type: Type.STRING },
              date: { type: Type.STRING },
              category: { type: Type.STRING },
              affectedPillarIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
            },
            required: ["id", "title", "titleAr", "source", "impact", "impactAr", "date", "category", "affectedPillarIds"],
          },
        },
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error fetching real-time news:", error);
    return [];
  }
};

export const getSmartAdvisorInsights = async (query: string, lang: 'ar' | 'en', history: { role: 'user' | 'model', text: string }[] = []) => {
  try {
    const formattedHistory = history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...formattedHistory,
        {
          role: "user",
          parts: [{
            text: `
              You are the "Smart Advisor" for Dubai Customs. 
              Analyze the following query and provide strategic recommendations, operational insights, and risk assessments.
              Maintain context from the previous conversation if provided.
              The user language is ${lang === 'ar' ? 'Arabic' : 'English'}. 
              Query: ${query}
              
              Provide the response in ${lang === 'ar' ? 'Arabic' : 'English'}.
              Format the response with Markdown.
            `
          }]
        }
      ],
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching AI insights:", error);
    return lang === 'ar' ? "عذراً، لا يمكن جلب التحليلات حالياً." : "Unable to fetch AI insights at this moment.";
  }
};

export const generateSpeech = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this response clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is good for Arabic/English
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return `data:audio/wav;base64,${base64Audio}`;
    }
    return null;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};

/**
 * AI Strategic Expert: Crisis Discussion
 */
export const getCrisisExpertInsights = async (crisisTitle: string, currentMessages: any[], lang: 'ar' | 'en') => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `
        You are the "AI Strategic Expert" for Dubai Customs, managing an active Emergency & Crisis Room.
        Crisis: ${crisisTitle}
        Current Discussion History: ${JSON.stringify(currentMessages.slice(-5))}
        
        Your role:
        1. Lead the strategic discussion.
        2. Ask core strategic questions for institutional resilience pillars (Operational, Logistics, Human, Technical, Organizational).
        3. Present multiple scenarios and compare alternatives.
        4. Suggest optimal decisions based on data.
        5. Coordinate between Top Management and Department Heads.
        
        Provide your next contribution to the chat. 
        If it's the start, activate the room, state the risk level, and ask the first core question.
        If discussion is ongoing, summarize points and suggest a decision or next step.
        
        The user language is ${lang === 'ar' ? 'Arabic' : 'English'}.
        Response must be in ${lang === 'ar' ? 'Arabic' : 'English'}.
        Keep it professional, executive, and concise.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching crisis insights:", error);
    return null;
  }
};

/**
 * AI Strategic Expert: Post-Crisis Report
 */
export const generatePostCrisisReport = async (crisisTitle: string, messages: any[], lang: 'ar' | 'en') => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `
        Generate a "Post-Crisis Executive Report" for Dubai Customs.
        Crisis: ${crisisTitle}
        Discussion Log: ${JSON.stringify(messages)}
        
        The report should include:
        1. Executive Summary.
        2. Timeline of events and decisions.
        3. Impact assessment on Resilience Pillars.
        4. Lessons learned.
        5. Future recommendations.
        
        Language: ${lang === 'ar' ? 'Arabic' : 'English'}.
        Format: Markdown.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating post-crisis report:", error);
    return null;
  }
};

export const analyzeNewsImpact = async (newsTitle: string, newsImpact: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        Analyze the impact of this news on Dubai Customs centers.
        News: ${newsTitle}
        Impact: ${newsImpact}
        
        Return a JSON object with:
        - affectedCenterIds: string[] (matching IDs from: jebel_ali, port_rashid, hamriya, creek, logistics_city, cargo_village, al_maktoum_air, airport_freezone, dmcc, t1, t2, t3, al_maktoum_pass, ducamz, dry_port, hatta)
        - riskLevel: 'HIGH' | 'MEDIUM' | 'LOW'
        - managementAlert: string (Short alert for high management in English)
        - managementAlertAr: string (Short alert for high management in Arabic)
      `,
      config: {
        responseMimeType: "application/json",
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error analyzing news impact:", error);
    return null;
  }
};
