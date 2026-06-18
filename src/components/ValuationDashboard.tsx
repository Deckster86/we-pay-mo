import React, { useState, useEffect } from "react";
import { SOUTH_AFRICAN_DATA } from "../data";
import { VehicleType, ValuationResult } from "../types";
import { 
  Gauge, 
  Sparkles, 
  TrendingUp, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle, 
  Coins, 
  ArrowRight, 
  RefreshCw, 
  BookmarkPlus,
  Compass
} from "lucide-react";

interface ValuationDashboardProps {
  onAutoFillListing: (formData: any) => void;
}

export default function ValuationDashboard({ onAutoFillListing }: ValuationDashboardProps) {
  // Form input stats
  const [vehicleType, setVehicleType] = useState<VehicleType>("Car");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("2020");
  const [mileage, setMileage] = useState("");
  const [transmission, setTransmission] = useState<"Manual" | "Automatic" | any>("Automatic");
  const [colour, setColour] = useState("White");
  const [vehicleCondition, setVehicleCondition] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [valuationData, setValuationData] = useState<ValuationResult | null>(null);

  // Suggested brands depending on type selection
  const suggestedMakes = SOUTH_AFRICAN_DATA.makesByType[vehicleType] || [];
  
  // Suggested models depending on brand selection
  const suggestedModels = make ? (SOUTH_AFRICAN_DATA.popularModels[make] || []) : [];

  // Handle make changes
  const handleMakeChange = (selectedMake: string) => {
    setMake(selectedMake);
    setModel(""); // reset model selection
  };

  // Run the valuation appraise
  const handleAppraise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!make || !model || !mileage) {
      setError("Please key in the Make, Model, and Mileage first, bru!");
      return;
    }

    setLoading(true);
    setError(null);
    setValuationData(null);

    try {
      const response = await fetch("/api/gemini/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_type: vehicleType,
          make,
          model,
          year,
          mileage,
          transmission,
          colour,
          vehicle_condition: vehicleCondition || "Full working daily drive with typical wear."
        })
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("AI valuation server endpoint is currently unreachable (received non-JSON response). The AI Appraiser requires the full-stack backend server to execute Gemini securely. If you are on a static host like Netlify, please ensure the custom Express backend is configured, bru!");
      }

      const bodyData = await response.json();
      if (!response.ok) {
        throw new Error(bodyData.error || "Failed to appraise vehicle.");
      }
      setValuationData(bodyData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during AI valuation. Please check that your GEMINI_API_KEY is configured.");
    } finally {
      setLoading(false);
    }
  };

  // Helper midpoint calculation
  const valuationMidpoint = valuationData 
    ? Math.round((valuationData.suggestedMinPrice + valuationData.suggestedMaxPrice) / 2)
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      
      {/* Parameters Input Form Section */}
      <div id="valuation-calculator" className="lg:col-span-5 bg-[#121214] rounded-3xl p-6 md:p-8 border border-zinc-850 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-[#f97316]/10 text-[#f97316] p-3 rounded-2xl border border-orange-500/10">
              <Sparkles className="w-5 h-5 text-[#f97316]" />
            </div>
            <div>
              <h3 className="font-heading font-black text-lg text-white uppercase tracking-tight">Appraisal Calculator</h3>
              <p className="text-xs text-zinc-400 font-bold">Instantly analyze real market value using Gemini AI</p>
            </div>
          </div>

          <form onSubmit={handleAppraise} className="space-y-4">
            
            {/* Vehicle Class Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Category</label>
              <div className="grid grid-cols-3 gap-2">
                {SOUTH_AFRICAN_DATA.vehicleTypes.slice(0, 6).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => {
                      setVehicleType(type);
                      setMake("");
                      setModel("");
                    }}
                    className={`py-3 rounded-xl text-xs font-black tracking-tight border uppercase transition-all cursor-pointer ${
                      vehicleType === type
                        ? "border-[#f97316] bg-[#f97316]/15 text-[#f97316]"
                        : "border-zinc-850 bg-[#09090b] text-gray-400 hover:text-white"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Make / Brand */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Brand</label>
                <select
                  required
                  value={make}
                  onChange={(e) => handleMakeChange(e.target.value)}
                  className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  <option value="">-- Choose Brand --</option>
                  {suggestedMakes.map((brandName) => (
                    <option key={brandName} className="bg-[#121214]" value={brandName}>{brandName}</option>
                  ))}
                  <option className="bg-[#121214]" value="Audi">Audi</option>
                  <option className="bg-[#121214]" value="Honda">Honda</option>
                  <option className="bg-[#121214]" value="Nissan">Nissan</option>
                  <option className="bg-[#121214]" value="Jeep">Jeep</option>
                  <option className="bg-[#121214]" value="Suzuki">Suzuki</option>
                  <option className="bg-[#121214]" value="Volkswagen">Volkswagen</option>
                  <option className="bg-[#121214]" value="BMW">BMW</option>
                  <option className="bg-[#121214]" value="Toyota">Toyota</option>
                  <option className="bg-[#121214]" value="Other">Other / Custom</option>
                </select>
              </div>

              {/* Model */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Model</label>
                {suggestedModels.length > 0 ? (
                  <select
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                  >
                    <option value="">-- Choose Model --</option>
                    {suggestedModels.map((m) => (
                      <option key={m} className="bg-[#121214]" value={m}>{m}</option>
                    ))}
                    <option className="bg-[#121214]" value="Other">Other / Custom</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ranger, Polo"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316]"
                  />
                )}
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">
              
              {/* Year registration */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider font-sans">Year Model</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  {Array.from({ length: 27 }, (_, i) => String(2026 - i)).map((yr) => (
                    <option key={yr} className="bg-[#121214]" value={yr}>{yr}</option>
                  ))}
                </select>
              </div>

              {/* Mileage */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Mileage (km)</label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="e.g. 75000"
                    value={mileage}
                    onChange={(e) => setMileage(e.target.value)}
                    className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316]"
                  />
                  <span className="absolute right-3.5 top-3 text-[10px] font-black text-gray-500 font-mono">km</span>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-2 gap-4">
              
              {/* Transmission */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Transmission</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["Manual", "Automatic"] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setTransmission(t)}
                      className={`py-2 rounded-xl text-[11px] font-black tracking-tight border uppercase transition-all cursor-pointer ${
                        transmission === t
                          ? "border-[#f97316] bg-[#f97316]/10 text-[#f97316]"
                          : "border-zinc-850 bg-[#09090b] text-gray-500 hover:text-white"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colour */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Paint Colour</label>
                <select
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl px-3 py-3 text-xs font-bold focus:outline-none focus:border-[#f97316]"
                >
                  {SOUTH_AFRICAN_DATA.colours.map((col) => (
                    <option key={col} className="bg-[#121214]" value={col}>{col}</option>
                  ))}
                </select>
              </div>

            </div>

            {/* Condition wear input deets */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Mechanical / Wear Condition</label>
              <textarea
                rows={3}
                placeholder="e.g. Full service record. Clean leather interior, tyre tread at 80%, minor scratch on driver side door panel..."
                value={vehicleCondition}
                onChange={(e) => setVehicleCondition(e.target.value)}
                className="w-full bg-[#09090b] text-white border border-zinc-855 rounded-xl p-3 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] leading-relaxed"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 cursor-pointer flex items-center justify-center gap-2 bg-[#f97316] hover:bg-orange-600 disabled:opacity-50 text-black font-heading font-black tracking-tight uppercase text-xs py-4 px-4 rounded-xl shadow-lg shadow-orange-500/10 active:scale-[0.98] transition-all"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                  <span>Generating Appraisal...</span>
                </>
              ) : (
                <>
                  <Gauge className="w-4 h-3.5 text-black" />
                  <span>Calculate Value Instantly</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-4 bg-rose-500/10 rounded-xl border border-rose-500/20 text-rose-300 text-xs flex gap-3 items-start mt-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="block font-bold">Appraisal Interrupted</strong>
                  <span>{error}</span>
                </div>
              </div>
            )}

          </form>
        </div>
      </div>

      {/* AI valuation output report */}
      <div className="lg:col-span-7 flex flex-col justify-stretch">
        {loading ? (
          <div className="bg-[#121214] border border-zinc-850 rounded-3xl p-8 flex flex-col justify-center items-center h-full min-h-[450px]">
            <div className="relative w-16 h-16 mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-zinc-900"></div>
              <div className="absolute inset-0 rounded-full border-4 border-[#f97316] border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-[#f97316]">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
            </div>
            <h4 className="text-lg font-heading font-black text-white uppercase">Assessing Car Market Value...</h4>
            <div className="text-zinc-500 text-xs mt-2 text-center max-w-sm px-6 font-bold leading-relaxed">
              Gemini AI is parsing recent classified sales data, dealer trade metrics, and South African seasonal trends to draw a highly realistic price report.
            </div>
            
            {/* Loading skeleton lines to look playful */}
            <div className="w-full max-w-xs space-y-3 mt-8">
              <div className="h-2 bg-[#09090b] rounded-full animate-pulse w-full"></div>
              <div className="h-2 bg-[#09090b] rounded-full animate-pulse w-5/6 mx-auto"></div>
              <div className="h-2 bg-[#09090b] rounded-full animate-pulse w-4/5 mx-auto"></div>
            </div>
          </div>
        ) : valuationData ? (
          <div className="space-y-6 h-full flex flex-col justify-between">
            
            {/* Range Card */}
            <div id="valuation-result-report" className="bg-[#121214] border border-[#f97316]/20 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex-grow flex flex-col justify-between space-y-6">
              
              <div className="flex justify-between items-start">
                <div>
                  <span className="bg-[#f97316]/10 text-[#f97316] border border-orange-500/20 text-[9px] font-black tracking-widest uppercase font-mono px-3 py-1.5 rounded-lg">
                    GEMINI VALUE MATRIX
                  </span>
                  <h4 className="text-2xl md:text-3xl font-heading font-black uppercase tracking-tight mt-3">
                    {year} {make} {model}
                  </h4>
                  <p className="text-xs text-zinc-400 font-bold uppercase mt-1">Ref Finish: {colour} • {transmission} • {parseFloat(mileage).toLocaleString("en-ZA")} km</p>
                </div>
                <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-mono">
                  <TrendingUp className="w-3.5 h-3.5" />
                  ZAR Base
                </div>
              </div>

              {/* Price bracket visualizations */}
              <div className="py-6 border-y border-zinc-900 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                
                {/* Low Price */}
                <div className="space-y-1">
                  <span className="text-[9px] text-zinc-500 font-mono font-black tracking-widest uppercase">MIN VALUE (QUICK SELL)</span>
                  <strong className="text-xl font-mono font-black text-gray-300 block">
                    R {valuationData.suggestedMinPrice.toLocaleString("en-ZA")}
                  </strong>
                </div>

                {/* Mid market point */}
                <div className="bg-gradient-to-tr from-[#1a1310] to-[#2d1b10] rounded-2xl p-4 border border-[#f97316]/30 text-center relative max-w-xs mx-auto w-full">
                  <span className="text-[10px] text-[#f97316] block font-mono font-black tracking-widest uppercase mb-1">RECOMMENDED PRICE</span>
                  <strong className="text-2xl font-heading font-black text-white">
                    R {valuationMidpoint.toLocaleString("en-ZA")}
                  </strong>
                  <div className="text-[9px] text-zinc-400 mt-2 font-black uppercase">Start list price range</div>
                </div>

                {/* High bracket */}
                <div className="md:text-right space-y-1">
                  <span className="text-[9px] text-zinc-500 font-mono font-black tracking-widest uppercase">MAX VALUE (TOP PRIVATE)</span>
                  <strong className="text-xl font-mono font-black text-gray-300 block">
                    R {valuationData.suggestedMaxPrice.toLocaleString("en-ZA")}
                  </strong>
                </div>

              </div>

              {/* Instant dealership sell-out price */}
              <div className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="bg-[#f97316]/10 text-[#f97316] p-3 rounded-xl border border-orange-500/10">
                    <Coins className="w-5 h-5 text-[#f97316]" />
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-500 block font-mono font-black uppercase tracking-wider">Estimated Dealer Quick Cash buyout</span>
                    <strong className="text-lg font-black text-white font-mono">R {valuationData.estimatedQuickSalePrice.toLocaleString("en-ZA")}</strong>
                    <span className="text-zinc-500 text-[9px] block font-semibold uppercase mt-0.5">Guaranteed fast cash payout on inspection</span>
                  </div>
                </div>

                {/* Transfer specifications to selling page */}
                <button
                  type="button"
                  id="btn-transfer-to-wizard"
                  onClick={() => onAutoFillListing({
                    vehicle_type: vehicleType,
                    make,
                    model,
                    year,
                    mileage,
                    transmission,
                    colour,
                    vehicle_condition: vehicleCondition || "AI-Appraised in great condition.",
                    asking_price: String(valuationMidpoint)
                  })}
                  className="bg-[#f97316] hover:bg-orange-600 text-black text-xs font-black py-4 px-5 rounded-full flex items-center gap-2 shadow-lg cursor-pointer active:scale-95 transition-all self-stretch sm:self-auto justify-center uppercase tracking-tight"
                >
                  <BookmarkPlus className="w-4 h-4 text-black" />
                  <span>Sell with Specs</span>
                  <ArrowRight className="w-3.5 h-3.5 text-black" />
                </button>
              </div>
            </div>

            {/* Demand Analysis & Factors */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
              
              {/* Demand Status Box */}
              <div className="md:col-span-12 bg-[#121214] rounded-3xl p-6 border border-zinc-850 shadow-md">
                <div className="flex items-start gap-4">
                  <div className={`p-3.5 rounded-2xl text-black ${
                    valuationData.marketDemandSignal === "High" ? "bg-emerald-500" :
                    valuationData.marketDemandSignal === "Medium" ? "bg-orange-500" :
                    "bg-amber-500"
                  }`}>
                    <TrendingUp className="w-6 h-6 text-black" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest font-mono">Market Demand Index</span>
                      <span className={`text-[9px] font-black px-2 py-0.5 rounded-lg uppercase ${
                        valuationData.marketDemandSignal === "High" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                        valuationData.marketDemandSignal === "Medium" ? "bg-orange-500/10 text-[#f97316] border border-orange-500/20" :
                        "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}>
                        {valuationData.marketDemandSignal}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-gray-300 leading-relaxed pt-1">
                      {valuationData.marketDemandReason}
                    </p>
                  </div>
                </div>
              </div>

              {/* Positive and negative Valuation Factors */}
              <div className="md:col-span-12 bg-[#121214] rounded-3xl p-6 border border-zinc-850 shadow-md space-y-4">
                <h5 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase">KEY VALUE DRIVERS AT PLAY</h5>
                <div className="space-y-3">
                  {valuationData.valuationFactors.map((f, i) => (
                    <div key={i} className="flex gap-3 p-3.5 rounded-xl border border-zinc-900 bg-[#09090b]/80">
                      <div className="mt-0.5">
                        {f.impact === "Positive" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : f.impact === "Negative" ? (
                          <AlertTriangle className="w-4 h-4 text-rose-400" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-zinc-400" />
                        )}
                      </div>
                      <div className="text-xs font-bold">
                        <strong className={`block font-extrabold truncate mb-0.5 ${
                          f.impact === "Positive" ? "text-emerald-400" :
                          f.impact === "Negative" ? "text-rose-400" :
                          "text-[#f97316]"
                        }`}>
                          {f.factor} ({f.impact} Impact)
                        </strong>
                        <span className="text-zinc-400 leading-relaxed font-semibold">{f.detail}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actionable performance and improvement tips */}
              <div className="md:col-span-12 bg-[#121214] rounded-3xl p-6 border border-zinc-850 shadow-md space-y-4">
                <h5 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase">GET THE TOP RAND SECURING TIPS</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {valuationData.listingImprovementTips.map((tip, i) => (
                    <div key={i} className="bg-[#09090b] p-3.5 rounded-xl text-xs text-zinc-400 font-semibold flex items-start gap-2 border border-zinc-900 leading-relaxed">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#f97316] mt-1.5 flex-shrink-0"></div>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        ) : (
          <div className="bg-[#121214] border border-zinc-850 rounded-3xl p-8 flex flex-col justify-center items-center h-full min-h-[450px] text-center">
            <div className="bg-[#09090b] rounded-2xl p-4 text-zinc-500 mb-4 border border-zinc-850">
              <Gauge className="w-10 h-10 text-[#f97316]" />
            </div>
            <h4 className="text-lg font-heading font-black text-white uppercase tracking-tight">No Active Appraisal Yet</h4>
            <p className="text-zinc-500 text-xs font-bold max-w-xs mt-1.5 leading-relaxed">
              Plug in your motor parameters and press the button on the left to pull an appraisal report immediately.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
