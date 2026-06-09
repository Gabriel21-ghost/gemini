import { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  ArrowLeftRight, 
  Sparkles, 
  RefreshCw, 
  CheckCircle,
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  CalendarCheck2,
  Filter,
  Info
} from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ListingCard from './components/ListingCard';
import ListingUpload from './components/ListingUpload';
import ComparisonView from './components/ComparisonView';
import AnalyticsView from './components/AnalyticsView';
import ChatView from './components/ChatView';
import AuthModal from './components/AuthModal';
import { CarListing, UserProfile } from './types';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'browse' | 'compare' | 'list' | 'analytics' | 'chat'>('browse');
  const [listings, setListings] = useState<CarListing[]>([]);
  const [filteredListings, setFilteredListings] = useState<CarListing[]>([]);
  const [comparedCarIds, setComparedCarIds] = useState<string[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  
  // AI related states
  const [aiCommentary, setAiCommentary] = useState<string | null>(null);
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [chatSelectedDefaultCar, setChatSelectedDefaultCar] = useState<CarListing | null>(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Initialize and load listings from fullstack Express API
  const fetchListings = async () => {
    try {
      const response = await fetch('/api/listings');
      if (response.ok) {
        const data = await response.json();
        setListings(data);
        setFilteredListings(data);
      }
    } catch (err) {
      console.error("Failed to load listings from API endpoint", err);
    }
  };

  useEffect(() => {
    fetchListings();
    
    // Check dark mode preference on load
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(systemPrefersDark);
    if (systemPrefersDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const handleToggleDarkMode = () => {
    setDarkMode(prev => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  const handleLoginSuccess = (profile: UserProfile) => {
    setUser(profile);
    // Queue success notification alert
    try {
      fetch('/api/notifications', { method: 'GET' });
    } catch (e) {}
  };

  const handleLogout = () => {
    setUser(null);
  };

  // AI-Driven Matchmaker feedback handle
  const handleAiFilterResults = (recommendedIds: string[], commentary: string, filtersStr: any) => {
    if (recommendedIds.length === 0) {
      setFilteredListings([]);
    } else {
      const recommendationsSet = new Set(recommendedIds);
      const matches = listings.filter(car => recommendationsSet.has(car.id));
      
      // Sort matching listings in exact recommendation ranks order
      const sortedMatches = [...matches].sort((a, b) => {
        return recommendedIds.indexOf(a.id) - recommendedIds.indexOf(b.id);
      });

      setFilteredListings(sortedMatches);
    }
    setAiCommentary(commentary);
  };

  // Standard filter apply
  const handleApplyStandardFilters = (criteria: { make?: string; location?: string; condition?: string; maxPrice?: number }) => {
    setAiCommentary(null);
    let temp = [...listings];

    if (criteria.make) {
      temp = temp.filter(c => c.make.toLowerCase() === criteria.make!.toLowerCase());
    }
    if (criteria.location) {
      temp = temp.filter(c => c.location.toLowerCase() === criteria.location!.toLowerCase());
    }
    if (criteria.condition) {
      temp = temp.filter(c => c.condition.toLowerCase() === criteria.condition!.toLowerCase());
    }
    if (criteria.maxPrice) {
      temp = temp.filter(c => c.price <= criteria.maxPrice!);
    }

    setFilteredListings(temp);
  };

  const handleResetSearch = () => {
    setAiCommentary(null);
    setFilteredListings(listings);
  };

  // Add/Remove vehicle model in Comparison View (Max 3)
  const handleToggleCompare = (carId: string) => {
    setComparedCarIds(prev => {
      if (prev.includes(carId)) {
        return prev.filter(x => x !== carId);
      }
      if (prev.length >= 3) {
        // Limit to 3 max to preserve side-by-side spacing on mobile/desktop cleanly
        return [...prev.slice(1), carId];
      }
      return [...prev, carId];
    });
  };

  const handleClearCompare = () => {
    setComparedCarIds([]);
  };

  const handleStartChatDirect = (car: CarListing) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setChatSelectedDefaultCar(car);
    setActiveTab('chat');
  };

  const handleCarUploadComplete = (newListing: CarListing) => {
    setListings(prev => [newListing, ...prev]);
    setFilteredListings(prev => [newListing, ...prev]);
    setActiveTab('browse');
  };

  // Filter listings based on comparedCarIds
  const comparedCarsList = listings.filter(c => comparedCarIds.includes(c.id));

  return (
    <div className="relative min-h-screen text-slate-800 bg-[#F5F5F7] dark:text-[#F5F5F5] dark:bg-[#050505] overflow-hidden transition-colors duration-300 selection:bg-[#E7B53E] selection:text-black">
      {/* Radial atmospheric background highlights */}
      <div className="absolute top-[10%] left-[15%] w-[450px] h-[450px] rounded-full bg-[#E7B53E]/5 dark:bg-[#E7B53E]/3 blur-[130px] pointer-events-none z-0"></div>
      <div className="absolute top-[60%] right-[10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 dark:bg-emerald-500/3 blur-[160px] pointer-events-none z-0"></div>
      
      {/* Navbar segment */}
      <Navbar 
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        onNavigate={(tab) => {
          setActiveTab(tab);
          if (tab === 'chat') {
            setUnreadChatCount(0);
          }
        }}
        activeTab={activeTab}
        darkMode={darkMode}
        onToggleDarkMode={handleToggleDarkMode}
        unreadCount={unreadChatCount}
      />

      {/* Main tab viewer viewport */}
      <main className="pb-16" id="app-main-viewport">
        {activeTab === 'browse' && (
          <div id="tab-browse-panel">
            {/* Hero banner section with search components */}
            <Hero 
              onAiFiltered={handleAiFilterResults} 
              onStandardFilter={handleApplyStandardFilters}
              onReset={handleResetSearch}
              isAiSearching={isAiSearching}
              setIsAiSearching={setIsAiSearching}
            />

            {/* List Showcase grid */}
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
              
              {/* If there is AI matchmaking feedback narrative, render it prominently at top */}
              {aiCommentary && (
                <div 
                  className="mb-8 rounded-2xl bg-gradient-to-r from-amber-500/10 to-emerald-500/10 p-5 border border-amber-500/20 text-left relative"
                  id="gemini-ai-advice-display"
                >
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-amber-500 mt-0.5 animate-pulse" />
                    <div>
                      <h4 className="font-display font-extrabold text-[#9e7a28] uppercase text-xs tracking-wider flex items-center gap-1.5">
                        <span>Gemini Intelligent Matching Remarks</span>
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[8px] font-black text-emerald-600 dark:bg-emerald-500/30">GROUNDED DATA</span>
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-350 italic">
                        "{aiCommentary}"
                      </p>
                      <button
                        id="reset-ai-search-inner-btn"
                        onClick={handleResetSearch}
                        className="mt-3 text-[10px] font-bold text-amber-600 dark:text-amber-500 hover:underline"
                      >
                        ← Clear AI filters and see all standard cars
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Dynamic list header count info */}
              <div className="mb-6 flex items-center justify-between text-left">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-800 dark:text-white">
                    Available Listings in Ghana ({filteredListings.length})
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Price details are calibrated against DVLA and Tema clearance specs.</p>
                </div>
                
                {comparedCarIds.length > 0 && (
                  <button
                    id="compare-floating-trigger-btn"
                    onClick={() => setActiveTab('compare')}
                    className="flex items-center gap-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold transition shadow-md"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Compare ({comparedCarIds.length}/3)</span>
                  </button>
                )}
              </div>

              {/* Card List Grid */}
              {filteredListings.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center shadow-md dark:border-slate-800 dark:bg-slate-900" id="zero-listings-indicator">
                  <Filter className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700 animate-pulse" />
                  <p className="mt-4 font-display font-bold text-slate-700 dark:text-white">Chassis/Specs Not Found</p>
                  <p className="mt-2 text-xs text-slate-400">No cars exactly match your query criteria in Ghana. Please reset filters or loosen price thresholds.</p>
                  <button
                    id="unmatched-reset-filter-btn"
                    onClick={handleResetSearch}
                    className="mt-4 text-xs font-semibold text-amber-600 hover:underline"
                  >
                    Clear Filter Constraints
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="listings-grid-layout">
                  {filteredListings.map(car => (
                    <ListingCard
                      key={car.id}
                      car={car}
                      onCompare={handleToggleCompare}
                      isCompared={comparedCarIds.includes(car.id)}
                      onStartChat={handleStartChatDirect}
                      user={user}
                      onOpenAuth={() => setAuthModalOpen(true)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <ComparisonView 
            comparedCars={comparedCarsList}
            onRemove={handleToggleCompare}
            onClear={handleClearCompare}
          />
        )}

        {activeTab === 'list' && (
          <ListingUpload 
            onUploadSuccess={handleCarUploadComplete}
            user={user}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView 
            cars={listings}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView 
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            selectedDefaultCarListing={chatSelectedDefaultCar}
            onResetDefaultCar={() => setChatSelectedDefaultCar(null)}
          />
        )}
      </main>

      {/* Auth Modal Container */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Bold Typography Theme Bottom Status Ticker Marquee */}
      <footer className="h-12 bg-[#E7B53E] text-black flex items-center overflow-hidden whitespace-nowrap shrink-0 border-t-2 border-black/10 select-none">
        <div className="animate-marquee font-black text-[10px] uppercase tracking-[0.2em]">
          <span>• Market Pulse • Toyota Corolla 2021 (Accra): GH₵ 145,000 • Kantanka Omama (Price Drop): GH₵ 215,000 • Hyundai Elantra 2022 (Tema): GH₵ 165,000 • Trending: Ghanaian Made Pickups +12% • Nissan Rogue 2023 (Kumasi): GH₵ 230,000 • &nbsp;</span>
          <span>• Market Pulse • Toyota Corolla 2021 (Accra): GH₵ 145,000 • Kantanka Omama (Price Drop): GH₵ 215,000 • Hyundai Elantra 2022 (Tema): GH₵ 165,000 • Trending: Ghanaian Made Pickups +12% • Nissan Rogue 2023 (Kumasi): GH₵ 230,000 • &nbsp;</span>
          <span>• Market Pulse • Toyota Corolla 2021 (Accra): GH₵ 145,000 • Kantanka Omama (Price Drop): GH₵ 215,000 • Hyundai Elantra 2022 (Tema): GH₵ 165,000 • Trending: Ghanaian Made Pickups +12% • Nissan Rogue 2023 (Kumasi): GH₵ 230,000 • &nbsp;</span>
        </div>
      </footer>
    </div>
  );
}
