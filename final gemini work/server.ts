import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

// Initialize express app
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: "15mb" })); // Increase limit for high-res images

// Guarded Supabase integration
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
let supabaseClient: any = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("Supabase Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Supabase client:", err);
  }
} else {
  console.log("Supabase credentials not fully configured. Falling back to clean serverless query caching.");
}

// Guarded Gemini API integration with modern SDK guidelines
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
let ai: any = null;

if (GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI Client:", err);
  }
} else {
  console.log("GEMINI_API_KEY missing. AI features will fallback to client heuristics smoothly.");
}

// Preloaded Ghanaian & Global Car Listings Dataset with real GHS pricing structures & trends
let initialListings = [
  {
    id: "car-kantanka-mensah",
    make: "Kantanka",
    model: "Mensah",
    year: 2022,
    price: 135000,
    mileage: 12000,
    location: "Accra",
    condition: "Brand New",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "2.0L assembled in GH",
    color: "Imperial Gold",
    images: [
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["Locally Assembled", "Reverse Warning Camera", "Infotainment Smart Android Screen", "Sunroof", "Premium Ghana Wood Trim"],
    sellerId: "seller-kantanka-hq",
    sellerName: "Kantanka Showroom Ghana",
    sellerPhone: "+233 24 412 3456",
    sellerType: "Kantanka Showroom",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 0,
      accidentHistory: "None",
      dvlaStatus: "Pending",
      customsCleared: "Not Required / Local",
      serviceHistory: "Full Digital",
      ghanaImportStatus: "Locally Manufactured (Kantanka)"
    },
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    views: 890,
    leadsCount: 42,
    saves: 110,
    priceTrend: [
      { date: "Mar", avgPrice: 140000 },
      { date: "Apr", avgPrice: 138000 },
      { date: "May", avgPrice: 135000 },
      { date: "Jun", avgPrice: 135000 }
    ]
  },
  {
    id: "car-kantanka-omama",
    make: "Kantanka",
    model: "Omama 4x4 Luxury",
    year: 2023,
    price: 210000,
    mileage: 8500,
    location: "Kumasi",
    condition: "Locally Used",
    fuelType: "Diesel",
    transmission: "Manual",
    engineSize: "2.4L Turbo Diesel",
    color: "Shadow Midnight Black",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["Heavy Duty Offroad Suspension", "Dual Cabin Cab", "Towing Equipment Block", "AC Climate Command", "Bluetooth Link-up"],
    sellerId: "seller-2",
    sellerName: "Kwesi Afriyie Motors",
    sellerPhone: "+233 20 891 7712",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 1,
      accidentHistory: "None",
      dvlaStatus: "Registered",
      customsCleared: "Not Required / Local",
      serviceHistory: "Regular Checks",
      ghanaImportStatus: "Locally Manufactured (Kantanka)"
    },
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    views: 1230,
    leadsCount: 65,
    saves: 232,
    priceTrend: [
      { date: "Mar", avgPrice: 215000 },
      { date: "Apr", avgPrice: 215000 },
      { date: "May", avgPrice: 210000 },
      { date: "Jun", avgPrice: 210000 }
    ]
  },
  {
    id: "car-toyota-corolla",
    make: "Toyota",
    model: "Corolla LE",
    year: 2018,
    price: 92000,
    mileage: 72000,
    location: "Accra",
    condition: "Foreign Used",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "1.8L VVTi",
    color: "Sleek Silver Metallic",
    images: [
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["Lane Keep Assist", "Excellent Fuel Rating (36MPG)", "Apple CarPlay / Android Auto", "Accra Tema Port Cleared"],
    sellerId: "seller-3",
    sellerName: "Tema Harbour Auto Direct",
    sellerPhone: "+233 24 555 1290",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 1,
      accidentHistory: "None",
      dvlaStatus: "Unregistered (DV/DP)",
      customsCleared: "Cleared",
      serviceHistory: "Full Digital",
      ghanaImportStatus: "Foreign Used (Cleared)"
    },
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    views: 2450,
    leadsCount: 198,
    saves: 420,
    priceTrend: [
      { date: "Mar", avgPrice: 96000 },
      { date: "Apr", avgPrice: 95000 },
      { date: "May", avgPrice: 93500 },
      { date: "Jun", avgPrice: 92000 }
    ]
  },
  {
    id: "car-toyota-tacoma",
    make: "Toyota",
    model: "Tacoma TRD Sport",
    year: 2020,
    price: 385000,
    mileage: 45000,
    location: "Tema",
    condition: "Foreign Used",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "3.5L V6",
    color: "Desert Sand Tan",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542343633-ce3256f2183e?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["4WD Crawl Control", "Bed Power Outlet", "Adaptive Cruise Radar", "3-Inch Lift Kit Installed"],
    sellerId: "seller-3",
    sellerName: "Tema Harbour Auto Direct",
    sellerPhone: "+233 24 555 1290",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 2,
      accidentHistory: "Minor",
      dvlaStatus: "Registered",
      customsCleared: "Cleared",
      serviceHistory: "Partial",
      ghanaImportStatus: "Foreign Used (Cleared)"
    },
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    views: 1840,
    leadsCount: 52,
    saves: 189,
    priceTrend: [
      { date: "Mar", avgPrice: 395000 },
      { date: "Apr", avgPrice: 390000 },
      { date: "May", avgPrice: 385000 },
      { date: "Jun", avgPrice: 385000 }
    ]
  },
  {
    id: "car-mercedes-c300",
    make: "Mercedes-Benz",
    model: "C300 4Matic AMG Line",
    year: 2019,
    price: 240000,
    mileage: 58000,
    location: "Takoradi",
    condition: "Foreign Used",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "2.0L Turbo Inline-4",
    color: "Selenite Metallic Grey",
    images: [
      "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["Panoranamic Moonroof", "Burmester Surrounding System", "Active Brake Assist", "Ambient Interior Lighting 64 Colors"],
    sellerId: "seller-4",
    sellerName: "Atlantic View Garages",
    sellerPhone: "+233 55 999 1102",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 1,
      accidentHistory: "None",
      dvlaStatus: "Registered",
      customsCleared: "Cleared",
      serviceHistory: "Full Digital",
      ghanaImportStatus: "Foreign Used (Cleared)"
    },
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    views: 3120,
    leadsCount: 89,
    saves: 340,
    priceTrend: [
      { date: "Mar", avgPrice: 250000 },
      { date: "Apr", avgPrice: 244000 },
      { date: "May", avgPrice: 240000 },
      { date: "Jun", avgPrice: 240000 }
    ]
  },
  {
    id: "car-hyundai-elantra",
    make: "Hyundai",
    model: "Elantra Eco SE",
    year: 2017,
    price: 84000,
    mileage: 82000,
    location: "Accra",
    condition: "Locally Used",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "1.4L Turbo Eco",
    color: "Polar White",
    images: [
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["Top Fuel Efficiency (38 MPG)", "Touch Infotainment", "Reversing Camera Safety Lines", "DVLA Custom Number Plates"],
    sellerId: "seller-5",
    sellerName: "Yao Boateng Auto Solutions",
    sellerPhone: "+233 26 123 4567",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 2,
      accidentHistory: "Minor",
      dvlaStatus: "Registered",
      customsCleared: "Cleared",
      serviceHistory: "Regular Checks",
      ghanaImportStatus: "Locally Used / Registered"
    },
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    views: 1980,
    leadsCount: 145,
    saves: 280,
    priceTrend: [
      { date: "Mar", avgPrice: 88000 },
      { date: "Apr", avgPrice: 86000 },
      { date: "May", avgPrice: 84000 },
      { date: "Jun", avgPrice: 84000 }
    ]
  },
  {
    id: "car-kia-sportage",
    make: "Kia",
    model: "Sportage EX AWD",
    year: 2018,
    price: 115000,
    mileage: 64000,
    location: "Cape Coast",
    condition: "Foreign Used",
    fuelType: "Petrol",
    transmission: "Automatic",
    engineSize: "2.4L GDI Engine",
    color: "Crimson Red Pearl",
    images: [
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=50"
    ],
    features: ["All-Wheel Drive", "Heated Leather Seats", "Smart Key Push Button Start", "Dual AC Controls"],
    sellerId: "seller-6",
    sellerName: "Cape Coast Auto Mart",
    sellerPhone: "+233 24 777 9900",
    sellerType: "Dealer",
    historyReport: {
      mileageValidation: "Verified",
      previousOwners: 1,
      accidentHistory: "None",
      dvlaStatus: "Registered",
      customsCleared: "Cleared",
      serviceHistory: "Regular Checks",
      ghanaImportStatus: "Foreign Used (Cleared)"
    },
    createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    views: 1450,
    leadsCount: 72,
    saves: 160,
    priceTrend: [
      { date: "Mar", avgPrice: 120000 },
      { date: "Apr", avgPrice: 118000 },
      { date: "May", avgPrice: 115000 },
      { date: "Jun", avgPrice: 115000 }
    ]
  }
];

// Memory Data Storage fallback if Supabase integration is idle (to guarantee immediate execution without error triggers)
let databaseListings = [...initialListings];
let chatChannels: any[] = [];
let appNotifications: any[] = [
  {
    id: "notif-wel",
    userId: "currentUser",
    title: "Welcome to Automart Ghana! 🇬🇭",
    message: "Browse Ghanaian-assembled vehicles like Kantanka and track real-time GHS prices. Enjoy AI-powered search!",
    type: "system",
    createdAt: new Date().toISOString(),
    read: false
  }
];

// Helper to query and cache rows cleanly
async function syncDatabase() {
  if (supabaseClient) {
    try {
      // In a real staging setup, fetch columns from 'listings'
      const { data, error } = await supabaseClient.from("automart_listings").select("*");
      if (!error && data && data.length > 0) {
        databaseListings = data;
        console.log("Cached listings from Supabase tables successfully.");
      }
    } catch (e) {
      console.log("Supabase table error callback handled safely.");
    }
  }
}

// Perform safe fetch check
syncDatabase();

// API Endpoints

// 1. Supabase Status Check and diagnostic payload returning server info
app.get("/api/config-status", (req, res) => {
  res.json({
    supabaseConfigured: !!supabaseClient,
    geminiConfigured: !!ai,
    hasPaidKey: false,
    environmentCountry: "Ghana",
    currency: "GHS",
    platform: "AI Studio Standalone Cloud Run Containers Node Server"
  });
});

// 2. Query/Manage Current Car Listings
app.get("/api/listings", async (req, res) => {
  await syncDatabase();
  res.json(databaseListings);
});

// Create new listings safely, support compressed attachments up to 15MB
app.post("/api/listings", async (req, res) => {
  const newCar = req.body;
  
  // Format listing default values
  newCar.id = newCar.id || `car-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  newCar.createdAt = newCar.createdAt || new Date().toISOString();
  newCar.views = newCar.views || 0;
  newCar.leadsCount = newCar.leadsCount || 0;
  newCar.saves = newCar.saves || 0;
  newCar.priceTrend = newCar.priceTrend || [
    { date: "AprGHS", avgPrice: newCar.price },
    { date: "MayGHS", avgPrice: newCar.price },
    { date: "JunGHS", avgPrice: newCar.price }
  ];

  // Try to push to Supabase if configured, otherwise fallback to serverless cache
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("automart_listings")
        .insert([newCar])
        .select();
      if (!error && data && data.length > 0) {
        databaseListings.unshift(data[0]);
        // Also trigger real-time notification
        appNotifications.unshift({
          id: `notif-${Date.now()}`,
          userId: "currentUser",
          title: `New Listing: ${newCar.make} ${newCar.model}`,
          message: `A magnificent ${newCar.year} model in ${newCar.location} just uploaded for GH₵${newCar.price.toLocaleString()}!`,
          type: "listing",
          createdAt: new Date().toISOString(),
          read: false,
          listingId: newCar.id
        });
        return res.status(201).json(data[0]);
      }
    } catch (err) {
      console.error("Supabase insert error, falling back to local database container:", err);
    }
  }

  databaseListings.unshift(newCar);
  
  // Broadcast local mock real-time notification
  appNotifications.unshift({
    id: `notif-${Date.now()}`,
    userId: "currentUser",
    title: `New Listing: ${newCar.make} ${newCar.model}`,
    message: `A localized ${newCar.year} model in ${newCar.location} is just available for GH₵${newCar.price.toLocaleString()}!`,
    type: "listing",
    createdAt: new Date().toISOString(),
    read: false,
    listingId: newCar.id
  });

  res.status(201).json(newCar);
});

// Get single listing with metric counting
app.get("/api/listings/:id", (req, res) => {
  const car = databaseListings.find(x => x.id === req.params.id);
  if (car) {
    car.views += 1; // Increment local view counter metric
    res.json(car);
  } else {
    res.status(404).json({ error: "Listing not found" });
  }
});

// Update listing stats
app.post("/api/listings/:id/lead", (req, res) => {
  const car = databaseListings.find(x => x.id === req.params.id);
  if (car) {
    car.leadsCount += 1;
    res.json({ success: true, leadsCount: car.leadsCount });
  } else {
    res.status(404).json({ error: "Listing not found" });
  }
});

// Handle listings saving interaction mechanics
app.post("/api/listings/:id/save", (req, res) => {
  const car = databaseListings.find(x => x.id === req.params.id);
  if (car) {
    const isAdding = req.body.save !== false;
    car.saves += isAdding ? 1 : -1;
    if (car.saves < 0) car.saves = 0;
    res.json({ success: true, saves: car.saves });
  } else {
    res.status(404).json({ error: "Listing not found" });
  }
});

// AI Search Grounded Filter Endpoint using Google GenAI SDK
app.post("/api/search-ai", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Query prompt is required." });
  }

  // Fallback heuristic if Gemini Client is not initialized due to missing key
  if (!ai) {
    const lower = prompt.toLowerCase();
    let matchedIdList: string[] = [];
    let commentary = "Automart Heuristic Engine: Please supply an API key in secrets to enable Gemini Deep Semantic Search. Showing keyword matches for your phrase.";
    
    // Simple mock heuristic scanner
    if (lower.includes("kantanka")) {
      matchedIdList = databaseListings.filter(c => c.make.toLowerCase() === "kantanka").map(c => c.id);
      commentary = "Detected search keyword 'Kantanka'. We matched Ghana's celebrated locally assembled high-clearance automobiles built for tough road environments!";
    } else if (lower.includes("toyota") || lower.includes("corolla") || lower.includes("taxi") || lower.includes("bolt")) {
      matchedIdList = databaseListings.filter(c => c.make.toLowerCase() === "toyota" || c.model.toLowerCase().includes("elantra")).map(c => c.id);
      commentary = "Found fuel-efficient commuter models perfect for Accra/Kumasi daily transport or ride-hailing contracts.";
    } else if (lower.includes("pickup") || lower.includes("truck") || lower.includes("4x4")) {
      matchedIdList = databaseListings.filter(c => c.model.includes("Omama") || c.model.includes("Tacoma")).map(c => c.id);
      commentary = "Filtered utility 4x4 cabins capable of moving loads across unpaved roads in industrial zones.";
    } else {
      matchedIdList = databaseListings.slice(0, 3).map(c => c.id);
    }

    return res.json({
      recommendations: matchedIdList,
      extractedFilters: {
        make: lower.includes("kantanka") ? "Kantanka" : lower.includes("toyota") ? "Toyota" : undefined,
        location: lower.includes("accra") ? "Accra" : lower.includes("kumasi") ? "Kumasi" : undefined,
        maxPriceGHS: lower.includes("100,000") || lower.includes("100k") ? 100000 : undefined
      },
      commentary: commentary,
      timestamp: new Date().toISOString()
    });
  }

  try {
    // Collect quick database summaries to feed context securely without overloading token bounds
    const listingSummaries = databaseListings.map(c => ({
      id: c.id,
      make: c.make,
      model: c.model,
      year: c.year,
      price: c.price,
      mileage: c.mileage,
      location: c.location,
      condition: c.condition,
      fuelType: c.fuelType,
      transmission: c.transmission,
      engineSize: c.engineSize
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the Automart AI Car Matching Expert in Accra, Ghana.
Your job is to read the user's search query, and decide which vehicles in our catalog would suit them best, matching Accra city driving needs, budgets in Ghanaian Cedis (GHS), fuel economy requirements, or unpaved regional route toughness.

User Query: "${prompt}"

Available Vehicles Catalog:
${JSON.stringify(listingSummaries, null, 2)}

Respond with a strictly valid JSON object matching this structure:
{
  "recommendations": ["id1", "id2"], // Exactly which IDs match, ordered by suitability rank
  "extractedFilters": {
    "make": "string or null", // e.g. "Toyota", "Kantanka", null
    "location": "string or null", // Accra, Kumasi, Cape Coast etc
    "maxPriceGHS": number or null
  },
  "commentary": "Explain in 3 warm, helpful sentences why you recommended these specific models, mentioning how they fit Ghanaian road context (e.g. Tema harbor clearing fee, heavy rains, high fuel prices, Accra traffic, or Kantanka local parts availability)."
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of matching vehicle ID keys in order of suitability"
            },
            extractedFilters: {
              type: Type.OBJECT,
              properties: {
                make: { type: Type.STRING },
                location: { type: Type.STRING },
                maxPriceGHS: { type: Type.NUMBER }
              }
            },
            commentary: {
              type: Type.STRING,
              description: "Three tailored matching advisory remarks with local context"
            }
          },
          required: ["recommendations", "commentary"]
        }
      }
    });

    const parsedResponse = JSON.parse(response.text.trim());
    return res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini AI Search Filter Error:", error);
    res.status(500).json({ error: "Failed to generate AI query mapping results.", details: error.message });
  }
});

// 3. User Notification Routes
app.get("/api/notifications", (req, res) => {
  res.json(appNotifications);
});

app.post("/api/notifications/mark-read", (req, res) => {
  appNotifications.forEach(n => {
    n.read = true;
  });
  res.json({ success: true });
});

// 4. Chat buyer-seller communication channel endpoints
app.get("/api/chat/channels", (req, res) => {
  res.json(chatChannels);
});

app.post("/api/chat/send", (req, res) => {
  const { listingId, text, senderId, senderName } = req.body;
  
  if (!listingId || !text) {
    return res.status(400).json({ error: "listingId and text message are required" });
  }

  const car = databaseListings.find(x => x.id === listingId);
  if (!car) {
    return res.status(404).json({ error: "Reference vehicle listing not found" });
  }

  // Find or create channel
  let channel = chatChannels.find(c => c.listingId === listingId && c.buyerId === "currentUser");
  
  if (!channel) {
    channel = {
      id: `channel-${Date.now()}`,
      listingId: car.id,
      listingModel: `${car.make} ${car.model}`,
      listingPrice: car.price,
      listingImage: car.images[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80",
      buyerId: "currentUser",
      buyerName: "You (Active Buyer)",
      sellerId: car.sellerId,
      sellerName: car.sellerName,
      messages: [],
      updatedAt: new Date().toISOString()
    };
    chatChannels.unshift(channel);
  }

  const customerMsg = {
    id: `msg-${Date.now()}`,
    senderId: senderId || "currentUser",
    senderName: senderName || "You",
    text: text,
    timestamp: new Date().toISOString()
  };

  channel.messages.push(customerMsg);
  channel.updatedAt = new Date().toISOString();

  // If message from current user, queue a realistic mock seller reply
  if (customerMsg.senderId === "currentUser") {
    setTimeout(() => {
      // Simulate real seller reply with local context!
      const sellerReplies = [
        "Hello my brother/sister! Yes, the car is still available. You can view it near the Tema Motorway round-about. When would you like us to schedule DVLA verification?",
        "Good day! The GHS pricing is slightly negotiable, customs are completely cleared at the Tema port. Standard service logs are fully loaded too.",
        "Yes, the Kantanka vehicle parts are easily obtainable here in Accra and Omama diesel maintenance has been stellar. Feel free to come try a test drive!",
        "Thanks for the offer, please ping me on phone so we inspect and handle registration plate registration together. DV Plate is active.",
        "Greeting from Kumasi! The engine of the Toyota LE runs very clean, fuel rating is ideal for Accra/Kumasi trips."
      ];
      
      const randomReply = sellerReplies[Math.floor(Math.random() * sellerReplies.length)];
      
      const replyMsg = {
        id: `msg-${Date.now() + 10}`,
        senderId: car.sellerId,
        senderName: car.sellerName,
        text: randomReply,
        timestamp: new Date().toISOString()
      };

      channel.messages.push(replyMsg);
      channel.updatedAt = new Date().toISOString();

      appNotifications.unshift({
        id: `notif-${Date.now()}`,
        userId: "currentUser",
        title: `Message from ${car.sellerName}`,
        message: `Reply on ${car.make} ${car.model}: "${randomReply.substring(0, 45)}..."`,
        type: "chat",
        createdAt: new Date().toISOString(),
        read: false,
        listingId: car.id
      });
    }, 1500);
  }

  res.status(200).json(channel);
});

// Configure Vite middleware or production build output mapping
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Automart Ghana Server running on port ${PORT}`);
  });
}

setupServer();
