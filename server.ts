import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Ensure data folder exists for durable persistence
const DATA_DIR = path.join(process.cwd(), "data");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed history to give the user a beautiful, inspiring start in the history chart
const initialSeedHistory = [
  {
    id: "seed-1",
    date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    chantType: "Hare Krishna",
    count: 216,
    malas: 2,
    durationSeconds: 1540,
    note: "Early morning chanting. Felt peaceful and focused."
  },
  {
    id: "seed-2",
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    chantType: "Shree Rama",
    count: 108,
    malas: 1,
    durationSeconds: 820,
    note: "Chanted during sunset. Beautiful twilight atmosphere."
  },
  {
    id: "seed-3",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    chantType: "Hare Krishna",
    count: 324,
    malas: 3,
    durationSeconds: 2410,
    note: "Chanted with family. Full of positive energy."
  },
  {
    id: "seed-4",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    chantType: "Om Namo Bhagavate",
    count: 108,
    malas: 1,
    durationSeconds: 790,
    note: "Bedtime chanting. Very calming and helped me sleep better."
  }
];

if (!fs.existsSync(HISTORY_FILE)) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(initialSeedHistory, null, 2), "utf8");
}

// Curated Slokas for offline fallback or instant loading
const fallbackSlokas = [
  {
    verse: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥",
    transliteration: "karmaṇy-evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi",
    verseTelugu: "కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన।\nమా కర్మఫలహేతుర్భూర్మా తే సజ్గోఽస్త్వకర్మణి॥",
    verseEnglish: "karmaṇy-evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi",
    reference: "Bhagavad Gita 2.47",
    english: {
      translation: "You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions. Never consider yourself to be the cause of the results of your activities, nor be attached to inactive life.",
      explanation: "Focus on devotion and the quality of your chanting, letting go of expectations. Sincere surrender in duty is the essence of yoga."
    },
    telugu: {
      translation: "కర్తవ్య కర్మలను ఆచరించే అధికారం మాత్రమే నీకు కలదు. వాటి ఫలితాలపై నీకు ఎన్నడూ అధికారం లేదు. కర్మఫలానికి నీవే కారణమని అనుకోకు, అలాగని కర్మలు చేయకుండా సోమరిగా ఉండకు.",
      explanation: "భక్తితో నామస్మరణ చేయండి, ఫలితాన్ని భగవంతునికి వదిలివేయండి. నిష్కామ కర్మయే యోగము."
    }
  },
  {
    verse: "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥",
    transliteration: "ananyāś cintayanto māṁ ye janāḥ paryupāsate\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham",
    verseTelugu: "అనన్యాశ్చింతయంతో మాం యే జనాః పర్యుపాసతే।\nతేషాం నిత్యాభియుక్తానాం యోగక్షేమం వహామ్యహమ్॥",
    verseEnglish: "ananyāś cintayanto māṁ ye janāḥ paryupāsate\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham",
    reference: "Bhagavad Gita 9.22",
    english: {
      translation: "To those who always worship Me with exclusive devotion, meditating on My transcendental form, to them I carry what they lack, and I preserve what they have.",
      explanation: "When you dedicate your mind to chanting with love, the Supreme Lord takes full charge of your physical, mental, and spiritual well-being."
    },
    telugu: {
      translation: "ఇతర ఆలోచనలు లేకుండా నన్నే ధ్యానిస్తూ, నిరంతరం నన్ను ఆరాధించే భక్తుల యోగక్షేమాలను (అవసరాలను సమకూర్చడం, కలిగిన వాటిని రక్షించడం) నేనే స్వయంగా వహిస్తాను.",
      explanation: "ఏకాగ్రతతో భగవన్నామస్మరణ చేసినప్పుడు, భగవంతుడు నీ లౌకిక మరియు ఆధ్యాత్మిక అవసరాలన్నింటినీ చూసుకుంటాడు."
    }
  },
  {
    verse: "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे।\nहरे राम हरे राम राम राम हरे हरे॥",
    transliteration: "hare kṛṣṇa hare kṛṣṇa kṛṣṇa kṛṣṇa hare hare\nhare rāma hare rāma rāma rāma hare hare",
    verseTelugu: "హరే కృష్ణ హరే కృష్ణ కృష్ణ కృష్ణ హరే హరే।\nహరే రామ హరే రామ రామ రామ హరే హరే॥",
    verseEnglish: "hare kṛṣṇa hare kṛṣṇa kṛṣṇa kṛṣṇa hare hare\nhare rāma hare rāma rāma rāma hare hare",
    reference: "Kali Santarana Upanishad",
    english: {
      translation: "This maha-mantra (great mantra) of sixteen names destroys all the harmful contaminations of the age of Kali. There is no better method of spiritual practice in this age.",
      explanation: "The Hare Krishna mantra invokes the feminine energy (Hare) and the all-attractive Lord (Krishna) and source of supreme pleasure (Rama) to cleanse our hearts."
    },
    telugu: {
      translation: "హరే కృష్ణ హరే కృష్ణ కృష్ణ కృష్ణ హరే హరే।\nహరే రామ హరే రామ రామ రామ హరే హరే॥",
      explanation: "ఈ షోడశ (పదహారు) నామాల మహా మంత్రం కలియుగ దోషాలన్నింటినీ హరిస్తుంది. ఈ యుగంలో హరినామ స్మరణను మించిన సులభమైన, శ్రేష్ఠమైన आध्यात्मिक సాధన మరొకటి లేదు."
    }
  },
  {
    verse: "रामाय रामभद्राय रामचन्द्राय वेधसे।\nरघुनाथाय नाथाय सीतायाः पतये नमः॥",
    transliteration: "rāmāya rāmabhadrāya rāmacandrāya vedhase\nraghunāthāya nāthāya sītāyāḥ pataye namaḥ",
    verseTelugu: "రామాయ రామభద్రాయ రామచంద్రాయ వేధసే।\nరఘునాథాయ నాథాయ సీతాయాః పతయే నమః॥",
    verseEnglish: "rāmāya rāmabhadrāya rāmacandrāya vedhase\nraghunāthāya nāthāya sītāyāḥ pataye namaḥ",
    reference: "Rama Raksha Stotram",
    english: {
      translation: "I salute Rama, the auspicious one, Ramachandra, the shining moon, the creator who belongs to the lineage of Raghu, the supreme master, and the beloved Lord of Sita.",
      explanation: "By meditating on Rama's name, one receives mental strength, righteous character, protection from obstacles, and boundless inner peace."
    },
    telugu: {
      translation: "రామునికి, కల్యాణములు చేకూర్చు రామభద్రునికి, కాంతివంతమైన చంద్రుని వంటి రామచంద్రునికి, రఘువంశ నాయకుడైన సీతాపతికి నమస్కారములు.",
      explanation: "శ్రీరామ నామ స్మరణ వలన మానసిక ప్రశాంతత, సత్యనిష్ఠ, సమస్త కష్టాల నుండి రక్షణ లభిస్తాయి."
    }
  }
];

// Server-Side Gemini API Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// ------------------- API ROUTES -------------------

// In-Memory Cache for Slokas to prevent API rate limiting (429 RESOURCE_EXHAUSTED)
const slokaCache = new Map<string, { sloka: any; timestamp: number }>();
let lastApiFailureTime = 0;
const API_FAILURE_COOLDOWN = 60 * 1000; // 1 minute cooldown after a failure

// 1. Get Daily Sloka/Quote (Supports local fallback or Gemini generation with caching)
app.get("/api/sloka", async (req, res) => {
  const chant = req.query.chant ? String(req.query.chant) : "any";
  const refresh = req.query.refresh === "true";

  const now = Date.now();
  const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes cache duration

  // If we have a cached version and it's fresh, OR if we had a recent API failure and need to wait, serve cache
  const cached = slokaCache.get(chant);
  if (cached && !refresh && (now - cached.timestamp < CACHE_DURATION)) {
    return res.json({ success: true, isAi: true, sloka: cached.sloka });
  }

  // If no AI client, or if we are in API failure cooldown (to avoid hitting Gemini rate limits)
  if (!ai || (now - lastApiFailureTime < API_FAILURE_COOLDOWN && !refresh)) {
    if (cached) {
      return res.json({ success: true, isAi: true, sloka: cached.sloka });
    }
    // Filter fallbacks based on selected chanting category
    const filtered = fallbackSlokas.filter(s => {
      if (chant === "Hare Krishna" && s.reference.includes("Upanishad")) return true;
      if (chant === "Shree Rama" && s.reference.includes("Rama")) return true;
      if (chant === "Om Namo Bhagavate" && s.reference.includes("Gita")) return true;
      return false;
    });
    const selected = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : fallbackSlokas[Math.floor(Math.random() * fallbackSlokas.length)];
    return res.json({ success: true, isAi: false, sloka: selected });
  }

  try {
    const prompt = `Generate a beautiful, authentic, inspiring daily spiritual sloka or quote related to spiritual chanting and focus (specifically related to the chanting of ${chant === "any" ? "Hare Krishna or Lord Rama or Om Namo Bhagavate" : chant}).
Please provide:
1. The Sanskrit verse (in Devanagari script).
2. The English transliteration of the verse.
3. The exact book reference or stotram name (e.g. Bhagavad Gita 2.47, or Rama Raksha Stotram, etc.).
4. A clean English translation of the verse.
5. A serene English spiritual advice/explanation.
6. A beautiful Telugu translation of the verse (in native Telugu script).
7. A serene Telugu spiritual advice/explanation (in native Telugu script).
8. The original Sanskrit verse transliterated fully into Telugu script (so someone who only reads Telugu can read the Sanskrit verse directly in Telugu characters).
9. The original Sanskrit verse in standard English/Roman characters (English transliteration).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verse: {
              type: Type.STRING,
              description: "Sanskrit verse in Devanagari script"
            },
            transliteration: {
              type: Type.STRING,
              description: "English transliteration of the verse"
            },
            reference: {
              type: Type.STRING,
              description: "Exact book reference or stotram name"
            },
            verseTelugu: {
              type: Type.STRING,
              description: "The original Sanskrit verse written completely in Telugu script characters"
            },
            verseEnglish: {
              type: Type.STRING,
              description: "The original Sanskrit verse written completely in English/Roman script characters"
            },
            english: {
              type: Type.OBJECT,
              properties: {
                translation: {
                  type: Type.STRING,
                  description: "English translation of the verse"
                },
                explanation: {
                  type: Type.STRING,
                  description: "Serene English spiritual advice or explanation"
                }
              },
              required: ["translation", "explanation"]
            },
            telugu: {
              type: Type.OBJECT,
              properties: {
                translation: {
                  type: Type.STRING,
                  description: "Beautiful Telugu translation of the verse in native Telugu script"
                },
                explanation: {
                  type: Type.STRING,
                  description: "Serene Telugu spiritual advice or explanation in native Telugu script"
                }
              },
              required: ["translation", "explanation"]
            }
          },
          required: ["verse", "transliteration", "reference", "verseTelugu", "verseEnglish", "english", "telugu"]
        },
        temperature: 0.7,
      }
    });

    const data = JSON.parse(response.text || "{}");
    if (data.verse) {
      // Store in cache
      slokaCache.set(chant, { sloka: data, timestamp: Date.now() });
      return res.json({ success: true, isAi: true, sloka: data });
    } else {
      throw new Error("Invalid output format from Gemini");
    }
  } catch (error) {
    console.error("Gemini sloka generation failed, falling back:", error);
    
    // Set failure timestamp to trigger cooldown
    lastApiFailureTime = Date.now();

    // If we have a cached version, even if expired, use it over fallback in case of API failure
    if (cached) {
      return res.json({ success: true, isAi: true, sloka: cached.sloka });
    }

    // Otherwise, fallback to random local sloka based on category
    const filtered = fallbackSlokas.filter(s => {
      if (chant === "Hare Krishna" && s.reference.includes("Upanishad")) return true;
      if (chant === "Shree Rama" && s.reference.includes("Rama")) return true;
      if (chant === "Om Namo Bhagavate" && s.reference.includes("Gita")) return true;
      return false;
    });
    const selected = filtered.length > 0 ? filtered[Math.floor(Math.random() * filtered.length)] : fallbackSlokas[Math.floor(Math.random() * fallbackSlokas.length)];
    return res.json({ success: true, isAi: false, sloka: selected });
  }
});

// 2. Satsang Spiritual Q&A (Powered by Gemini with bilingual English/Telugu response)
app.post("/api/satsang/ask", async (req, res) => {
  const { question, lang, chantType } = req.body;

  if (!question || question.trim() === "") {
    return res.status(400).json({ error: "Question is required" });
  }

  const userLang = lang === "te" ? "Telugu" : "English";

  if (!ai) {
    // Elegant local fallback if no API key is provided
    let answer = "";
    if (lang === "te") {
      answer = `ధన్యవాదాలు! ప్రస్తుతం డివైన్ దర్శన్ సేవ ఆఫ్ లైన్ మోడ్ లో ఉంది. కానీ సాధన ఎప్పుడూ ఆగకూడదు. మీ ఆధ్యాత్మిక ప్రయాణంలో నామస్మరణను (జప సాధన) పెంచుకోండి. భగవద్గీతలో కృష్ణుడు చెప్పినట్లుగా, నిరంతర సాధన వల్ల మనస్సు నియంత్రణలోకి వస్తుంది. మీ ప్రశ్న: "${question}" కు భగవంతుని నామస్మరణయే సమాధానం. హరే కృష్ణ!`;
    } else {
      answer = `Thank you for your sincere inquiry! Currently, Divine Darshan service is operating in offline fallback mode. However, spiritual practice must never stop. Keep chanting and focusing on the sound vibration. As Lord Krishna advises in the Gita, through constant practice and detachment, the mind can be focused. Your question "${question}" points to the ultimate goal of finding peace—which is achieved through chanting!`;
    }
    return res.json({ success: true, isAi: false, answer });
  }

  try {
    const systemInstruction = `You are a serene, highly compassionate spiritual guide (Satsang guru) inside the "Divine Darshan" Japa & spirituality app.
The user is currently chanting: ${chantType || "Hare Krishna"}.
Your goal is to answer their spiritual question with profound, uplifting wisdom from sacred scriptures like the Bhagavad Gita, Ramayana, Upanishads, and teachings of saintly people.
Keep your answer serene, highly authentic, encouraging, easy to read, and structured into 2-3 short, clean paragraphs.
Avoid any modern buzzwords, technical jargon, or clinical tones. Speak with warm compassion.
Crucial: You must respond in the language requested by the user: ${userLang}.
If the language is Telugu, write in beautiful, elegant, gramatically correct native Telugu script.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Spiritual Question: ${question}\nRespond beautifully in ${userLang}.`,
      config: {
        systemInstruction,
        temperature: 0.6,
      }
    });

    return res.json({ success: true, isAi: true, answer: response.text });
  } catch (error) {
    console.error("Gemini Satsang Q&A failed:", error);
    let errorAnswer = "";
    if (lang === "te") {
      errorAnswer = "క్షమించాలి, ప్రస్తుతం సేవ తాత్కాలికంగా అందుబాటులో లేదు. దయచేసి కాసేపటి తర్వాత మళ్ళీ ప్రయత్నించండి. అంతవరకు హరినామ జపము చేస్తూ ప్రశాంతంగా ఉండండి.";
    } else {
      errorAnswer = "We apologize, but the connection is currently weak. Please keep focusing on your chanting and try asking again in a moment.";
    }
    return res.json({ success: true, isAi: false, answer: errorAnswer });
  }
});

// 3. Japa History Durable Persistence Endpoints

// Get Japa History
app.get("/api/history", (req, res) => {
  try {
    if (!fs.existsSync(HISTORY_FILE)) {
      return res.json([]);
    }
    const data = fs.readFileSync(HISTORY_FILE, "utf8");
    return res.json(JSON.parse(data));
  } catch (error) {
    console.error("Failed to read Japa history:", error);
    return res.status(500).json({ error: "Failed to read Japa history" });
  }
});

// Save Japa Session
app.post("/api/history", (req, res) => {
  try {
    const { chantType, count, malas, durationSeconds, note } = req.body;

    if (count === undefined || durationSeconds === undefined) {
      return res.status(400).json({ error: "Count and duration are required" });
    }

    let historyList: any[] = [];
    if (fs.existsSync(HISTORY_FILE)) {
      const fileData = fs.readFileSync(HISTORY_FILE, "utf8");
      historyList = JSON.parse(fileData);
    }

    const newRecord = {
      id: "japa-" + Date.now(),
      date: new Date().toISOString().split('T')[0],
      chantType: chantType || "Hare Krishna",
      count,
      malas: malas || Math.floor(count / 108),
      durationSeconds,
      note: note || ""
    };

    historyList.unshift(newRecord); // Add to beginning of history list

    // Keep it optimized, say max 100 entries
    if (historyList.length > 100) {
      historyList = historyList.slice(0, 100);
    }

    fs.writeFileSync(HISTORY_FILE, JSON.stringify(historyList, null, 2), "utf8");
    return res.json({ success: true, record: newRecord });
  } catch (error) {
    console.error("Failed to save Japa history:", error);
    return res.status(500).json({ error: "Failed to save Japa history" });
  }
});

// Clear Japa History
app.post("/api/history/clear", (req, res) => {
  try {
    fs.writeFileSync(HISTORY_FILE, JSON.stringify([], null, 2), "utf8");
    return res.json({ success: true });
  } catch (error) {
    console.error("Failed to clear Japa history:", error);
    return res.status(500).json({ error: "Failed to clear Japa history" });
  }
});

// Vite Middleware & static file serving configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for other URLs in Express
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
