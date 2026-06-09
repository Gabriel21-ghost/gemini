import { 
  X, 
  ArrowLeftRight, 
  TrendingUp, 
  HelpCircle, 
  ShieldAlert, 
  ThumbsUp, 
  Compass, 
  BookmarkCheck,
  Award
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CarListing } from '../types';

interface ComparisonViewProps {
  comparedCars: CarListing[];
  onRemove: (carId: string) => void;
  onClear: () => void;
}

export default function ComparisonView({ comparedCars, onRemove, onClear }: ComparisonViewProps) {
  
  if (comparedCars.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-24 px-4 text-center" id="empty-compare-view">
        <ArrowLeftRight className="mx-auto h-12 w-12 text-[#E7B53E] animate-pulse mb-4" />
        <h3 className="font-display text-lg font-black uppercase tracking-widest text-[#E7B53E]">Compare side-by-side</h3>
        <p className="mt-3 text-xs uppercase tracking-wider text-white/50 leading-relaxed">Navigate to our Marketplace tab and click &ldquo;Compare&rdquo; on up to 3 cars. We will compare specifications and track GHS price trends visually.</p>
      </div>
    );
  }

  // Aggregate price history data points for Recharts area comparison curves
  const getCombinedTrendData = () => {
    const dates = ["Mar", "Apr", "May", "Jun"];
    return dates.map(dt => {
      const dataPoint: any = { name: dt };
      comparedCars.forEach(car => {
        const trend = car.priceTrend.find(pt => pt.date.startsWith(dt));
        dataPoint[`${car.make} ${car.model}`] = trend ? trend.avgPrice : car.price;
      });
      return dataPoint;
    });
  };

  const trendData = getCombinedTrendData();
  const colors = ["#E7B53E", "#10b981", "#3b82f6"];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" id="comparison-display">
      
      {/* Title block */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center text-left">
        <div>
          <h2 className="font-display text-2xl font-black uppercase tracking-tighter text-white flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[#E7B53E] animate-pulse" />
            <span>Specification Matrix</span>
          </h2>
          <p className="text-[10px] uppercase tracking-wider text-white/40 mt-1 font-bold">Mechanical status alignment, verified DVLA logs, and port clearance rates.</p>
        </div>
        <button
          id="clear-all-compare"
          onClick={onClear}
          className="rounded bg-white/5 border border-white/10 hover:bg-white/10 px-4 py-2 text-[10px] uppercase font-black tracking-widest text-white cursor-pointer"
        >
          Clear Grid
        </button>
      </div>

      {/* Side-by-side spec list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {comparedCars.slice(0, 3).map((car, index) => (
          <div 
            key={car.id} 
            className="relative rounded border border-white/10 bg-black/40 p-5 overflow-hidden text-left"
            id={`compare-card-${car.id}`}
          >
            {/* Top Close */}
            <button
              id={`remove-compare-${car.id}`}
              onClick={() => onRemove(car.id)}
              className="absolute right-3 top-3 rounded bg-black/80 border border-white/10 p-1 text-white/60 hover:text-white"
              title="Remove from compare list"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            {/* Accent Line with unique color based on index */}
            <div 
              className="h-1.5 -mx-5 -mt-5 mb-4"
              style={{ backgroundColor: colors[index] }}
            ></div>

            <div className="flex gap-4 mb-4">
              <img 
                src={car.images[0]} 
                alt={car.model} 
                className="h-14 w-20 rounded object-cover bg-[#0a0a0a] border border-white/10"
              />
              <div>
                <span className="text-[9px] font-black uppercase tracking-widest text-[#E7B53E] font-mono">{car.year} • {car.make}</span>
                <h4 className="font-display text-sm font-black text-white uppercase tracking-tight line-clamp-1">{car.model}</h4>
                <p className="mt-0.5 text-xs font-bold text-white/50">GH₵ {car.price.toLocaleString()}</p>
              </div>
            </div>

            {/* Spec Sheet grid */}
            <div className="space-y-3 px-1">
              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Condition status</span>
                <span className="font-black text-white">{car.condition}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Mileage status</span>
                <span className="font-black text-white">{car.mileage.toLocaleString()} km</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">DVLA Plate Logs</span>
                <span className="font-black text-emerald-400">{car.historyReport.dvlaStatus}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Tax cleared duty</span>
                <span className="font-black text-[#E7B53E]">{car.historyReport.customsCleared}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Assembly tag</span>
                <span className="font-black text-white">{car.historyReport.ghanaImportStatus}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Accidents status</span>
                <span className={`font-black ${car.historyReport.accidentHistory === 'None' ? 'text-emerald-400' : 'text-[#E7B53E]'}`}>{car.historyReport.accidentHistory}</span>
              </div>

              <div className="flex justify-between border-b border-white/5 pb-2 text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Engine size</span>
                <span className="font-black text-white">{car.engineSize}</span>
              </div>

              <div className="flex justify-between text-[11px] uppercase tracking-wider text-white/60">
                <span className="font-bold">Gearbox manual</span>
                <span className="font-black text-white">{car.transmission}</span>
              </div>
            </div>

            {/* Quick recommendation endorsement */}
            <div className="mt-5 rounded bg-white/5 border border-white/5 p-3 text-[10px] text-white/60 leading-relaxed">
              <span className="font-black text-[#E7B53E] block mb-1 uppercase tracking-widest">ADVISORY TAG:</span>
              {car.make === 'Kantanka' ? (
                <span>Ghanaian assembled custom pickups feature premium height clearance, durable off-road suspension gears, and swift spare parts availability nationwide. Outstanding pick!</span>
              ) : car.condition === 'Foreign Used' ? (
                <span>Cleared home-used status indicates strict pre-shipment mechanical checks and pristine engine maintenance records. Highly durable commutership.</span>
              ) : (
                <span>Pre-registered local plates require immediate DVLA ownership transfers, bypassing wait list queues. Great urban workhorse.</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Price Tracking Trend Area plot chart panel */}
      <div className="rounded border border-white/10 bg-black/40 p-6 shadow-xl" id="recharts-compare-container">
        <h3 className="font-display text-lg font-black uppercase tracking-wider text-white flex items-center gap-2 mb-2">
          <TrendingUp className="h-5 w-5 text-[#E7B53E] animate-pulse" />
          <span>Market GHS Cedi Price Tracking Waves</span>
        </h3>
        <p className="text-[10px] uppercase tracking-wide text-white/45 mb-6 font-bold">Historical average listing valuations over recent periods in Ghana Cedis.</p>
        
        <div className="h-72 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                {comparedCars.map((car, index) => (
                  <linearGradient key={car.id} id={`grad-${car.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors[index]} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={colors[index]} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(val) => `GH₵${(val/1000)}k`} />
              <Tooltip 
                contentStyle={{ borderRadius: 8, fontSize: 11, background: '#1e293b', border: 'none', color: '#fff' }}
                formatter={(val: any) => [`GH₵ ${Number(val).toLocaleString()}`, 'Value']}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              {comparedCars.map((car, index) => (
                <Area 
                  key={car.id}
                  type="monotone" 
                  dataKey={`${car.make} ${car.model}`} 
                  stroke={colors[index]} 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill={`url(#grad-${car.id})`} 
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
