import React, { useState } from "react";
import { Listing } from "../types";
import { SOUTH_AFRICAN_DATA } from "../data";
import { Calendar, Gauge, MessageSquare, Phone, Mail, MapPin, ZoomIn, X, Heart } from "lucide-react";

interface ListingCardProps {
  listing: Listing;
  id?: string;
  key?: string | number;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const [showModal, setShowModal] = useState(false);
  const [liked, setLiked] = useState(false);

  // Parse price cleanly
  const formattedPrice = React.useMemo(() => {
    const num = parseFloat(listing.asking_price.replace(/[^\d]/g, ""));
    if (isNaN(num)) return listing.asking_price;
    return `R ${num.toLocaleString("en-ZA")}`;
  }, [listing.asking_price]);

  // Parse mileage cleanly
  const formattedMileage = React.useMemo(() => {
    const num = parseFloat(listing.mileage.replace(/[^\d]/g, ""));
    if (isNaN(num)) return `${listing.mileage} km`;
    return `${num.toLocaleString("en-ZA")} km`;
  }, [listing.mileage]);

  // Determine which image to show
  const coverPhoto = listing.vehicle_photos || SOUTH_AFRICAN_DATA.defaultPhotosByType[listing.vehicle_type || "Car"][0];

  const handleWhatsApp = () => {
    const number = listing.seller_phone.replace(/[^\d]/g, "");
    const cleanedNumber = number.startsWith("0") ? `27${number.slice(1)}` : number;
    const text = encodeURIComponent(
      `Hi ${listing.seller_name}, I saw your vehicle listing for the ${listing.year} ${listing.make} ${listing.model} (${formattedPrice}) on We Pay Mo. Is this Mo-tor still available?`
    );
    window.open(`https://wa.me/${cleanedNumber}?text=${text}`, "_blank");
  };

  const handleWhatsAppOffer = () => {
    const number = "27815997002"; // We Pay Mo default hotline
    const text = encodeURIComponent(
      `Yo We Pay Mo! I want to sell my ${listing.year} ${listing.make} ${listing.model} for ${formattedPrice}. Let's make a deal now now!`
    );
    window.open(`https://wa.me/${number}?text=${text}`, "_blank");
  };

  return (
    <>
      <div 
        id={`card-${listing.id}`}
        className="group relative bg-[#121214] border border-zinc-850 hover:border-[#f97316]/50 rounded-3xl shadow-xl hover:shadow-[#f97316]/5 overflow-hidden flex flex-col justify-between transition-all duration-300"
      >
        {/* Card Header Media */}
        <div className="relative aspect-video w-full bg-zinc-950 overflow-hidden">
          <img 
            src={coverPhoto} 
            alt={`${listing.year} ${listing.make} ${listing.model}`} 
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {/* Cover gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>

          {/* Type Badge */}
          <div className="absolute top-3 left-3 bg-[#0c0c0e]/95 border border-zinc-800 text-white text-[10px] font-black px-2.5 py-1 rounded-lg tracking-wider uppercase font-mono">
            {listing.vehicle_type}
          </div>

          {/* Optional gearbox badge */}
          {listing.transmission && (
            <div className="absolute top-3 right-3 bg-[#f97316] text-black text-[10px] font-black px-2.5 py-1 rounded-lg tracking-widest uppercase font-mono">
              {listing.transmission}
            </div>
          )}

          {/* Favorite button */}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setLiked(!liked);
            }} 
            className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-white hover:text-[#f97316] hover:bg-[#0c0c0e] active:scale-95 transition-all cursor-pointer border border-zinc-800"
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-orange-500 text-orange-500" : "text-gray-400"}`} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex-grow flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center text-[10px] text-zinc-400 font-bold uppercase tracking-wider gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
              <span>{listing.city}, {listing.province}</span>
            </div>
            
            <h3 className="font-heading font-black text-xl text-white tracking-tight line-clamp-1 group-hover:text-[#f97316] transition-colors leading-none uppercase">
              {listing.year} {listing.make}
            </h3>
            <p className="text-zinc-400 text-xs font-bold line-clamp-1 leading-none">
              {listing.model}
            </p>

            {/* Quick Specs */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-900">
              <div className="flex items-center gap-2 text-zinc-300">
                <Calendar className="w-4 h-4 text-[#f97316]" />
                <span className="text-xs font-bold font-mono">{listing.year} Model</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <Gauge className="w-4 h-4 text-[#f97316]" />
                <span className="text-xs font-bold font-mono truncate">{formattedMileage}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[9px] text-[#f97316] block font-mono font-black tracking-widest uppercase">EXPECTED VALUE</span>
                <span className="text-2xl font-heading font-black text-white group-hover:text-[#f97316] transition-colors tracking-tight leading-none block mt-1">
                  {formattedPrice}
                </span>
              </div>
              <div className="text-[10px] font-mono font-bold text-zinc-500">
                {new Date(listing.created_at || "").toLocaleDateString("en-ZA", { month: "short", day: "numeric" })}
              </div>
            </div>

            {/* CTA action button */}
            <button
              id={`btn-view-${listing.id}`}
              onClick={() => setShowModal(true)}
              className="w-full flex items-center justify-center gap-2 bg-[#09090b] hover:bg-black text-white border border-zinc-850 hover:border-zinc-700 text-xs font-black py-4 px-4 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
            >
              <ZoomIn className="w-4 h-4 text-[#f97316]" />
              <span>Full specs & contact</span>
            </button>
          </div>
        </div>
      </div>

      {/* Details Dialog Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-opacity">
          <div 
            id={`details-modal-${listing.id}`}
            className="bg-[#121214] border border-zinc-800 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-6 text-gray-100"
          >
            {/* Close Button */}
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white bg-[#09090b] border border-zinc-800 hover:border-zinc-700 p-2.5 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title Banner */}
            <div>
              <span className="bg-[#f97316]/10 text-[#f97316] border border-orange-500/20 text-[10px] font-black font-mono px-3 py-1.5 rounded-lg uppercase tracking-widest">
                {listing.vehicle_type} • {listing.transmission} Finish
              </span>
              <h2 className="text-3xl md:text-4xl font-heading font-black text-white uppercase tracking-tight mt-3 leading-none">
                {listing.year} {listing.make} {listing.model}
              </h2>
              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-zinc-400 font-bold uppercase">
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#f97316]" />
                  <span>{listing.city}, {listing.province}</span>
                </div>
                <span>•</span>
                <span>Uploaded {new Date(listing.created_at || "").toLocaleDateString("en-ZA", { year: "numeric", month: "long", day: "numeric" })}</span>
              </div>
            </div>

            {/* Visual Specs / Image Cover */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-zinc-900">
              {/* Cover photo container */}
              <div className="rounded-2xl overflow-hidden bg-zinc-950 aspect-video md:aspect-auto md:h-64 border border-zinc-850">
                <img 
                  src={coverPhoto} 
                  alt="Vehicle exterior focus" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Specification Specs List */}
              <div className="bg-[#09090b] rounded-2xl p-5 border border-zinc-850 flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase mb-4">MZANSI VEHICLE SPEC</h4>
                  
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-xs font-semibold">
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">Seller Expected Price</span>
                      <strong className="text-base font-bold text-white font-mono">{formattedPrice}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">Odometer Run</span>
                      <strong className="text-white font-mono">{formattedMileage}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">Transmission</span>
                      <strong className="text-white">{listing.transmission}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block text-[9px] uppercase font-bold">Colour Paint</span>
                      <strong className="text-white">{listing.colour}</strong>
                    </div>
                  </div>
                </div>

                {/* Seller Mini Bio Card */}
                <div className="pt-4 border-t border-zinc-900">
                  <span className="text-[9px] text-zinc-500 block font-mono font-black uppercase tracking-widest mb-1">REGISTERED SELLER</span>
                  <div className="font-extrabold text-white text-sm">{listing.seller_name}</div>
                  <div className="text-[10px] text-zinc-400 font-medium">Accepting chats via {listing.contact_preference}</div>
                </div>
              </div>
            </div>

            {/* Additional photos if present */}
            {(listing.vehicle_photos_2 || listing.interior_photo || listing.license_disk) && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase">EXTRA UPLOADED ATTACHMENTS</h4>
                <div className="grid grid-cols-3 gap-4">
                  {listing.vehicle_photos_2 && (
                    <div className="bg-zinc-950 rounded-xl overflow-hidden aspect-video border border-zinc-850">
                      <img src={listing.vehicle_photos_2} alt="Alternate exterior view 2" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {listing.interior_photo && (
                    <div className="bg-zinc-950 rounded-xl overflow-hidden aspect-video border border-zinc-850">
                      <img src={listing.interior_photo} alt="Interior dashboard focus" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  )}
                  {listing.license_disk && (
                    <div className="relative bg-[#09090b] rounded-xl overflow-hidden aspect-video border border-zinc-850 group">
                      <img src={listing.license_disk} alt="S.A. license disk proof" referrerPolicy="no-referrer" className="w-full h-full object-cover blur-md hover:blur-none transition-all duration-300" />
                      <div className="absolute inset-0 bg-[#0c0c0e]/80 flex items-center justify-center opacity-100 group-hover:opacity-0 transition-opacity">
                        <span className="text-[9px] text-[#f97316] font-mono font-bold uppercase tracking-wider">License Disk</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Wear condition description */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase">VEHICLE CONDITION & WEAR DETAILS</h4>
              <div className="bg-[#09090b] border border-zinc-850 rounded-xl p-4 text-zinc-300 text-xs leading-relaxed whitespace-pre-wrap font-semibold">
                {listing.vehicle_condition || "Seller reported this Mo-tor as in lekker 100% working condition."}
              </div>
            </div>

            {/* Additional Remarks */}
            {listing.additional_info && (
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono font-black tracking-widest text-[#f97316] uppercase">EXTRA NOTES</h4>
                <div className="bg-[#09090b] border border-zinc-850 rounded-xl p-4 text-zinc-400 text-xs leading-relaxed whitespace-pre-wrap font-semibold">
                  {listing.additional_info}
                </div>
              </div>
            )}

            {/* Contact Actions Footer */}
            <div className="pt-6 border-t border-zinc-900">
              <span className="text-[9px] font-mono font-black text-zinc-500 uppercase block tracking-widest mb-3">CONNECT WITH THIS SELLER RIGHT NOW</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-semibold">
                
                {/* Chat via whatsapp */}
                <button
                  onClick={handleWhatsApp}
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-emerald-600 text-white font-black text-xs py-4 px-4 rounded-xl uppercase tracking-wider transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-white" />
                  <span>WhatsApp Chat</span>
                </button>

                {/* Let We Pay Mo handle it */}
                <button
                  onClick={handleWhatsAppOffer}
                  className="flex items-center justify-center gap-2 bg-[#f97316] hover:bg-orange-600 text-black font-black text-xs py-4 px-4 rounded-xl uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-orange-500/10"
                >
                  <Phone className="w-4 h-4" />
                  <span>Sell to We Pay Mo Direct</span>
                </button>

              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
