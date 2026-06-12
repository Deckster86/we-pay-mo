import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set higher request body limit to support base64 encoded photo uploads cleanly
  app.use(express.json({ limit: "25mb" }));

  // Ensure listings folder and persistence file exist
  const DATA_DIR = path.join(process.cwd(), "data");
  const DATA_FILE = path.join(DATA_DIR, "listings.json");
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    // Generate helpful South African initial mock listings to make the dashboard feel alive immediately
    const initialListings = [
      {
        id: "mock-1",
        vehicle_type: "Bakkie / LDV",
        make: "Toyota",
        model: "Hilux 2.8GD-6 Raider Double Cab",
        year: "2021",
        mileage: "54000",
        transmission: "Automatic",
        colour: "Polar White",
        asking_price: "565000",
        vehicle_condition: "Excellent condition. Full agents service history. Extras include lockable roller-shutter lid, side steps, and towbar.",
        seller_name: "Johannes Botha",
        seller_phone: "0823456789",
        email: "johannes.b@gmail.com",
        province: "Gauteng",
        city: "Pretoria",
        contact_preference: "WhatsApp",
        additional_info: "Single owner vehicle. Tyres replaced 5,000km ago. Roadworthy certificate already available.",
        vehicle_photos: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800",
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "mock-2",
        vehicle_type: "Car",
        make: "Volkswagen",
        model: "Polo Vivo 1.4 Comfortline",
        year: "2019",
        mileage: "82000",
        transmission: "Manual",
        colour: "Reflex Silver",
        asking_price: "165000",
        vehicle_condition: "Very good mechanical runner. Daily work commuter. Clean interior. Front bumper has a small stone chip mark.",
        seller_name: "Thabo Mofokeng",
        seller_phone: "0718532290",
        email: "thabo.mof@outlook.com",
        province: "Gauteng",
        city: "Soweto",
        contact_preference: "Phone Call",
        additional_info: "Equipped with park distance control (PDC) and Bluetooth infotainment system. Spare wheel and jack included.",
        vehicle_photos: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800",
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "mock-3",
        vehicle_type: "SUV",
        make: "Ford",
        model: "Everest 2.0SiT XLT",
        year: "2020",
        mileage: "91000",
        transmission: "Automatic",
        colour: "Magnetic Grey",
        asking_price: "420000",
        vehicle_condition: "Good overall condition. Minor scuff on passenger rear seat leather. Engine and gearbox robust.",
        seller_name: "Sarah Naidoo",
        seller_phone: "0832349001",
        email: "sarahn@gmail.com",
        province: "Western Cape",
        city: "Cape Town",
        contact_preference: "Email",
        additional_info: "Perfect spacious family adventurer. Towbar fitted, dual zone climate controls. Fully licensed.",
        vehicle_photos: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&q=80&w=800",
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialListings, null, 2), "utf8");
  }

  // GET: Fetch all saved listings
  app.get("/api/listings", (req, res) => {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        const listings = JSON.parse(data);
        res.json(listings);
      } else {
        res.json([]);
      }
    } catch (error) {
      console.error("Failed to read listings list:", error);
      res.status(500).json({ error: "Failed to read local vehicle listings database." });
    }
  });

  // POST: Create a new custom user vehicle listing
  app.post("/api/listings", (req, res) => {
    try {
      const listingData = req.body;
      listingData.id = `listing-${Date.now()}`;
      listingData.created_at = new Date().toISOString();

      let listings = [];
      if (fs.existsSync(DATA_FILE)) {
        const data = fs.readFileSync(DATA_FILE, "utf8");
        listings = JSON.parse(data);
      }

      listings.unshift(listingData); // Store newest first
      fs.writeFileSync(DATA_FILE, JSON.stringify(listings, null, 2), "utf8");

      res.status(201).json({ success: true, listing: listingData });
    } catch (error) {
      console.error("Failed to create listing:", error);
      res.status(500).json({ error: "Failed to save the vehicle listing." });
    }
  });

  // POST: AI Valuation generator using Gemini API
  app.post("/api/gemini/valuation", async (req, res) => {
    try {
      const { vehicle_type, make, model, year, mileage, transmission, colour, vehicle_condition } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error: "GEMINI_API_KEY environment variable is missing on development workspace. Configure this inside Settings > Secrets."
        });
      }

      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const promptString = `
        You are a highly analytical, seasoned car valuation expert specializing in the South African automotive trade market.
        Evaluate the following vehicle details and calculate real-world market values in ZAR:
        - Vehicle Class: ${vehicle_type || "Car"}
        - Brand/Make: ${make}
        - Specific Model: ${model}
        - Registration Year: ${year}
        - Mileage Clocked: ${mileage} km
        - Geartrain Transmission: ${transmission}
        - Paint Colour: ${colour || "Standard"}
        - Core Mechanical and Cosmetic Condition: ${vehicle_condition || "Fair / Driven daily"}

        Take into account South African car dynamics:
        - Toyota Hiluxes and Fortuners, VW Polos, Ford Rangers have strong demand but high safety risk/theft profile.
        - Reliable fuel-efficient models sell fast in high fuel-price setups.
        - Manual vehicles are generally cheaper than Auto on high-end models, but trade-off in entry-level cars.
        - Mileage above 20,000 km per year (e.g. cumulative year * 20000) is considered high, degrading value.

        Produce:
        1. Recommended Minimum and Maximum Asking Range in ZAR.
        2. Market Demand rating ("High", "Medium", "Low") with contextual reasoning.
        3. 3-4 granular positive, negative, or neutral valuation factors.
        4. 3-4 helpful checklist items or advertisement optimizations to ensure they fetch top-dollar during private selling.
        5. A realistic trade-in or immediate "dealership quick cash offer" value in ZAR (usually 10-25% lower than private value).
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptString,
        config: {
          systemInstruction: "You are the head car appraiser for 'Sell My Motor' in South Africa. You output perfectly structured valuations in JSON format only.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedMinPrice: {
                type: Type.NUMBER,
                description: "Realistic minimum recommended list price in ZAR."
              },
              suggestedMaxPrice: {
                type: Type.NUMBER,
                description: "Realistic maximum recommended list price in ZAR."
              },
              marketDemandSignal: {
                type: Type.STRING,
                description: "Demand rating: 'High', 'Medium', or 'Low'"
              },
              marketDemandReason: {
                type: Type.STRING,
                description: "Brief professional explanation of this model's South African demand dynamics."
              },
              valuationFactors: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    factor: { type: Type.STRING, description: "Name of property (e.g. Low Mileage, Popular Brand, Paint condition)" },
                    impact: { type: Type.STRING, description: "Influence direction: 'Positive', 'Negative', or 'Neutral'" },
                    detail: { type: Type.STRING, description: "Logical explanation why this specific property changes the car value" }
                  },
                  required: ["factor", "impact", "detail"]
                }
              },
              listingImprovementTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Actionable listing tips (e.g., wash engine bay, get roadworthy, take photos in Golden Hour, highlight full record)."
              },
              estimatedQuickSalePrice: {
                type: Type.NUMBER,
                description: "Logical fast-track cash deal value in ZAR."
              }
            },
            required: [
              "suggestedMinPrice",
              "suggestedMaxPrice",
              "marketDemandSignal",
              "marketDemandReason",
              "valuationFactors",
              "listingImprovementTips",
              "estimatedQuickSalePrice"
            ]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("No appraisal content returned from Gemini model.");
      }

      const valResponse = JSON.parse(text.trim());
      res.json(valResponse);
    } catch (error: any) {
      console.error("Valuation endpoint failure:", error);
      res.status(500).json({ error: error.message || "Valuation model appraiser failed." });
    }
  });

  // Vite development vs. compiled serving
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
    console.log(`Sell My Motor server running on port ${PORT}`);
  });
}

startServer();
