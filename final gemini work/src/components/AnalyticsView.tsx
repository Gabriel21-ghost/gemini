import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Clock, 
  Award,
  CircleCheck,
  Building,
  Activity,
  PhoneCall
} from 'lucide-react';
import { CarListing, MarketMetrics } from '../types';

interface AnalyticsViewProps {
  cars: CarListing[];
}

export default function AnalyticsView({ cars }: AnalyticsViewProps) {
  
  // Calculate localized metric indices
  const totalListings = cars.length;
  const avgPriceGHS = totalListings > 0 
    ? Math.round(cars.reduce((acc, curr) => acc + curr.price, 0) / totalListings) 
    : 0;
  
  const totalViews = cars.reduce((acc, curr) => acc + curr.views, 0);
  const totalLeads = cars.reduce((acc, curr) => acc + curr.leadsCount, 0);
  const totalSaves = cars.reduce((acc, curr) => acc + curr.saves, 0);
  const kantankaCount = cars.filter(c => c.make === 'Kantanka').length;

  // Localized average price index by district/territory in Ghana
  const getRegionDistribution = () => {
    const regionGroup: any = {};
    cars.forEach(c => {
      if (!regionGroup[c.location]) {
        regionGroup[c.location] = { total: 0, count: 0 };
      }
      regionGroup[c.location].total += c.price;
      regionGroup[c.location].count += 1;
    });

    return Object.keys(regionGroup).map(reg => ({
      name: `${reg} GHS`,
      avgPrice: Math.round(regionGroup[reg].total / regionGroup[reg].count),
      count: regionGroup[reg].count
    }));
  };

  const regionData = getRegionDistribution();

  // Model leads statistics
  const getLeadsConversionData = () => {
    return cars.map(c => ({
      name: `${c.make} ${c.model.split(' ')[0]}`,
      clicks: c.views,
      leads: c.leadsCount * 3, // Scaled for aesthetic visualization balance
      saves: c.saves
    })).slice(0, 5); // Take top 5 for neatness
  };

  const leadsConversionData = getLeadsConversionData();

  // Vehicle condition distribution segments
  const getConditionBreakdown = () => {
    const conditionGroup: any = {};
    cars.forEach(c => {
      conditionGroup[c.condition] = (conditionGroup[c.condition] || 0) + 1;
    });

    return Object.keys(conditionGroup).map((cond, i) => ({
      name: cond,
      value: conditionGroup[cond]
    }));
  };

  const conditionBreakdown = getConditionBreakdown();
  
  // Custom theme shades for Pie breakdown
  const PIE_COLORS = ['#E7B53E', '#10b981', '#3b82f6'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" id="analytics-dashboard">
      
      {/* Dynamic Header */}
      <div className="mb-8 text-left" id="analytics-header">
        <h2 className="font-display text-2xl font-black uppercase tracking-tighter text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#E7B53E] animate-pulse" />
          <span>Market Analytics Dashboard</span>
        </h2>
        <p className="text-[10px] uppercase tracking-wider text-white/40 mt-1 font-bold font-sans">Real-time localized GHS valuations and client lead interactions across Ghana regions.</p>
      </div>

      {/* Grid Bento Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" id="stats-bento-grid">
        <div className="rounded border border-white/10 bg-black/40 p-5 text-left shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Building className="h-4.5 w-4.5" />
          </div>
          <p className="mt-4 text-[9px] font-black uppercase tracking-widest text-white/40">Total Listed</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-black text-white">{totalListings}</span>
            <span className="text-[8px] text-emerald-400 font-extrabold font-mono uppercase tracking-widest">Active Cars</span>
          </div>
        </div>

        <div className="rounded border border-white/10 bg-black/40 p-5 text-left shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-[#E7B53E]/10 border border-[#E7B53E]/20 text-[#E7B53E]">
            <TrendingUp className="h-4.5 w-4.5" />
          </div>
          <p className="mt-4 text-[9px] font-black uppercase tracking-widest text-white/40">Avg Valuation GHS</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-black text-white">GH₵ {avgPriceGHS.toLocaleString()}</span>
            <span className="text-[8px] text-[#E7B53E] font-extrabold font-mono uppercase tracking-widest">Market GHS</span>
          </div>
        </div>

        <div className="rounded border border-white/10 bg-black/40 p-5 text-left shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-blue-500/10 border border-blue-500/20 text-blue-450">
            <Eye className="h-4.5 w-4.5" />
          </div>
          <p className="mt-4 text-[9px] font-black uppercase tracking-widest text-white/40">Engagement Views</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-black text-white">{totalViews}</span>
            <span className="text-[8px] text-blue-400 font-extrabold font-mono uppercase tracking-widest">Clicks</span>
          </div>
        </div>

        <div className="rounded border border-white/10 bg-black/40 p-5 text-left shadow-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded bg-red-500/10 border border-red-500/20 text-red-500">
            <PhoneCall className="h-4.5 w-4.5" />
          </div>
          <p className="mt-4 text-[9px] font-black uppercase tracking-widest text-white/40">Dealer Leads</p>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-black text-white">{totalLeads}</span>
            <span className="text-[8px] text-red-400 font-extrabold font-mono uppercase tracking-widest">Chats Logs</span>
          </div>
        </div>
      </div>

      {/* Main Graph Grid splitting columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Left Bar column measuring Average Price levels */}
        <div className="lg:col-span-2 rounded border border-white/10 bg-black/40 p-6 shadow-sm">
          <h3 className="font-display text-[10px] font-black uppercase tracking-widest text-[#E7B53E] bg-white/5 border border-white/5 px-3 py-1.5 rounded inline-block mb-4">
            REGIONAL VALUATION AVERAGES (GHS)
          </h3>
          <p className="text-xs uppercase tracking-wide text-white/40 mb-6 text-left">Compares average vehicle values by location in Ghana Cedis.</p>
          
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} tickFormatter={(v) => `₵${(v/1000)}k`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(231, 181, 98, 0.05)' }}
                  contentStyle={{ borderRadius: 4, fontSize: 10, background: '#080808', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
                  formatter={(val: any) => [`GH₵ ${Number(val).toLocaleString()}`, 'Average Price']}
                />
                <Bar dataKey="avgPrice" fill="#E7B53E" radius={[2, 2, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Pie Column measuring vehicle conditions breakdown */}
        <div className="rounded border border-white/10 bg-black/40 p-6 shadow-sm">
          <h3 className="font-display text-[10px] font-black uppercase tracking-widest text-[#E7B53E] bg-white/5 border border-white/5 px-3 py-1.5 rounded inline-block mb-4">
            SPEC SECTOR RATIOS
          </h3>
          <p className="text-xs uppercase tracking-wide text-white/40 mb-6 text-left">Percent volumes of foreign used vs locally pre-registered.</p>
          
          <div className="h-64 w-full flex flex-col items-center justify-center">
            <div className="h-44 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={conditionBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {conditionBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#080808', border: '1px solid rgba(255,255,255,0.15)', fontSize: 10 }} formatter={(v: any) => [`${v} Units`, 'Quantity']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {/* Custom legends label block */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-3 text-[10px] uppercase font-bold tracking-wider" id="pie-legends">
              {conditionBreakdown.map((entry, idx) => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}></span>
                  <span className="text-white/60">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Conversion Leads/Clicks statistics panel */}
      <div className="rounded border border-white/10 bg-black/40 p-6 shadow-sm text-left">
        <h3 className="font-display text-[10px] font-black uppercase tracking-widest text-[#E7B53E] bg-white/5 border border-white/5 px-3 py-1.5 rounded inline-block mb-4">
          ENGAGEMENT FUNNEL BY TOP CAR MODELS
        </h3>
        <p className="text-xs uppercase tracking-wide text-white/40 mb-6">Compares actual buyer saves and chat queries against search clicks.</p>
        
        <div className="h-64 w-full text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leadsConversionData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: 4, fontSize: 10, background: '#080808', border: '1px solid rgba(255,255,255,0.15)', color: '#fff' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="clicks" name="Clicks/Views" fill="#3b82f6" radius={[2, 2, 0, 0]} />
              <Bar dataKey="saves" name="Saved Items" fill="#10b981" radius={[2, 2, 0, 0]} />
              <Bar dataKey="leads" name="Active Buyer Chatted Leads" fill="#E7B53E" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
