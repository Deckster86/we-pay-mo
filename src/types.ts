export type VehicleType = "Car" | "SUV" | "Bakkie / LDV" | "Motorcycle" | "Hatchback" | "Sedan" | "Other";

export interface Listing {
  id?: string;
  vehicle_type: VehicleType;
  make: string;
  model: string;
  year: string;
  mileage: string;
  transmission: "Manual" | "Automatic";
  colour: string;
  asking_price: string;
  vehicle_condition: string;
  vehicle_photos: string; // Base64 or placeholder URL
  vehicle_photos_2?: string; // Optional second photo base64/URL
  license_disk?: string; // Optional license disk photo base64/URL
  interior_photo?: string; // Optional interior photo base64/URL
  seller_name: string;
  seller_phone: string;
  email: string;
  province: string;
  city: string;
  contact_preference: "WhatsApp" | "Phone Call" | "Email";
  additional_info?: string;
  created_at?: string;
}

export interface ValuationFactor {
  factor: string;
  impact: "Positive" | "Negative" | "Neutral";
  detail: string;
}

export interface ValuationResult {
  suggestedMinPrice: number;
  suggestedMaxPrice: number;
  marketDemandSignal: "High" | "Medium" | "Low";
  marketDemandReason: string;
  valuationFactors: ValuationFactor[];
  listingImprovementTips: string[];
  estimatedQuickSalePrice: number;
}
