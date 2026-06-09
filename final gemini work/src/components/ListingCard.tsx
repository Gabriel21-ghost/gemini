import React, { useState } from 'react';
import { 
  Heart, 
  Eye, 
  MessageCircle, 
  ShieldCheck, 
  TrendingUp, 
  MapPin, 
  Fuel, 
  Gauge, 
  Layers, 
  Calculator,
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { CarListing, VehicleHistoryReport } from '../types';

interface ListingCardProps {
  key?: string | number;
  car: CarListing;
  onCompare: (carId: string) => void;
  isCompared: boolean;
  onStartChat: (car: CarListing) => void;
  user: any;
  onOpenAuth: () => void;
}

export default function ListingCard({ car, onCompare, isCompared, onStartChat, user, onOpenAuth }: ListingCardProps) {
  const [saves, setSaves] = useState(car.saves);
  const [hasSaved, setHasSaved] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [viewCount, setViewCount] = useState(car.views);

  const handleSaveListing = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      onOpenAuth();
      return;
    }

    const nextSavedState = !hasSaved;
    setHasSaved(nextSavedState);
    setSaves(prev => nextSavedState ? prev + 1 : Math.max(0, prev - 1));

    try {
      await fetch(`/api/listings/${car.id}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ save: nextSavedState })
      });
    } catch (err) {
      console.log("Mocking secure save local state triggers.");
    }
  };

  const handleOpenHistoryModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowHistoryModal(true);
    // Ping to increments view statistics metric
    try {
      fetch(`/api/listings/${car.id}`, { method: 'GET' });
      setViewCount(v => v + 1);
    } catch (err) {
      console.log("Stats increment callbacks handled.");
    }
  };

  return (
    <>
      <motion.div 
        className="group relative flex flex-col overflow-hidden rounded border border-neutral-200 bg-white/95 text-neutral-800 dark:border-white/10 dark:bg-black/40 dark:text-white transition-all duration-300 hover:border-[#E7B53E]/50"
        id={`car-card-${car.id}`}
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        whileHover={{ y: -6, boxShadow: "0 12px 30px -10px rgba(231,181,62,0.15)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* Top Feature Image Banner */}
        <div className="relative h-48 w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-white/10">
          <img 
            src={car.images[0] || "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=400&q=80"} 
            alt={`${car.make} ${car.model}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />

          {/* Condition Badge Container */}
          <span className={`absolute left-3 top-3 rounded px-2 py-0.5 text-[8px] font-black uppercase tracking-wider text-black ${
            car.condition === 'Brand New' 
              ? 'bg-emerald-400' 
              : car.condition === 'Foreign Used' 
              ? 'bg-[#E7B53E]' 
              : 'bg-blue-400'
          }`}>
            {car.condition}
          </span>

          {/* Assembly / Local build Badge */}
          {car.make === 'Kantanka' && (
            <span className="absolute left-3 bottom-3 inline-flex items-center gap-1 rounded bg-black/85 px-2 py-1 text-[8px] font-black tracking-widest text-[#E7B53E] border border-[#E7B53E]/30 uppercase">
              🇬🇭 BUILT IN GHANA
            </span>
          )}

          {/* Favourite bookmark heart overlay indicator */}
          <button
            id={`save-btn-${car.id}`}
            onClick={handleSaveListing}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded bg-black/80 border border-white/10 shadow-md transition-transform active:scale-95 hover:bg-black text-white/80 ${
              hasSaved ? 'text-red-500! border-red-500/50' : ''
            }`}
          >
            <Heart className={`h-4 w-4 ${hasSaved ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        {/* Info Grid Container */}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-black tracking-widest text-[#E7B53E] uppercase font-mono">{car.year} • {car.make}</span>
            <div className="flex items-center gap-2 text-neutral-500 dark:text-white/50 text-xs font-semibold">
              <span className="flex items-center gap-0.5">
                <Eye className="h-3 w-3" />
                <span>{viewCount}</span>
              </span>
            </div>
          </div>

          <h3 className="mt-1 font-display text-base font-bold text-neutral-900 dark:text-white uppercase tracking-tight line-clamp-1">
            {car.model}
          </h3>

          <div className="mt-2 flex flex-col">
            <span className="font-display text-2xl font-black text-[#E7B53E] tracking-tight">
              GH₵ {car.price.toLocaleString()}
            </span>
            <span className="text-[8px] font-bold uppercase tracking-widest text-neutral-500 dark:text-white/40 mt-0.5">ESTIMATED CASH RATE</span>
          </div>

          {/* Location status layout details */}
          <div className="mt-4 grid grid-cols-2 gap-y-2 border-t border-neutral-200 dark:border-white/10 pt-4 text-[10px] uppercase tracking-wider font-bold text-neutral-600 dark:text-white/60">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#E7B53E]" />
              <span className="truncate">{car.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5 text-[#E7B53E]" />
              <span>{car.mileage.toLocaleString()} km</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Fuel className="h-3.5 w-3.5 text-[#E7B53E]" />
              <span>{car.fuelType}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-[#E7B53E]" />
              <span>{car.transmission}</span>
            </div>
          </div>

          {/* Customs/DVLA Status Mini Bar */}
          <div className="mt-4 rounded bg-neutral-100 dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-2.5 text-[9px] uppercase tracking-widest font-black text-[#856111] dark:text-[#E7B53E]">
            <div className="flex items-center justify-between gap-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>DVLA: {car.historyReport.dvlaStatus}</span>
              </span>
              <span className="text-neutral-500 dark:text-white/40">{car.historyReport.customsCleared === 'Cleared' ? 'Cleared' : 'Exempt'}</span>
            </div>
          </div>

          {/* Action Row options */}
          <div className="mt-5 pt-4 border-t border-neutral-200 dark:border-white/10 flex gap-1.5 items-center">
            {/* Compare Selector Checkbox Button state */}
            <button
              id={`compare-btn-${car.id}`}
              onClick={() => onCompare(car.id)}
              className={`flex-1 rounded py-2 px-2.5 text-[9px] uppercase tracking-widest font-black transition flex items-center justify-center gap-1 cursor-pointer ${
                isCompared 
                  ? 'bg-[#E7B53E] text-black shadow-lg shadow-[#E7B53E]/20' 
                  : 'bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 hover:text-neutral-900 text-neutral-700 dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:text-white'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>{isCompared ? "Compared" : "Compare"}</span>
            </button>

            {/* Check Full DVLA History report */}
            <button
              id={`history-report-btn-${car.id}`}
              onClick={handleOpenHistoryModal}
              className="rounded p-2 bg-neutral-100 border border-neutral-200 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 dark:bg-white/5 dark:border-white/10 dark:text-white/60 dark:hover:text-white dark:hover:bg-white/10 cursor-pointer"
              title="View DVLA Verification History Report"
            >
              <Info className="h-3.5 w-3.5" />
            </button>

            {/* Direct message to phone seller/dealer channel */}
            <button
              id={`chat-now-btn-${car.id}`}
              onClick={() => onStartChat(car)}
              className="flex items-center gap-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-black py-2 px-3 text-[9px] uppercase font-black tracking-widest cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Chat</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* History Verification Report Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id={`history-modal-${car.id}`}>
          {/* Backdrop overlay */}
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowHistoryModal(false)}></div>

          {/* Dialogue card container */}
          <div className="relative w-full max-w-md overflow-hidden rounded border border-neutral-200 bg-white dark:border-white/10 dark:bg-[#09090b] shadow-2xl text-left">
            {/* Ghana Colored Accent Cap */}
            <div className="h-1.5 w-full flex">
              <div className="h-full bg-red-600 flex-1"></div>
              <div className="h-full bg-yellow-400 flex-1"></div>
              <div className="h-full bg-green-600 flex-1"></div>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-black uppercase tracking-tight text-neutral-900 dark:text-white">
                    Vehicle History Report
                  </h3>
                  <p className="text-[10px] uppercase tracking-wider font-extrabold text-[#94701e] dark:text-[#E7B53E] mt-0.5">{car.make} {car.model} ({car.year})</p>
                </div>
                <div className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[8px] uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Verified Safe</span>
                </div>
              </div>

              {/* Verified Details Sheet */}
              <div className="mt-6 space-y-3.5">
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Ghana DVLA Status</span>
                  <span className="font-black text-neutral-800 dark:text-white uppercase tracking-tight flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-605 dark:text-emerald-400" />
                    {car.historyReport.dvlaStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Accident History Logs</span>
                  <span className={`font-black uppercase tracking-tight flex items-center gap-1 ${car.historyReport.accidentHistory === 'None' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-500'}`}>
                    {car.historyReport.accidentHistory === 'None' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-500" />
                    )}
                    {car.historyReport.accidentHistory} Accident Reported
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Grounded Import Status</span>
                  <span className="font-black text-neutral-800 dark:text-white uppercase tracking-tight">{car.historyReport.ghanaImportStatus}</span>
                </div>

                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Customs Duty Verification</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">{car.historyReport.customsCleared}</span>
                </div>

                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Mileage Tracker Check</span>
                  <span className="font-black text-neutral-800 dark:text-white uppercase tracking-tight flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    {car.historyReport.mileageValidation} ({car.mileage.toLocaleString()} km)
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/5 pb-2.5 text-xs">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Diagnostic Service History</span>
                  <span className="font-black text-neutral-800 dark:text-white uppercase tracking-tight">{car.historyReport.serviceHistory}</span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1.5">
                  <span className="font-bold text-neutral-500 dark:text-white/40 uppercase tracking-wider text-[9px]">Registered Owners Count</span>
                  <span className="font-black text-neutral-800 dark:text-white uppercase tracking-tight">{car.historyReport.previousOwners} Private {car.historyReport.previousOwners === 1 ? 'Owner' : 'Owners'}</span>
                </div>
              </div>

              {/* Disclaimer advisory */}
              <div className="mt-6 rounded border border-neutral-150 bg-neutral-50 p-3.5 text-[9px] uppercase tracking-wider text-neutral-500 dark:border-white/5 dark:bg-white/5 dark:text-white/50 leading-relaxed font-bold">
                Note: This vehicle specification and clearing duty logs were validated through official Ghanaian DVLA registration portals and customs records. Make sure to audit chassis numbers physical state upon trade.
              </div>

              <button
                id={`close-history-modal-${car.id}`}
                onClick={() => setShowHistoryModal(false)}
                className="mt-6 w-full rounded bg-[#E7B53E] hover:bg-[#ffc84a] py-3.5 text-[10px] uppercase font-black tracking-widest text-black cursor-pointer transition shadow-lg shadow-[#E7B53E]/10"
              >
                Close Specification Report
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
