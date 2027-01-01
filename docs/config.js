/* Where the AI try-on runs. Use ONE of these.
   space = the Hugging Face Space (Gradio) that edits the photo with AI. This is the one used by try-on.html.
   api   = base URL of the FastAPI backend (backend/main.py or felo_server.py), for example "https://your-server.example.com".
   If neither can be reached, the page shows a quick preview made on the customer's device instead. */
window.NAKSHATRA_TRYON = {
  space: "",   // OmniTry Space was not reachable in testing, so it is switched off. Set to "Kunbyte/OmniTry" to try it again.
  //   // free Hugging Face Space (OmniTry, try-on for rings/earrings/bracelets/necklaces). Shared free GPU: it can be busy; then the on-device version is shown.
  spaceKind: "omnitry",
  api: "",
  geminiKey: "",            // paste a free Google Gemini API key here (aistudio.google.com/apikey), then restrict it to this website's address
  geminiModel: "gemini-2.5-flash-image",
  provider: "hf",   // "pollinations" (free, no sign-in) or "puter". Only used when puter is true.
  pollModels: ["klein", "kontext", "gptimage"],   // free edit models, tried in this order
  pollKey: "",
  hfSpaces: ["prithivMLmods/Flux.2-Klein-Edit-Ultra-Fast", "mcp-tools/FLUX.1-Kontext-Dev"],   // free Hugging Face Spaces, tried in this order
  hfToken: "",
  puter: true,              // Puter.js: customer taps "Photoreal AI", signs in with a free Puter account (their own AI allowance is used, the shop pays nothing). The result polishes the on-device ring; if it fails the on-device result stays.
  dailyLimit: 12,           // photoreal AI tries per customer (per browser) per day
  puterModels: ["openai/gpt-image-2.5-flare", "google/gemini-3.1-flash-lite-image"],   // cheapest first: ~$0.006 per image, then ~$0.034. The first one that works is used.
  puterModel: "google/gemini-3.1-flash-lite-image",
  finish: 0.6, detailKeep: 0.75, seamFloor: 0.7, seamKeep: 0.55, sparkKeep: 1.0, smoothMm: 0.25, toneK: 0.92,   // on-device metal look: bright silver, stones keep their detail
  useAI: false   // (the customer ticks "Photoreal AI" to use it)  // true = try the free AI service first (real fitting, shadow and light), and fall back to the on-device placement if it is busy or not reachable. false = on-device placement only.
};

/* Shop details shown on the website. Edit here. */
window.NAKSHATRA_STORE = {
  name: "Nakshatra Jewellers",
  address: "Shop No.3, Manmohan Residency, Gangadham - Shatrunjay Rd, near Shantinagar/Chordiya Residency, Anand Tirth Nagar, Kondhwa Budruk, Pune, Maharashtra 411048",
  phoneShow: "080872 78272",
  phoneTel: "+918087278272",
  whatsapp: "918087278272",
  hours: "Open daily · call to confirm timings",
  mapQuery: "Nakshatra Jewellers Manmohan Residency Kondhwa Budruk Pune 411048"
};
