import { useState, useEffect, useMemo } from "react";
import { Listing, VehicleType } from "./types";
import { SOUTH_AFRICAN_DATA } from "./data";
import ListingCard from "./components/ListingCard";
import ValuationDashboard from "./components/ValuationDashboard";
import WizardForm from "./components/WizardForm";
import { supabase } from "./lib/supabase";
import { 
  Car, 
  Search, 
  Filter, 
  Sparkles, 
  Plus, 
  Tag, 
  Layers, 
  CheckCircle,
  HelpCircle,
  Clock,
  ChevronRight,
  MessageSquare,
  Compass,
  Zap,
  DollarSign,
  Award,
  ChevronDown,
  Navigation
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"landing" | "browse" | "appraise">("landing");
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter state for listings
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("All");
  const [filterProvince, setFilterProvince] = useState<string>("All");
  const [filterPrice, setFilterPrice] = useState<string>("All"); // "All", "under150", "150to300", "300to500", "over500"
  const [sortBy, setSortBy] = useState<string>("newest"); // "newest", "priceAsc", "priceDesc", "mileageAsc"

  // Autofill data channel transfer
  const [autofillData, setAutofillData] = useState<any>(null);

  // Global Toast Message state
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load listings from database on initialization
  const fetchListings = async () => {
    setLoading(true);
    setError(null);
    try {
      let data: any[] = [];
      const hasSupabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (hasSupabase) {
        console.log("[Supabase Sync] Fetching listings from Supabase vehicle_submissions table...");
        const { data: dbData, error: dbError } = await supabase
          .from("vehicle_submissions")
          .select("*")
          .order("created_at", { ascending: false });

        if (!dbError && dbData) {
          // Normalize numeric fields to strings to ensure they match type expected by frontend
          data = dbData.map((item: any) => ({
            ...item,
            id: String(item.id),
            year: String(item.year || ""),
            mileage: String(item.mileage || ""),
            asking_price: String(item.asking_price || ""),
            vehicle_photos: item.vehicle_photos || "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800"
          }));
          console.log("[Supabase Sync] Successfully loaded entries count =", data.length);
        } else if (dbError) {
          console.error("[Supabase Sync Error] Failed to load from Supabase:", dbError);
        }
      }

      const isDataRetrieved = data && data.length > 0;
      if (!isDataRetrieved) {
        console.log("[API Sync] Trying to load listings from local server api /api/listings...");
        try {
          const response = await fetch("/api/listings");
          const contentType = response.headers.get("content-type");
          if (response.ok && contentType && contentType.includes("application/json")) {
            const localData = await response.json();
            if (Array.isArray(localData) && localData.length > 0) {
              data = localData;
            }
          } else {
            console.warn("[API Sync Warning] Local api not returning valid JSON payload (maybe running on raw static Netlify proxy). Skipping.");
          }
        } catch (apiErr) {
          console.warn("[API Sync Warning] Failed to query local listings server:", apiErr);
        }
      }

      // If both Supabase and Express APIs are unavailable/empty, populate list with South African high quality dummy seed records
      if (!data || data.length === 0) {
        console.log("[Fallback Seed] Using robust preseeded South African mock listings.");
        data = [
          {
            id: "seed-1",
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
            id: "seed-2",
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
            id: "seed-3",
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
      }

      setListings(data);
    } catch (err: any) {
      console.error("[Diagnostics Listings Load Error]:", err);
      setError(err.message || "An error occurred while loading active vehicle listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  // Handle successful listing creation in WizardForm
  const handleListingSuccess = (newListing: Listing) => {
    setSuccessMessage(`Congratulations! Your ${newListing.year} ${newListing.make} ${newListing.model} has been uploaded to We Pay Mo! Our pro gou gou will review this now now.`);
    fetchListings();
    
    // Switch to active classifieds list so they can see their vehicle listed live
    setActiveTab("browse");
    
    // Scroll to browse section Top
    setTimeout(() => {
      document.getElementById("listings-container-top")?.scrollIntoView({ behavior: "smooth" });
    }, 450);

    // Auto dismiss after 7 seconds
    setTimeout(() => {
      setSuccessMessage(null);
    }, 7000);
  };

  // Helper valuation auto-transfer action callback
  const handleAutoFillValuation = (data: any) => {
    setAutofillData(data);
    setActiveTab("landing");
    // Scroll to the sell form
    setTimeout(() => {
      document.getElementById("sell-form")?.scrollIntoView({ behavior: "smooth" });
    }, 450);
  };

  // Scroll smoothly to any landing page ID
  const scrollToLandingSection = (id: string) => {
    setActiveTab("landing");
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 150);
  };

  // Filtering list logic for Active Classifieds
  const filteredListings = useMemo(() => {
    return listings
      .filter((item) => {
        // Query Match
        const query = searchQuery.toLowerCase();
        const matchesQuery = 
          item.make.toLowerCase().includes(query) || 
          item.model.toLowerCase().includes(query) ||
          item.colour.toLowerCase().includes(query);
        
        // Type Match
        const matchesType = filterType === "All" || item.vehicle_type === filterType;

        // Province Match
        const matchesProvince = filterProvince === "All" || item.province === filterProvince;

        // Price Bracket Match
        const priceNum = parseFloat(item.asking_price.replace(/[^\d]/g, ""));
        let matchesPrice = true;
        if (filterPrice === "under150") {
          matchesPrice = priceNum < 150000;
        } else if (filterPrice === "150to300") {
          matchesPrice = priceNum >= 150000 && priceNum <= 300000;
        } else if (filterPrice === "300to500") {
          matchesPrice = priceNum > 300000 && priceNum <= 500000;
        } else if (filterPrice === "over500") {
          matchesPrice = priceNum > 500000;
        }

        return matchesQuery && matchesType && matchesProvince && matchesPrice;
      })
      .sort((a, b) => {
        const priceA = parseFloat(a.asking_price.replace(/[^\d]/g, ""));
        const priceB = parseFloat(b.asking_price.replace(/[^\d]/g, ""));
        const mileageA = parseFloat(a.mileage.replace(/[^\d]/g, ""));
        const mileageB = parseFloat(b.mileage.replace(/[^\d]/g, ""));

        if (sortBy === "priceAsc") return priceA - priceB;
        if (sortBy === "priceDesc") return priceB - priceA;
        if (sortBy === "mileageAsc") return mileageA - mileageB;
        
        // Default newest first
        const dateA = new Date(a.created_at || "").getTime();
        const dateB = new Date(b.created_at || "").getTime();
        return dateB - dateA;
      });
  }, [listings, searchQuery, filterType, filterProvince, filterPrice, sortBy]);

  // Statistics tracker
  const systemStats = useMemo(() => {
    const totalCount = listings.length;
    let sumPrice = 0;
    listings.forEach(l => {
      const p = parseFloat(l.asking_price.replace(/[^\d]/g, ""));
      if (!isNaN(p)) sumPrice += p;
    });
    const avgPrice = totalCount > 0 ? Math.round(sumPrice / totalCount) : 0;
    return {
      total: totalCount,
      average: avgPrice
    };
  }, [listings]);

  return (
    <div className="min-h-screen bg-[#0c0c0e] flex flex-col font-sans text-gray-100 selection:bg-[#f97316] selection:text-black">
      
      {/* Sticky Dark Navigation Header */}
      <header className="sticky top-0 z-50 bg-[#0c0c0e]/95 backdrop-blur-md border-b border-zinc-900/80 px-4 sm:px-6 py-4 transition-all shadow-lg shadow-black/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Main Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("landing")}>
            <div className="relative w-10 h-10 bg-gradient-to-tr from-[#EA580C] to-[#f97316] rounded-xl flex items-center justify-center text-black shadow-md shadow-orange-500/10">
              <Car className="w-5 h-5 text-black font-extrabold rotate-[-4deg]" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-black animate-pulse"></div>
            </div>
            <div>
              <h1 className="font-heading font-black text-xl tracking-tighter uppercase leading-none text-white">
                WE PAY <span className="text-[#f97316]">MO</span>
              </h1>
              <span className="text-[9px] text-[#f97316] font-mono font-bold tracking-widest uppercase block mt-0.5">
                MZANSI MOTOR BUYERS
              </span>
            </div>
          </div>

          {/* Navigation Links and Switch Workspace triggers */}
          <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs font-bold text-gray-300">
            <button 
              onClick={() => scrollToLandingSection("why-us")}
              className="px-3 py-2 hover:text-[#f97316] transition-colors cursor-pointer"
            >
              Why Us
            </button>
            <button 
              onClick={() => scrollToLandingSection("how-it-works")}
              className="px-3 py-2 hover:text-[#f97316] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button 
              onClick={() => scrollToLandingSection("sell-form")}
              className="px-3 py-2 hover:text-[#f97316] transition-colors cursor-pointer"
            >
              Sell Your Mo-Tor
            </button>
            <button 
              onClick={() => scrollToLandingSection("contact-us")}
              className="px-3 py-2 hover:text-[#f97316] transition-colors cursor-pointer whitespace-nowrap"
            >
              Contact
            </button>

            <span className="hidden md:inline text-zinc-700 font-normal">|</span>

            {/* Dynamic tabs */}
            <div className="flex items-center bg-zinc-900/90 rounded-xl p-1 border border-zinc-800">
              <button
                onClick={() => setActiveTab("browse")}
                className={`py-1.5 px-3 rounded-lg text-[11px] font-black tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "browse" 
                    ? "bg-[#f97316] text-[#0c0c0e]" 
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Active Classifieds
              </button>
              <button
                onClick={() => setActiveTab("appraise")}
                className={`py-1.5 px-3 rounded-lg text-[11px] font-black tracking-tight transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "appraise" 
                    ? "bg-[#f97316] text-[#0c0c0e]" 
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-yellow-500" />
                AI Appraisal Studio
              </button>
            </div>
          </nav>

          {/* Sell Now Right CTA Button */}
          <button
            onClick={() => scrollToLandingSection("sell-form")}
            className="w-full md:w-auto bg-gradient-to-r from-orange-600 to-[#f97316] hover:from-[#f97316] hover:to-orange-500 text-black font-heading font-black text-xs px-6 py-3 rounded-xl uppercase tracking-wider transition-all duration-300 shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-95 cursor-pointer"
          >
            Sell Now Now!
          </button>
        </div>
      </header>

      {/* Global Toast Messaging Banner */}
      {successMessage && (
        <div className="max-w-4xl mx-auto w-full px-4 mt-6">
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm flex gap-3.5 items-start animate-fade-in shadow-xl">
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-grow">
              <strong className="block font-black mb-0.5">Success, Bru!</strong>
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-400/70 hover:text-emerald-300 cursor-pointer text-xs font-bold font-mono">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Container Workspace */}
      <main className="flex-grow w-full">
        
        {/* VIEW 1: HERO HOME LANDING PAGE MATCHING WE PAY MO */}
        {activeTab === "landing" && (
          <div className="space-y-0">
            
            {/* 1. HERO BLOCK */}
            <section className="py-20 px-4 sm:px-6 text-center space-y-6 relative overflow-hidden">
              {/* Light and glow points */}
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-[#f97316]/10 rounded-full blur-[130px] pointer-events-none"></div>
              
              <div className="max-w-4xl mx-auto space-y-8 relative z-10">
                
                {/* Badge Tagline */}
                <div className="inline-flex items-center gap-2 bg-zinc-900/90 text-gray-300 px-4 py-2 rounded-full border border-zinc-800 text-xs font-bold tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#f97316] animate-pulse"></span>
                  📍 Buying Cars All Over Mzansi!
                </div>

                {/* Main Hero Header Title */}
                <div className="space-y-3">
                  <h1 className="text-6xl sm:text-8xl md:text-[10rem] font-black font-heading tracking-tight text-white uppercase leading-[0.85] select-none block">
                    WE PAY <span className="text-[#f97316]">MO</span>
                  </h1>
                  <span className="text-lg sm:text-2xl md:text-3xl font-black font-heading tracking-widest text-[#f97316] uppercase block">
                    WE PAY MO FOR YOUR MO-TOR
                  </span>
                </div>

                {/* Sub Hero description */}
                <p className="text-gray-400 text-sm sm:text-base md:text-lg font-medium max-w-2xl mx-auto leading-relaxed">
                  We buy cars <span className="text-white font-black underline decoration-[#f97316]">all over the nation</span> — just let us know and we'll send a <span className="text-[#f97316] font-bold">pro gou gou</span> to check it out. Sharp, ne?
                </p>
                <p className="text-gray-400 text-xs sm:text-sm font-medium max-w-2xl mx-auto leading-relaxed mt-1">
                  Eish, stop letting your Mo-tor collect dust. Get paid <span className="text-[#f97316] font-black">suma now now</span> — cash hits your account faster than you can say 'sold!'
                </p>

                {/* Buttons row */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button 
                    onClick={() => scrollToLandingSection("sell-form")}
                    className="w-full sm:w-auto bg-[#f97316] hover:bg-orange-600 text-black font-heading font-black px-10 py-5 rounded-full text-base sm:text-lg shadow-2xl shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer uppercase tracking-tight"
                  >
                    Sell My Mo-tor! 🚗
                  </button>
                  <a 
                    href="https://wa.me/27815997002" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="w-full sm:w-auto bg-[#25D366] hover:bg-emerald-600 text-white font-heading font-black px-10 py-5 rounded-full text-base sm:text-lg shadow-xl shadow-green-500/10 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5 fill-white" />
                    WhatsApp Us
                  </a>
                </div>

                {/* Performance Highlights Row */}
                <div className="grid grid-cols-3 gap-2 sm:gap-6 max-w-lg mx-auto pt-8 border-t border-zinc-900">
                  <div className="text-center">
                    <span className="text-[#f97316] font-black text-sm sm:text-lg block tracking-tighter">NOW NOW</span>
                    <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest block font-bold font-mono mt-0.5">Payment Speed</span>
                  </div>
                  <div className="text-center border-x border-zinc-900">
                    <span className="text-[#f97316] font-black text-sm sm:text-lg block tracking-tighter">100%</span>
                    <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest block font-bold font-mono mt-0.5">Lekker Service</span>
                  </div>
                  <div className="text-center">
                    <span className="text-[#f97316] font-black text-sm sm:text-lg block tracking-tighter">GOU GOU</span>
                    <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase tracking-widest block font-bold font-mono mt-0.5">We Respond</span>
                  </div>
                </div>

              </div>

              {/* Scrolling ticker bar */}
              <div className="absolute bottom-0 left-0 right-0 py-1 bg-gradient-to-r from-orange-600 to-[#f97316]"></div>
            </section>

            {/* 2. INFINITE TICKER MARQUEE */}
            <div className="bg-[#f97316] text-[#0c0c0e] font-display font-black py-3.5 select-none overflow-hidden border-y border-orange-600 uppercase text-xs sm:text-sm tracking-wider">
              <div className="marquee-container">
                <div className="marquee-track flex gap-8 items-center">
                  <span>NOW NOW</span>
                  <span>•</span>
                  <span>LEKKER DEALS</span>
                  <span>•</span>
                  <span>ALL OVER MZANSI!</span>
                  <span>•</span>
                  <span>WE PAY MO</span>
                  <span>•</span>
                  <span>⚡ GET PAID</span>
                  <span>•</span>
                  
                  <span>NOW NOW</span>
                  <span>•</span>
                  <span>LEKKER DEALS</span>
                  <span>•</span>
                  <span>ALL OVER MZANSI!</span>
                  <span>•</span>
                  <span>WE PAY MO</span>
                  <span>•</span>
                  <span>⚡ GET PAID</span>
                  <span>•</span>

                  <span>NOW NOW</span>
                  <span>•</span>
                  <span>LEKKER DEALS</span>
                  <span>•</span>
                  <span>ALL OVER MZANSI!</span>
                  <span>•</span>
                  <span>WE PAY MO</span>
                  <span>•</span>
                  <span>⚡ GET PAID</span>
                  <span>•</span>

                  <span>NOW NOW</span>
                  <span>•</span>
                  <span>LEKKER DEALS</span>
                  <span>•</span>
                  <span>ALL OVER MZANSI!</span>
                  <span>•</span>
                  <span>WE PAY MO</span>
                  <span>•</span>
                  <span>⚡ GET PAID</span>
                </div>
              </div>
            </div>

            {/* 3. WHY SELL CARD SECTION */}
            <section id="why-us" className="py-24 px-4 sm:px-6 bg-[#09090b] relative">
              <div className="absolute top-1/2 left-1/4 w-[350px] h-[350px] bg-amber-500/5 rounded-full blur-[110px] pointer-events-none"></div>
              
              <div className="max-w-7xl mx-auto space-y-12">
                
                {/* Header title */}
                <div className="text-center space-y-3">
                  <span className="text-[#f97316] text-[10px] sm:text-xs font-mono font-black tracking-widest uppercase block">
                    5 Reasons, Bru
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight uppercase">
                    WHY SELL TO <span className="text-[#f97316]">WE PAY MO?</span>
                  </h2>
                  <p className="text-gray-400 text-sm max-w-2xl mx-auto leading-relaxed">
                    Yoh, we know you have options. Here's why We Pay Mo is the only one that makes lekker sense.
                  </p>
                </div>

                {/* 5 columns Grid cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                  
                  {/* card 1 */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-2xl p-6 space-y-4 glow-on-hover transition-all">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-[#f97316]">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[#f97316] font-mono text-[9px] tracking-wider uppercase font-black block mb-1">
                        REASON 1
                      </span>
                      <h3 className="text-lg font-black font-heading text-white uppercase tracking-tight">
                        WE PAY MO, FULL STOP!
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">Top Rand — No Lowballing</span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed font-semibold">
                      Eish, tired of dealers trying to offer you peanuts for your wheels? Yoh, eat us bru! We Pay Mo pays more than anyone else in the game. Our offers are lekker — fair, fast, and straight to your bank account. No funny business, no stories.
                    </p>
                  </div>

                  {/* card 2 */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-2xl p-6 space-y-4 glow-on-hover transition-all">
                    <div className="w-12 h-12 rounded-xl bg-[#f97316]/10 flex items-center justify-center text-[#f97316]">
                      <Zap className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div>
                      <span className="text-[#f97316] font-mono text-[9px] tracking-wider uppercase font-black block mb-1">
                        REASON 2
                      </span>
                      <h3 className="text-lg font-black font-heading text-white uppercase tracking-tight">
                        MONEY IN YOUR GOU GOU
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">Paid Now Now — Not Sometime, Mfowethu!</span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed font-semibold">
                      We don't play games with your cash. Once we shake hands on the deal, your money hits your account faster than a cheetah now now. No waiting, no Sundays, no "come back next week" nonsense. Sharp!
                    </p>
                  </div>

                  {/* card 3 */}
                  <div className="bg-[#121214] border border-[#f97316]/30 rounded-2xl p-6 space-y-4 glow-on-hover transition-all">
                    <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center text-[#f97316]">
                      <Car className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[#f97316] font-mono text-[9px] tracking-wider uppercase font-black block mb-1">
                        REASON 3
                      </span>
                      <h3 className="text-lg font-black font-heading text-white uppercase tracking-tight">
                        WE COME TO YOU, BRU
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">A Pro Gou Gou Drives to Your Door</span>
                    </div>
                    <p className="text-gray-300 text-xs leading-relaxed font-semibold">
                      You stay lekker comfortable at home. Our pro gou gou comes to inspect your Mo-tor — wherever you are in South Africa. From Joburg to Cape Town, from Durban to PE — we sort you out no matter where you park your ride.
                    </p>
                  </div>

                  {/* card 4 */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-2xl p-6 space-y-4 glow-on-hover transition-all">
                    <div className="w-12 h-12 rounded-xl bg-[#f97316]/10 flex items-center justify-center text-[#f97316]">
                      <Layers className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[#f97316] font-mono text-[9px] tracking-wider uppercase font-black block mb-1">
                        REASON 4
                      </span>
                      <h3 className="text-lg font-black font-heading text-white uppercase tracking-tight">
                        ZERO STRESS, ZERO PAPERWORK
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">We Handle All the Admin, Sharp Sharp</span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed font-semibold">
                      Papers, transfers, NaTIS — sikhona, we handle all of that. You just hand over the keys and count your money. Our team makes the whole process smoother than a fresh tar road on the N1. Lekker ne?
                    </p>
                  </div>

                  {/* card 5 */}
                  <div className="bg-[#121214] border border-zinc-800 rounded-2xl p-6 space-y-4 glow-on-hover transition-all md:col-span-2 lg:col-span-1">
                    <div className="w-12 h-12 rounded-xl bg-[#f97316]/10 flex items-center justify-center text-[#f97316]">
                      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                    </div>
                    <div>
                      <span className="text-[#f97316] font-mono text-[9px] tracking-wider uppercase font-black block mb-1">
                        REASON 5
                      </span>
                      <h3 className="text-lg font-black font-heading text-white uppercase tracking-tight">
                        TRUSTED ACROSS THE NATION, BRO
                      </h3>
                      <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">Hundreds of Happy Sellers Can't Be Wrong</span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed font-semibold">
                      We've been buying Mo-tors all over Mzansi and our sellers keep coming back — and bringing their aunties, uncles, and whole stoep gang! When you sell to We Pay Mo, you join a family that treats you right. That's our word.
                    </p>
                  </div>

                </div>

              </div>
            </section>

            {/* 4. HOW IT WORKS SYSTEM */}
            <section id="how-it-works" className="py-24 px-4 sm:px-6 relative">
              <div className="max-w-7xl mx-auto space-y-12">
                
                {/* Section title */}
                <div className="text-center space-y-3">
                  <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight uppercase leading-none">
                    HOW IT WORKS — <span className="text-[#f97316]">SHARP SHARP</span>
                  </h2>
                  <p className="text-gray-400 text-sm max-w-2xl mx-auto leading-relaxed">
                    Three steps, bros. That's it. Kakhulu complicated stuff here? No ways.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
                  
                  {/* Step 1 */}
                  <div className="bg-[#121214]/60 border border-zinc-900 rounded-3xl p-8 text-center space-y-4 relative">
                    <div className="w-12 h-12 rounded-full bg-[#f97316] text-[#0c0c0e] font-display font-black text-lg flex items-center justify-center mx-auto shadow-lg shadow-orange-500/10">
                      1
                    </div>
                    <h3 className="text-base sm:text-lg font-black font-heading text-white uppercase">
                      TELL US ABOUT YOUR MO-TOR
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                      Fill in the form below or WhatsApp us. Give us the deets — make, model, year, mileage. Gou gou, takes 2 minutes.
                    </p>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-[#121214]/60 border border-zinc-900 rounded-3xl p-8 text-center space-y-4 relative">
                    <div className="w-12 h-12 rounded-full bg-[#f97316] text-[#0c0c0e] font-display font-black text-lg flex items-center justify-center mx-auto shadow-lg shadow-orange-500/10">
                      2
                    </div>
                    <h3 className="text-base sm:text-lg font-black font-heading text-white uppercase">
                      OUR PRO GOU GOU CHECKS IT OUT
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                      We send a professional to your location — at your time, your place. He'll inspect the Mo-tor and give you a top-rand offer. Sharp!
                    </p>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-[#121214]/60 border border-zinc-800 rounded-3xl p-8 text-center space-y-4 relative shadow-2xl shadow-[#f97316]/5">
                    <div className="w-12 h-12 rounded-full bg-emerald-500 text-black font-display font-black text-lg flex items-center justify-center mx-auto">
                      3
                    </div>
                    <h3 className="text-base sm:text-lg font-black font-heading text-white uppercase">
                      GET PAID SUMA NOW NOW!
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                      Accept the offer and boom — money is in your account gou gou. No delays, no nonsense, no stories. Just lekker payment, bru!
                    </p>
                  </div>

                </div>

              </div>
            </section>

            {/* 5. INLINE SELLER REGISTRATION FORM */}
            <section id="sell-form" className="py-24 px-4 sm:px-6 bg-[#09090b] border-t border-zinc-900">
              <div className="max-w-7xl mx-auto">
                <WizardForm 
                  onSuccess={handleListingSuccess}
                  autofillData={autofillData}
                  setAutofillData={setAutofillData}
                />
              </div>
            </section>

          </div>
        )}

        {/* VIEW 2: BROWSE MOTOR LISTINGS DATABASE */}
        {activeTab === "browse" && (
          <div className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8" id="listings-container-top">
            
            {/* Filter and Heading area */}
            <div className="space-y-4 text-left">
              <span className="text-[#f97316] text-xs font-mono font-bold tracking-widest block uppercase">
                MZANSI MOTOR MARKETPLACE
              </span>
              <h2 className="text-2xl sm:text-4xl font-black font-heading text-white uppercase tracking-tight">
                BROWSE LISTED MOTORS
              </h2>
              <p className="text-[#f97316] text-xs font-semibold">
                Explore real, user-listed Mo-tors for sale across South Africa. Check mileage, prices, and chat directly with owners via WhatsApp!
              </p>
            </div>

            {/* Filters panel bar */}
            <div className="bg-[#121214] rounded-3xl p-6 border border-zinc-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Text Search */}
              <div className="relative w-full md:max-w-xs">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search Make or Model..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-xs font-bold placeholder-zinc-500 focus:outline-none focus:border-[#f97316] transition-all"
                />
              </div>

              {/* Advanced Filter selections */}
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                
                {/* Type selector */}
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-[#09090b] text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  <option className="bg-[#121214]" value="All">All Categories</option>
                  {SOUTH_AFRICAN_DATA.vehicleTypes.map((t) => (
                    <option key={t} className="bg-[#121214]" value={t}>{t}</option>
                  ))}
                </select>

                {/* Province select */}
                <select
                  value={filterProvince}
                  onChange={(e) => setFilterProvince(e.target.value)}
                  className="bg-[#09090b] text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  <option className="bg-[#121214]" value="All">All Provinces</option>
                  {SOUTH_AFRICAN_DATA.provinces.map((prov) => (
                    <option key={prov} className="bg-[#121214]" value={prov}>{prov}</option>
                  ))}
                </select>

                {/* Price select brackets */}
                <select
                  value={filterPrice}
                  onChange={(e) => setFilterPrice(e.target.value)}
                  className="bg-[#09090b] text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  <option className="bg-[#121214]" value="All">All Prices</option>
                  <option className="bg-[#121214]" value="under150">Under R 150k</option>
                  <option className="bg-[#121214]" value="150to300">R 150k - R 300k</option>
                  <option className="bg-[#121214]" value="300to500">R 300k - R 500k</option>
                  <option className="bg-[#121214]" value="over500">Above R 500k</option>
                </select>

                {/* Sort selector */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-[#09090b] text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  <option className="bg-[#121214]" value="newest">Newest Listed First</option>
                  <option className="bg-[#121214]" value="priceAsc">Price: Low to High</option>
                  <option className="bg-[#121214]" value="priceDesc">Price: High to Low</option>
                  <option className="bg-[#121214]" value="mileageAsc">Mileage: Low to High</option>
                </select>

              </div>

            </div>

            {/* List layout */}
            {loading ? (
              <div className="py-24 text-center">
                <div className="w-10 h-10 border-4 border-zinc-800 border-t-[#f97316] rounded-full animate-spin mx-auto mb-4"></div>
                <span className="text-gray-400 text-xs font-bold font-mono">Syncing South African classifieds...</span>
              </div>
            ) : error ? (
              <div className="py-16 text-center max-w-md mx-auto bg-[#121214] border border-zinc-800 p-8 rounded-3xl">
                <HelpCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
                <h4 className="text-sm font-black text-white uppercase">Sync Interrupted</h4>
                <p className="text-xs text-gray-500 mt-1">{error}</p>
                <button onClick={fetchListings} className="mt-4 px-5 py-2.5 bg-[#f97316] text-black rounded-xl text-xs font-bold hover:bg-orange-600 transition-all cursor-pointer">
                  Retry Sync
                </button>
              </div>
            ) : filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((vehicle) => (
                  <ListingCard key={vehicle.id} listing={vehicle} />
                ))}
              </div>
            ) : (
              <div className="py-24 text-center max-w-md mx-auto bg-[#121214] border border-zinc-800 p-8 rounded-3xl">
                <Clock className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                <h4 className="text-sm font-black text-white uppercase">No Vehicles Found</h4>
                <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto whitespace-pre-line leading-relaxed">
                  No matching Mo-tors align with your queries. Try resetting the pricing filter, or broaden your brand keywords.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterType("All");
                    setFilterProvince("All");
                    setFilterPrice("All");
                  }}
                  className="mt-4 px-5 py-2.5 bg-[#f97316] hover:bg-orange-600 text-black rounded-xl text-xs font-bold transition-all"
                >
                  Clear Filters
                </button>
              </div>
            )}

          </div>
        )}

        {/* VIEW 3: AI APPRAISAL STUDIO */}
        {activeTab === "appraise" && (
          <div className="py-12 px-4 sm:px-6 max-w-7xl mx-auto space-y-8">
            <div className="space-y-4 text-left">
              <span className="text-[#f97316] text-xs font-mono font-bold tracking-widest block uppercase">
                ⚙️ Direct Trade-Index Appraiser
              </span>
              <h2 className="text-2xl sm:text-4xl font-black font-heading text-white uppercase tracking-tight">
                AI APPRAISAL STUDIO
              </h2>
              <p className="text-[#f97316] text-xs font-semibold">
                Utilize South African vehicle trade indices and the instant analytic parsing of Gemini AI to calculate fair mid-market evaluations, quick sale parameters, and top-tier listing tips immediately!
              </p>
            </div>
            <ValuationDashboard onAutoFillListing={handleAutoFillValuation} />
          </div>
        )}

      </main>

      {/* 6. CONTACT CHANNELS / REACH US SECTION */}
      <section id="contact-us" className="py-24 px-4 sm:px-6 bg-[#09090b] border-t border-zinc-900 relative">
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-[#f97316]/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-3">
            <span className="text-[#f97316] text-[10px] sm:text-xs font-mono font-black tracking-widest uppercase block">
              REACH US NOW NOW
            </span>
            <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight uppercase leading-none">
              REACH US <span className="text-[#f97316]">NOW NOW</span>
            </h2>
            <p className="text-gray-400 text-sm max-w-2xl mx-auto leading-relaxed">
              Multiple ways to get hold of us — pick your favourite, bros!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
            
            {/* WhatsApp */}
            <a 
              href="https://wa.me/27815997002" 
              target="_blank" 
              rel="noreferrer" 
              className="bg-[#121214] border border-zinc-850 rounded-2xl p-6 text-center space-y-3 glow-on-hover hover:-translate-y-1 transition-all duration-300 block"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto text-xl">
                💬
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">WhatsApp</h4>
                <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">Chat with us live, bru</span>
              </div>
            </a>

            {/* Facebook */}
            <a 
              href="https://facebook.com/wepaymo" 
              target="_blank" 
              rel="noreferrer" 
              className="bg-[#121214] border border-zinc-850 rounded-2xl p-6 text-center space-y-3 glow-on-hover hover:-translate-y-1 transition-all duration-300 block"
            >
              <div className="w-12 h-12 rounded-full bg-blue-600/10 text-blue-500 flex items-center justify-center mx-auto text-xl font-bold">
                f
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">Facebook</h4>
                <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">We Pay Mo page</span>
              </div>
            </a>

            {/* Instagram */}
            <a 
              href="https://instagram.com/wepaymo" 
              target="_blank" 
              rel="noreferrer" 
              className="bg-[#121214] border border-zinc-850 rounded-2xl p-6 text-center space-y-3 glow-on-hover hover:-translate-y-1 transition-all duration-300 block"
            >
              <div className="w-12 h-12 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center mx-auto text-xl">
                📸
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">Instagram</h4>
                <span className="text-[10px] text-zinc-500 font-bold block mt-0.5">@wepaymo.co.za</span>
              </div>
            </a>

            {/* Email */}
            <a 
              href="mailto:findus@wepaymo.co.za" 
              className="bg-[#121214] border border-zinc-850 rounded-2xl p-6 text-center space-y-3 glow-on-hover hover:-translate-y-1 transition-all duration-300 block"
            >
              <div className="w-12 h-12 rounded-full bg-orange-500/10 text-[#f97316] flex items-center justify-center mx-auto text-lg">
                ✉
              </div>
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-tight">Email Us</h4>
                <span className="text-[9px] text-zinc-500 font-black block mt-1 tracking-tight text-ellipsis overflow-hidden">
                  findus@wepaymo.co.za
                </span>
              </div>
            </a>

          </div>

        </div>
      </section>

      {/* Global Immersive Footer */}
      <footer className="border-t border-zinc-900 bg-[#070708] py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-10 border-b border-zinc-900/80">
            
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 bg-[#f97316] rounded-xl flex items-center justify-center text-black">
                <Car className="w-5 h-5 text-black font-black" />
              </div>
              <div>
                <h3 className="font-heading font-black text-lg tracking-tighter uppercase leading-none text-white">
                  WE PAY <span className="text-[#f97316]">MO</span>
                </h3>
                <p className="text-[10px] text-gray-500 font-mono tracking-widest mt-0.5 uppercase">
                  We Pay Mo for your Mo-tor — Buying cars all over Mzansi, now now!
                </p>
              </div>
            </div>

            {/* Contacts info links */}
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 text-xs text-gray-400 font-semibold items-center">
              <span>Support: <a href="mailto:findus@wepaymo.co.za" className="text-[#f97316] hover:underline">findus@wepaymo.co.za</a></span>
              <span>Sales: <a href="mailto:dealbox@wepaymo.co.za" className="text-[#f97316] hover:underline">dealbox@wepaymo.co.za</a></span>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-zinc-500 font-medium">
            <span>© 2026 We Pay Mo. All rights reserved. Registered South African Automobile Enterprise.</span>
            <div className="flex gap-4">
              <span className="hover:text-white transition-colors cursor-pointer">Terms & Conditions</span>
              <span>•</span>
              <span className="hover:text-white transition-colors cursor-pointer">Privacy Protocol</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
