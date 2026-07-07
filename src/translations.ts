export type Language = "en" | "te";

export interface TranslationDictionary {
  appName: string;
  appSubtitle: string;
  tabs: {
    home: string;
    satsang: string;
    japa: string;
    history: string;
    settings: string;
  };
  japa: {
    dailyGoal: string;
    malaCount: string;
    tapToChant: string;
    chantLabel: string;
    reset: string;
    sound: string;
    notes: string;
    sessionTime: string;
    totalJapa: string;
    saveSession: string;
    sessionSaved: string;
    writeNotePlaceholder: string;
    addNote: string;
    close: string;
    noNotes: string;
    beadsLabel: string;
  };
  home: {
    welcome: string;
    greetings: string;
    slokaOfTheDay: string;
    viewInSanskrit: string;
    translation: string;
    explanation: string;
    quickStart: string;
    startChanting: string;
    activeGoal: string;
    readyPrompt: string;
  };
  satsang: {
    title: string;
    subtitle: string;
    askPlaceholder: string;
    askButton: string;
    presetHeading: string;
    presets: string[];
    waiting: string;
    gurujiSpeaking: string;
    errorText: string;
    disclaimer: string;
  };
  history: {
    title: string;
    subtitle: string;
    weeklyProgress: string;
    logsTitle: string;
    noHistory: string;
    minutes: string;
    seconds: string;
    beads: string;
    malas: string;
    totalActiveDays: string;
    avgSessionTime: string;
    clearHistoryBtn: string;
    confirmClear: string;
    cancel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageHeading: string;
    goalsHeading: string;
    targetCount: string;
    soundHeading: string;
    tibetanBowl: string;
    templeBell: string;
    none: string;
    savedMsg: string;
    attribution: string;
    devTitle: string;
    version: string;
  };
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    appName: "Divine Darshan",
    appSubtitle: "Your Chanting & Spiritual Companion",
    tabs: {
      home: "Home",
      satsang: "Satsang",
      japa: "Japa",
      history: "History",
      settings: "Settings",
    },
    japa: {
      dailyGoal: "Daily Goal",
      malaCount: "MALA COUNT",
      tapToChant: "Tap to Chant",
      chantLabel: "Chant",
      reset: "Reset",
      sound: "Sound",
      notes: "Notes",
      sessionTime: "Session Time",
      totalJapa: "Total Japa",
      saveSession: "Save Session",
      sessionSaved: "Chanting session saved securely!",
      writeNotePlaceholder: "Write your spiritual notes, prayers, or realizations here...",
      addNote: "Save Session Notes",
      close: "Close",
      noNotes: "No notes added for this session yet.",
      beadsLabel: "Bead",
    },
    home: {
      welcome: "Welcome to Divine Darshan",
      greetings: "May your heart be filled with peace and transcendental energy today.",
      slokaOfTheDay: "Daily Darshan Sloka",
      viewInSanskrit: "Sanskrit Verse",
      translation: "Translation",
      explanation: "Realization",
      quickStart: "Quick Start Chanting",
      startChanting: "Begin Japa Chanting",
      activeGoal: "Active Goal",
      readyPrompt: "Ready to focus your mind? Select a chant and enter the sacred space of Japa.",
    },
    satsang: {
      title: "Spiritual Satsang",
      subtitle: "Ask Guruji spiritual questions in English or Telugu",
      askPlaceholder: "Ask anything about Bhagavad Gita, the power of chanting, or peaceful living...",
      askButton: "Ask Guruji",
      presetHeading: "Recommended Spiritual Topics",
      presets: [
        "What is the spiritual significance of chanting the Hare Krishna Maha Mantra?",
        "How can I control my restless mind during Japa meditation?",
        "What does the Bhagavad Gita say about dealing with anxiety and daily stress?",
        "Why is Rama's name called the source of absolute peace?"
      ],
      waiting: "Consulting sacred scriptures... Please meditate on your breath.",
      gurujiSpeaking: "Guruji Shares Wisdom",
      errorText: "Failed to connect. Please check your network or try again.",
      disclaimer: "Answers are derived from spiritual scriptures and powered by server-side Gemini AI."
    },
    history: {
      title: "Chanting History",
      subtitle: "Track your Japa consistency and daily logs",
      weeklyProgress: "Weekly Progress Chart",
      logsTitle: "Sadhana Activity Logs",
      noHistory: "No chanting sessions logged yet. Begin your Japa in the Japa tab!",
      minutes: "m",
      seconds: "s",
      beads: "beads",
      malas: "malas",
      totalActiveDays: "Active Days",
      avgSessionTime: "Avg. Session",
      clearHistoryBtn: "Clear SADHANA History",
      confirmClear: "Are you sure you want to delete all chanting logs? This action is permanent.",
      cancel: "Cancel"
    },
    settings: {
      title: "Sadhana Settings",
      subtitle: "Personalize your spiritual experience",
      languageHeading: "Application Language",
      goalsHeading: "Daily Goal Configuration",
      targetCount: "Beads Target (e.g. 108 is 1 Mala)",
      soundHeading: "Chanting Click Sound Style",
      tibetanBowl: "Tibetan Singing Bowl",
      templeBell: "Sacred Temple Bell",
      none: "Silent Mode (None)",
      savedMsg: "Settings saved successfully!",
      attribution: "May peace prevail in all worlds.",
      devTitle: "Divine Sadhana Portal",
      version: "v1.2.0"
    }
  },
  te: {
    appName: "డివైన్ దర్శన్",
    appSubtitle: "మీ జప మరియు ఆధ్యాత్మిక తోడు",
    tabs: {
      home: "హోమ్",
      satsang: "సత్సంగం",
      japa: "జపం",
      history: "చరిత్ర",
      settings: "సెట్టింగ్స్",
    },
    japa: {
      dailyGoal: "రోజువారీ లక్ష్యం",
      malaCount: "మంత్ర జప సంఖ్య",
      tapToChant: "జపించడానికి నొక్కండి",
      chantLabel: "మంత్రం",
      reset: "రీసెట్",
      sound: "శబ్దం",
      notes: "గమనికలు",
      sessionTime: "సెషన్ సమయం",
      totalJapa: "మొత్తం జపం",
      saveSession: "సెషన్ సేవ్ చేయి",
      sessionSaved: "జప సాధన విజయవంతంగా భద్రపరచబడింది!",
      writeNotePlaceholder: "మీ ఆధ్యాత్మిక అనుభూతులు, ప్రార్థనలు లేదా గమనికలను ఇక్కడ రాయండి...",
      addNote: "సెషన్ గమనికలను సేవ్ చేయి",
      close: "మూసివేయి",
      noNotes: "ఈ సెషన్ లో ఇంకా ఎటువంటి గమనికలు జోడించబడలేదు.",
      beadsLabel: "పూస",
    },
    home: {
      welcome: "డివైన్ దర్శన్‌కు స్వాగతం",
      greetings: "ఈ రోజు మీ హృదయం ప్రశాంతతతో మరియు ఆధ్యాత్మిక శక్తితో నిండిపోవాలని ఆశిస్తున్నాము.",
      slokaOfTheDay: "నేటి దైవిక శ్లోకం",
      viewInSanskrit: "సంస్కృత శ్లోకం",
      translation: "అనువాదం",
      explanation: "ఆధ్యాత్మిక భావన",
      quickStart: "త్వరిత జప సాధన",
      startChanting: "జపం ప్రారంభించండి",
      activeGoal: "ప్రస్తుత లక్ష్యం",
      readyPrompt: "మీ మనస్సును ఏకాగ్రతతో ఉంచడానికి సిద్ధంగా ఉన్నారా? ఒక మంత్రాన్ని ఎంచుకుని, పవిత్రమైన జప సాధనలోకి ప్రవేశించండి.",
    },
    satsang: {
      title: "ఆధ్యాత్మిక సత్సంగం",
      subtitle: "ఆధ్యాత్మిక సందేహాలను గురూజీని అడిగి తెలుసుకోండి",
      askPlaceholder: "భగవద్గీత, నామస్మరణ విశిష్టత లేదా మనశ్శాంతి గూర్చి ఏదైనా అడగండి...",
      askButton: "గురూజీని అడగండి",
      presetHeading: "సిఫార్సు చేయబడిన ఆధ్యాత్మిక అంశాలు",
      presets: [
        "హరే కృష్ణ మహా మంత్ర జపం యొక్క ఆధ్యాత్మిక ప్రాముఖ్యత ఏమిటి?",
        "జప ధ్యానం సమయంలో చంచలమైన మనస్సును ఎలా నియంత్రించాలి?",
        "ఆందోళన మరియు రోజువారీ ఒత్తిడిని ఎదుర్కోవడం గురించి భగవద్గీత ఏమి చెబుతోంది?",
        "శ్రీరామ నామాన్ని సంపూర్ణ శాంతికి మూలం అని ఎందుకు అంటారు?"
      ],
      waiting: "పవిత్ర గ్రంథాలను పరిశీలిస్తున్నారు... దయచేసి శ్వాసపై ధ్యాస ఉంచండి.",
      gurujiSpeaking: "గురూజీ ఆధ్యాత్మిక ప్రబోధం",
      errorText: "కనెక్షన్ విఫలమైంది. దయచేసి మళ్ళీ ప్రయత్నించండి.",
      disclaimer: "సమాధానాలు పవిత్ర గ్రంథాల నుండి సేకరించి, జెమిని AI (Gemini AI) సాయంతో అందించబడుతున్నాయి."
    },
    history: {
      title: "జప సాధన చరిత్ర",
      subtitle: "మీ జప పురోగతిని మరియు రోజువారీ లాగ్‌లను ట్రాక్ చేయండి",
      weeklyProgress: "వారపు సాధన పురోగతి",
      logsTitle: "సాధన కార్యాచరణ లాగ్‌లు",
      noHistory: "ఇంకా ఎటువంటి జపాలు నమోదు కాలేదు. జప ట్యాబ్‌లో మీ సాధనను ప్రారంభించండి!",
      minutes: "ని",
      seconds: "సె",
      beads: "పూసలు",
      malas: "మాలలు",
      totalActiveDays: "క్రియాశీల రోజులు",
      avgSessionTime: "సగటు సెషన్ సమయం",
      clearHistoryBtn: "సాధన చరిత్రను తుడిచివేయి",
      confirmClear: "మీరు నిజంగానే చరిత్రను తుడిచివేయాలనుకుంటున్నారా? ఈ ప్రక్రియను వెనక్కి తీసుకోలేము.",
      cancel: "రద్దు చేయి"
    },
    settings: {
      title: "సాధన అమరికలు",
      subtitle: "మీ ఆధ్యాత్మిక అనుభవాన్ని వ్యక్తిగతీకరించుకోండి",
      languageHeading: "అప్లికేషన్ భాష",
      goalsHeading: "రోజువారీ లక్ష్యం అమరిక",
      targetCount: "పూసల లక్ష్యం (ఉదా: 108 పూసలు = 1 మాల)",
      soundHeading: "జప క్లిక్ శబ్ద శైలి",
      tibetanBowl: "టిబెటన్ సింగింగ్ బౌల్",
      templeBell: "పవిత్ర ఆలయ గంట",
      none: "నిశ్శబ్ద మోడ్ (శబ్దం లేదు)",
      savedMsg: "అమరికలు విజయవంతంగా సేవ్ చేయబడ్డాయి!",
      attribution: "లోకాః సమస్తాః సుఖినోభవంతు.",
      devTitle: "దైవీక సాధన పోర్టల్",
      version: "v1.2.0"
    }
  }
};
