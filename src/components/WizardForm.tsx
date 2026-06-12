import React, { useState, useEffect } from "react";
import { SOUTH_AFRICAN_DATA } from "../data";
import { Listing, VehicleType } from "../types";
import { supabase } from "../lib/supabase";
import { 
  PlusCircle, 
  Upload, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Info,
  DollarSign,
  RefreshCw,
  Sparkles
} from "lucide-react";

interface WizardFormProps {
  onSuccess: (newListing: Listing) => void;
  autofillData: any;
  setAutofillData: (data: any) => void;
}

export default function WizardForm({ onSuccess, autofillData, setAutofillData }: WizardFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State (Single Page layout matching We Pay Mo)
  const [formData, setFormData] = useState({
    vehicle_type: "Car" as VehicleType,
    make: "",
    model: "",
    year: "2020",
    mileage: "",
    transmission: "Automatic" as "Manual" | "Automatic",
    colour: "White",
    asking_price: "",
    vehicle_condition: "",
    vehicle_photos: "",
    vehicle_photos_2: "",
    license_disk: "",
    interior_photo: "",
    seller_name: "",
    seller_phone: "",
    email: "",
    province: "Gauteng",
    city: "",
    contact_preference: "WhatsApp" as "WhatsApp" | "Phone Call" | "Email",
    additional_info: ""
  });

  // Track file upload preview names
  const [fileNames, setFileNames] = useState<Record<string, string>>({
    vehicle_photos: "",
    vehicle_photos_2: "",
    license_disk: "",
    interior_photo: ""
  });

  // Track raw File objects to upload them to Supabase Storage during submission
  const [uploadedFileObjects, setUploadedFileObjects] = useState<Record<string, File>>({});

  // Apply autofill parameters if they derive from an active Valuation Report
  useEffect(() => {
    if (autofillData) {
      setFormData((prev) => ({
        ...prev,
        vehicle_type: autofillData.vehicle_type || prev.vehicle_type,
        make: autofillData.make || prev.make,
        model: autofillData.model || prev.model,
        year: autofillData.year || prev.year,
        mileage: autofillData.mileage || prev.mileage,
        transmission: autofillData.transmission || prev.transmission,
        colour: autofillData.colour || prev.colour,
        vehicle_condition: autofillData.vehicle_condition || prev.vehicle_condition,
        asking_price: autofillData.asking_price || prev.asking_price
      }));
      
      // Clear parent reference
      setAutofillData(null);
    }
  }, [autofillData, setAutofillData]);

  // Derived options options list
  const suggestedMakes = SOUTH_AFRICAN_DATA.makesByType[formData.vehicle_type] || [];
  const suggestedModels = formData.make ? (SOUTH_AFRICAN_DATA.popularModels[formData.make] || []) : [];
  const suggestedCities = SOUTH_AFRICAN_DATA.citiesByProvince[formData.province] || [];

  // Reset city if province changes
  useEffect(() => {
    if (suggestedCities.length > 0) {
      setFormData((prev) => ({ ...prev, city: suggestedCities[0] }));
    }
  }, [formData.province]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileObjects((prev) => ({ ...prev, [fieldName]: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({ ...prev, [fieldName]: reader.result as string }));
        setFileNames((prev) => ({ ...prev, [fieldName]: file.name }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // Prevent duplicate submissions
    setError(null);

    // Validations
    if (!formData.make || !formData.model || !formData.mileage) {
      setError("Please input the Make, Model, and Mileage first, bru!");
      return;
    }
    if (!formData.seller_name || !formData.seller_phone || !formData.email) {
      setError("Please provide your contact name, cell number, and email so we can get back to you now now!");
      return;
    }
    if (!formData.asking_price) {
      setError("Please state your expected asking price, bru!");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please offer a valid email address (e.g., test@example.co.za) so we can stay in touch, bru!");
      return;
    }

    setLoading(true);

    try {
      // Connect to target Supabase Table
      const parsedYear = parseInt(formData.year, 10);
      const parsedMileage = parseInt(String(formData.mileage).replace(/[^\d]/g, ""), 10);
      const parsedAskingPrice = parseFloat(String(formData.asking_price).replace(/[^\d]/g, ""));

      if (isNaN(parsedYear) || isNaN(parsedMileage) || isNaN(parsedAskingPrice)) {
        throw new Error("Year, Mileage, and Asking Price must be valid numbers, bru!");
      }

      // Check if environment variables are initialized
      const isSupabaseConfigured = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
      if (!isSupabaseConfigured) {
        throw new Error(
          "Supabase environment variables (VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY) are missing. Please configure them in your Netlify / Environment setup."
        );
      }

      // 1. Helper function to upload files to Supabase Storage
      const uploadFileToSupabase = async (file: File, folderName: string): Promise<string> => {
        // Create unique filepath to guard against overlaps
        const fileExt = file.name.split('.').pop();
        const uniqueId = Math.random().toString(36).substring(2, 10);
        const fileName = `${Date.now()}-${uniqueId}.${fileExt}`;
        const filePath = `${folderName}/${fileName}`;

        const { data, error: uploadError } = await supabase.storage
          .from("vehicle_uploads")
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error(`Supabase Storage Upload Error for ${file.name}:`, uploadError);
          throw new Error(`Failed to upload ${file.name} to storage: ${uploadError.message}`);
        }

        const { data: publicUrlData } = supabase.storage
          .from("vehicle_uploads")
          .getPublicUrl(filePath);

        if (!publicUrlData?.publicUrl) {
          throw new Error(`Unable to generate public URL for uploaded file ${file.name}.`);
        }

        return publicUrlData.publicUrl;
      };

      // 2. Upload vehicle images and documents to Supabase Storage and get their returned URL references.
      console.log("Saving uploaded files to Supabase Storage...");
      
      let finalPhotosUrl = "";
      if (uploadedFileObjects["vehicle_photos"]) {
        finalPhotosUrl = await uploadFileToSupabase(uploadedFileObjects["vehicle_photos"], "photos");
      } else {
        // Fallback default image from SOUTH_AFRICAN_DATA
        const defaults = SOUTH_AFRICAN_DATA.defaultPhotosByType[formData.vehicle_type] || SOUTH_AFRICAN_DATA.defaultPhotosByType["Car"];
        finalPhotosUrl = defaults[0];
      }

      let finalPhotos2Url = null;
      if (uploadedFileObjects["vehicle_photos_2"]) {
        finalPhotos2Url = await uploadFileToSupabase(uploadedFileObjects["vehicle_photos_2"], "photos_2");
      }

      let finalLicenseDiskUrl = null;
      if (uploadedFileObjects["license_disk"]) {
        finalLicenseDiskUrl = await uploadFileToSupabase(uploadedFileObjects["license_disk"], "license_disk");
      }

      let finalInteriorPhotoUrl = null;
      if (uploadedFileObjects["interior_photo"]) {
        finalInteriorPhotoUrl = await uploadFileToSupabase(uploadedFileObjects["interior_photo"], "interior");
      }

      console.log("File URLs successfully generated:", {
        finalPhotosUrl,
        finalPhotos2Url,
        finalLicenseDiskUrl,
        finalInteriorPhotoUrl
      });

      // 3. Save the submission values with their physical storage links into Supabase PostgreSQL table
      console.log("Saving form details to vehicle_submissions table...");
      const { data: dbData, error: dbError } = await supabase
        .from("vehicle_submissions")
        .insert([
          {
            vehicle_type: formData.vehicle_type,
            make: formData.make,
            model: formData.model,
            year: parsedYear,
            mileage: parsedMileage,
            transmission: formData.transmission,
            colour: formData.colour,
            asking_price: parsedAskingPrice,
            vehicle_condition: formData.vehicle_condition || "",
            vehicle_photos: finalPhotosUrl,
            vehicle_photos_2: finalPhotos2Url,
            license_disk: finalLicenseDiskUrl,
            interior_photo: finalInteriorPhotoUrl,
            seller_name: formData.seller_name,
            seller_phone: formData.seller_phone,
            email: formData.email,
            province: formData.province,
            city: formData.city,
            contact_preference: formData.contact_preference,
            additional_info: formData.additional_info || ""
          }
        ])
        .select();

      if (dbError) {
        throw new Error(dbError.message || dbError.details || "Database rejected insert operation.");
      }

      console.log("Database write succeeded:", dbData);

      // Local mock payload updates to immediately show the listing on the screen in UI
      const payload: Listing = {
        ...formData,
        asking_price: formData.asking_price,
        vehicle_photos: finalPhotosUrl,
        vehicle_photos_2: finalPhotos2Url || "",
        license_disk: finalLicenseDiskUrl || "",
        interior_photo: finalInteriorPhotoUrl || ""
      };

      // If Supabase is successful, sync locally if supported, otherwise complete successfully
      try {
        const response = await fetch("/api/listings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const contentType = response.headers.get("content-type");
        if (response.ok && contentType && contentType.includes("application/json")) {
          const bodyData = await response.json();
          if (bodyData && bodyData.listing) {
            onSuccess(bodyData.listing);
          } else {
            onSuccess(payload);
          }
        } else {
          console.warn("[Local Sync Warning] Local server /api/listings did not return JSON. Running in a static host environment (like Netlify). Completing flow using direct client state update, bru!");
          onSuccess(payload);
        }
      } catch (localSyncErr) {
        // Fallback simple onSuccess trigger to display locally
        console.warn("[Local Sync Error] Failed to sync locally:", localSyncErr);
        onSuccess(payload);
      }

    } catch (err: any) {
      console.error("[DETAILED DEVELOPMENT RUNTIME ERROR]:", err);
      setError(err.message || "An error occurred during secure database save.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      
      {/* Dynamic Header */}
      <div className="text-center space-y-3 mb-10">
        <span className="bg-orange-500/10 text-[#f97316] font-mono text-[10px] font-bold tracking-wider uppercase px-4 py-2 rounded-full border border-orange-500/20">
          🚀 Let's get this done, bru!
        </span>
        <h2 className="text-4xl md:text-6xl font-black font-heading tracking-tight text-white uppercase leading-none">
          SELL YOUR <span className="text-[#f97316]">MO-TOR</span>
        </h2>
        <p className="text-xl font-bold text-gray-400">
          to <span className="text-white hover:text-[#f97316] transition-colors">We Pay Mo</span>
        </p>
        <p className="text-gray-400 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
          Eish, your car is just sitting there losing value every day! Fill in the form below, send us some pics of your Mo-tor, and we'll come to you gou gou. No stress, no drama — just <span className="text-[#f97316] font-bold">lekker money</span> in your pocket. Yoh!
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 md:p-10 shadow-2xl relative space-y-10">
        
        {/* Form Title banner */}
        <div className="border-b border-zinc-800 pb-6">
          <h3 className="text-xl md:text-2xl font-black font-heading uppercase text-white tracking-wide">
            VEHICLE & SELLER DETAILS
          </h3>
          <p className="text-xs text-[#f97316] font-mono font-bold mt-1 tracking-wider">
            Fill in the info below and we'll get back to you now now!
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 text-red-400 border border-red-500/20 rounded-2xl text-xs flex gap-3 items-center">
            <Info className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: ABOUT MY MO-TOR */}
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="bg-[#f97316] hover:bg-orange-600 text-black font-mono text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-lg">
              STEP 1
            </span>
            <h4 className="text-sm font-black text-white font-mono uppercase tracking-wider">
              ABOUT YOUR MO-TOR
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Vehicle Type select */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                VEHICLE TYPE *
              </label>
              <select
                name="vehicle_type"
                value={formData.vehicle_type}
                onChange={(e) => setFormData(prev => ({ ...prev, vehicle_type: e.target.value as VehicleType, make: "", model: "" }))}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
              >
                {SOUTH_AFRICAN_DATA.vehicleTypes.map((type) => (
                  <option key={type} className="bg-[#121214]" value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Make Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                MAKE / BRAND *
              </label>
              <select
                name="make"
                required
                value={formData.make}
                onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value, model: "" }))}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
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
                <option className="bg-[#121214]" value="Renault">Renault</option>
                <option className="bg-[#121214]" value="BMW">BMW</option>
                <option className="bg-[#121214]" value="Volkswagen">Volkswagen</option>
                <option className="bg-[#121214]" value="Toyota">Toyota</option>
                <option className="bg-[#121214]" value="Other">Other / Custom</option>
              </select>
            </div>

            {/* Model Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                MODEL *
              </label>
              <div className="relative">
                {suggestedModels.length > 0 ? (
                  <select
                    name="model"
                    required
                    value={formData.model}
                    onChange={handleInputChange}
                    className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
                  >
                    <option value="">-- Choose Model (e.g. Hilux, Polo) --</option>
                    {suggestedModels.map((m) => (
                      <option key={m} className="bg-[#121214]" value={m}>{m}</option>
                    ))}
                    <option className="bg-[#121214]" value="Other">Other / Custom</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    name="model"
                    required
                    placeholder="e.g. Hilux, Golf 7, 3 Series..."
                    value={formData.model}
                    onChange={handleInputChange}
                    className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
                  />
                )}
              </div>
            </div>

            {/* Year registration */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                YEAR *
              </label>
              <select
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
              >
                {Array.from({ length: 27 }, (_, i) => String(2026 - i)).map((yr) => (
                  <option key={yr} className="bg-[#121214]" value={yr}>{yr}</option>
                ))}
              </select>
            </div>

            {/* Mileage */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                MILEAGE (KM) *
              </label>
              <input
                type="number"
                name="mileage"
                required
                min="0"
                placeholder="e.g. 85000"
                value={formData.mileage}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
              />
            </div>

            {/* Transmission */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                TRANSMISSION
              </label>
              <select
                name="transmission"
                value={formData.transmission}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
              >
                <option className="bg-[#121214]" value="Automatic">Automatic</option>
                <option className="bg-[#121214]" value="Manual">Manual</option>
              </select>
            </div>

            {/* Colour selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                COLOUR
              </label>
              <input
                type="text"
                name="colour"
                placeholder="e.g. White, Black, Silver..."
                value={formData.colour}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
              />
            </div>

            {/* Asking Price ZAR */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                ASKING PRICE (R) *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-xs font-bold text-[#f97316]">R</span>
                <input
                  type="number"
                  name="asking_price"
                  required
                  placeholder="Your expected price..."
                  value={formData.asking_price}
                  onChange={handleInputChange}
                  className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl pl-8 pr-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
                />
              </div>
            </div>

          </div>

          {/* Condition & Extra details */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
              VEHICLE CONDITION & EXTRA INFO
            </label>
            <textarea
              name="vehicle_condition"
              rows={3}
              placeholder="Eish, tell us about any damage, service history, modifications, or anything else we should know about this Mo-tor."
              value={formData.vehicle_condition}
              onChange={handleInputChange}
              className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl p-4 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all leading-relaxed"
            ></textarea>
          </div>

        </div>

        {/* STEP 2: UPLOAD PHOTOS */}
        <div className="space-y-6 pt-4 border-t border-zinc-800/80">
          <div className="flex items-center gap-3">
            <span className="bg-[#f97316] hover:bg-orange-600 text-black font-mono text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-lg">
              STEP 2
            </span>
            <h4 className="text-sm font-black text-white font-mono uppercase tracking-wider">
              UPLOAD PHOTOS OF YOUR MO-TOR
            </h4>
          </div>
          <p className="text-xs text-zinc-400 font-medium">
            Yoh, pictures speak louder than words! Upload vehicle photos — max 10MB total.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Foto 1 */}
            <div className="bg-[#09090b] rounded-xl p-4 border border-zinc-800/70 hover:border-[#f97316]/50 transition-all text-center relative cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "vehicle_photos")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center justify-center py-3">
                <Upload className="w-5 h-5 text-gray-500 mb-2 group-hover:text-[#f97316] transition-colors" />
                <span className="text-[11px] font-black text-gray-300 block">VEHICLE PHOTOS *</span>
                <span className="text-[9px] text-gray-500 mt-1 truncate max-w-[140px]">
                  {fileNames.vehicle_photos || "Choose File"}
                </span>
              </div>
              {formData.vehicle_photos && (
                <div className="mt-1 text-[9px] font-bold text-[#f97316] bg-orange-500/10 px-2 py-1 rounded inline-block">
                  ✓ Photo Loaded
                </div>
              )}
            </div>

            {/* Foto 2 */}
            <div className="bg-[#09090b] rounded-xl p-4 border border-zinc-800/70 hover:border-[#f97316]/50 transition-all text-center relative cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "vehicle_photos_2")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center justify-center py-3">
                <Upload className="w-5 h-5 text-gray-500 mb-2 group-hover:text-[#f97316] transition-colors" />
                <span className="text-[11px] font-black text-gray-300 block">MORE VEHICLE PHOTOS</span>
                <span className="text-[9px] text-gray-500 mt-1 truncate max-w-[140px]">
                  {fileNames.vehicle_photos_2 || "Choose File"}
                </span>
              </div>
              {formData.vehicle_photos_2 && (
                <div className="mt-1 text-[9px] font-bold text-[#f97316] bg-orange-500/10 px-2 py-1 rounded inline-block">
                  ✓ Photo Loaded
                </div>
              )}
            </div>

            {/* Foto 3 */}
            <div className="bg-[#09090b] rounded-xl p-4 border border-zinc-800/70 hover:border-[#f97316]/50 transition-all text-center relative cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "license_disk")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center justify-center py-3">
                <Upload className="w-5 h-5 text-gray-500 mb-2 group-hover:text-[#f97316] transition-colors" />
                <span className="text-[11px] font-black text-gray-300 block">LICENSE DISK PHOTO *</span>
                <span className="text-[9px] text-gray-500 mt-1 truncate max-w-[140px]">
                  {fileNames.license_disk || "Choose File"}
                </span>
              </div>
              {formData.license_disk && (
                <div className="mt-1 text-[9px] font-bold text-[#f97316] bg-orange-500/10 px-2 py-1 rounded inline-block">
                  ✓ Photo Loaded
                </div>
              )}
            </div>

            {/* Foto 4 */}
            <div className="bg-[#09090b] rounded-xl p-4 border border-zinc-800/70 hover:border-[#f97316]/50 transition-all text-center relative cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, "interior_photo")}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              <div className="flex flex-col items-center justify-center py-3">
                <Upload className="w-5 h-5 text-gray-500 mb-2 group-hover:text-[#f97316] transition-colors" />
                <span className="text-[11px] font-black text-gray-300 block">INTERIOR / DASHBOARD PHOTO</span>
                <span className="text-[9px] text-gray-500 mt-1 truncate max-w-[140px]">
                  {fileNames.interior_photo || "Choose File"}
                </span>
              </div>
              {formData.interior_photo && (
                <div className="mt-1 text-[9px] font-bold text-[#f97316] bg-orange-500/10 px-2 py-1 rounded inline-block">
                  ✓ Photo Loaded
                </div>
              )}
            </div>

          </div>
        </div>

        {/* STEP 3: DETAILS BRU */}
        <div className="space-y-6 pt-4 border-t border-zinc-800/80">
          <div className="flex items-center gap-3">
            <span className="bg-[#f97316] hover:bg-orange-600 text-black font-mono text-[10px] font-black tracking-widest uppercase px-3 py-1.5 rounded-lg">
              STEP 3
            </span>
            <h4 className="text-sm font-black text-white font-mono uppercase tracking-wider">
              YOUR DETAILS, BRU
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Full name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                FULL NAME *
              </label>
              <input
                type="text"
                name="seller_name"
                required
                placeholder="Your full name..."
                value={formData.seller_name}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
              />
            </div>

            {/* Cell */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                CELL NUMBER *
              </label>
              <input
                type="tel"
                name="seller_phone"
                required
                placeholder="e.g. 082 123 4567"
                value={formData.seller_phone}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                EMAIL ADDRESS *
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="your@email.co.za"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all"
              />
            </div>

            {/* Province selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                PROVINCE *
              </label>
              <select
                name="province"
                value={formData.province}
                onChange={handleInputChange}
                className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
              >
                {SOUTH_AFRICAN_DATA.provinces.map((prov) => (
                  <option key={prov} className="bg-[#121214]" value={prov}>{prov}</option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                CITY / TOWN *
              </label>
              {suggestedCities.length > 0 ? (
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold focus:outline-none focus:border-[#f97316] transition-all"
                >
                  <option value="">-- Choose City --</option>
                  {suggestedCities.map((c) => (
                    <option key={c} className="bg-[#121214]" value={c}>{c}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  name="city"
                  required
                  placeholder="e.g. Johannesburg, Cape Town, Durban..."
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-xs font-bold placeholder-zinc-600 focus:outline-none"
                />
              )}
            </div>

            {/* Notification preference */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                PREFERRED CONTACT METHOD
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["WhatsApp", "Phone Call", "Email"] as const).map((method) => (
                  <button
                    type="button"
                    key={method}
                    onClick={() => setFormData(prev => ({ ...prev, contact_preference: method }))}
                    className={`py-3 px-1 rounded-xl text-[10px] font-black tracking-tight border uppercase transition-all cursor-pointer ${
                      formData.contact_preference === method
                        ? "border-[#f97316] bg-[#f97316]/10 text-[#f97316]"
                        : "border-zinc-800 bg-[#09090b] text-gray-500 hover:text-white"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Anything else */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
              ANYTHING ELSE? (OPTIONAL)
            </label>
            <textarea
              name="additional_info"
              rows={2}
              value={formData.additional_info}
              onChange={handleInputChange}
              placeholder="Any extra info, questions, or special requests — lekker to let us know..."
              className="w-full bg-[#09090b] text-white border border-zinc-800 rounded-xl p-4 text-xs font-bold placeholder-zinc-600 focus:outline-none focus:border-[#f97316] transition-all leading-relaxed"
            ></textarea>
          </div>

        </div>

        {/* Submit action */}
        <div className="pt-8 border-t border-zinc-800/80 text-center space-y-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto bg-[#f97316] hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-black font-heading font-black tracking-tight uppercase px-12 py-5 rounded-full text-base md:text-lg shadow-xl shadow-orange-500/20 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Checking Deets...</span>
              </>
            ) : (
              <>
                <span>Send It — Get My Offer Now Now!</span>
              </>
            )}
          </button>
          
          <p className="text-[10px] text-zinc-500 font-medium">
            Your info is safe with us. We'll never share your details. Sharp!
          </p>
        </div>

      </form>
    </div>
  );
}
