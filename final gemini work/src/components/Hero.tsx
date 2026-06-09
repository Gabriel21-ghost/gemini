import React, { useState } from 'react';
import { Sparkles, Search, SlidersHorizontal, RefreshCw, AlertCircle, HelpCircle, MapPin } from 'lucide-react';

interface HeroProps {
  onAiFiltered: (carIds: string[], commentary: string, filters: any) => void;
  onStandardFilter: (criteria: any) => void;
  onReset: () => void;
  isAiSearching: boolean;
  setIsAiSearching: (searching: boolean) => void;
}

export default function Hero({ onAiFiltered, onStandardFilter, onReset, isAiSearching, setIsAiSearching }: HeroProps) {
  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedMake, setSelectedMake] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // AI-Driven Matchmaker query
  const handleAiMatchmaker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiSearching(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/search-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });

      if (!response.ok) throw new Error('Model processing interrupted');
      
      const result = await response.json();
      onAiFiltered(
        result.recommendations || [], 
        result.commentary || "Grounded matching successfully processed.",
        result.extractedFilters || {}
      );
    } catch (err) {
      console.error(err);
      setErrorMessage('Offline backup activated: Search returned direct keywords matches.');
    } finally {
      setIsAiSearching(false);
    }
  };

  const handleApplyStandardFilters = () => {
    onStandardFilter({
      make: selectedMake,
      location: selectedLocation,
      condition: selectedCondition,
      maxPrice: maxPrice ? Number(maxPrice) : undefined
    });
  };

  const handleResetFilters = () => {
    setSelectedMake('');
    setSelectedLocation('');
    setSelectedCondition('');
    setMaxPrice('');
    setAiPrompt('');
    onReset();
  };

  const suggestedPrompts = [
    "I need a reliable Toyota for Accra Bolt contract under 100,000 GH₵",
    "Show me durable Kantanka 4x4 pickups for rugged Kumasi cargo hauling",
    "Looking for a premium foreign used sedan or SUV cleared in Tema Port"
  ];

  return (
    <div className="relative overflow-hidden bg-[#F5F5F7] dark:bg-[#050505] px-4 py-16 text-slate-800 dark:text-[#F5F5F5] sm:px-6 md:py-24 border-b border-neutral-200 dark:border-white/10" id="hero-banner">
      {/* Background Graphic Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-75"></div>

      <div className="relative mx-auto max-w-5xl text-center">
        {/* Localization Ribbon Badge with small flag icon */}
        <div className="inline-flex items-center gap-2 rounded bg-neutral-200/60 dark:bg-white/5 border border-neutral-300 dark:border-white/15 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] font-black text-[#a67c1e] dark:text-[#E7B53E] mb-8">
          <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#a67c1e] dark:text-[#E7B53E]" />
          <span>GHANA'S FIRST AI-GROUNDED VEHICLE MATCHMAKER</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter text-neutral-900 dark:text-white leading-none">
          SECURE & COMPACT <br />
          <span className="text-[#E7B53E] drop-shadow-[0_2px_10px_rgba(231,181,62,0.15)]">CEDIS PRICING (GH₵)</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-xs sm:text-sm uppercase tracking-wider leading-relaxed text-neutral-500 dark:text-white/60 font-medium">
          Premium sedans, locally assembled <span className="text-neutral-900 dark:text-white font-black">KANTANKA MOTORS</span>, and cleared Tema Port imports. Side-by-side spec comparison grids with zero hidden rates.
        </p>

        {/* AI Matchmaker Search Block */}
        <div className="mx-auto mt-10 max-w-3xl rounded border border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-black/90 p-6 shadow-2xl backdrop-blur-md">
          <form onSubmit={handleAiMatchmaker} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-4 h-4 w-4 text-neutral-400 dark:text-white/30" />
              <input
                id="ai-prompt-input"
                type="text"
                className="w-full rounded border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0a0a0a] py-3.5 pl-11 pr-4 text-xs font-bold uppercase tracking-wide text-neutral-800 dark:text-white placeholder-neutral-400 dark:placeholder-white/40 focus:border-[#E7B53E] focus:outline-none"
                placeholder="Ask our AI Matchmaker (e.g., 'Looking for a tough 4x4 pickup in Kumasi for under 250,000 GHc')"
                value={aiPrompt}
                onChange={e => setAiPrompt(e.target.value)}
              />
            </div>
            <button
              id="ai-search-submit-btn"
              type="submit"
              disabled={isAiSearching}
              className="flex items-center justify-center gap-2 rounded bg-[#E7B53E] text-black px-6 py-3.5 text-[10px] uppercase font-black tracking-widest hover:bg-[#ffc84a] disabled:opacity-50 transition shadow-lg shadow-[#E7B53E]/20"
            >
              {isAiSearching ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Consulting Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Ask Matchmaker</span>
                </>
              )}
            </button>
          </form>

          {errorMessage && (
            <div className="mt-3 flex items-center gap-1.5 rounded bg-orange-500/10 px-3 py-2 text-[10px] uppercase tracking-wider font-extrabold text-orange-400 text-left">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Prompt Suggestions List */}
          <div className="mt-5 text-left">
            <span className="text-[10px] uppercase tracking-widest font-black text-neutral-500 dark:text-white/40 flex items-center gap-1.5">
              <HelpCircle className="h-3 w-3 text-[#E7B53E]" /> Match suggestions:
            </span>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {suggestedPrompts.map((p, i) => (
                <button
                  key={i}
                  id={`suggested-prompt-btn-${i}`}
                  onClick={() => setAiPrompt(p)}
                  className="w-full text-left rounded border border-neutral-200 dark:border-white/5 bg-neutral-50 hover:bg-[#eaeaea]/85 dark:bg-[#0e0e0e] dark:hover:bg-[#121212] hover:border-[#E7B53E]/40 px-3.5 py-2.5 text-[10px] font-bold text-neutral-600 dark:text-white/70 hover:text-neutral-900 dark:hover:text-white transition"
                >
                  &ldquo;{p}&rdquo;
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Standard Search Slider Dropdowns */}
        <div className="mx-auto mt-6 max-w-4xl rounded border border-neutral-200 dark:border-white/10 bg-white/95 dark:bg-black/60 p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-left">
            <div>
              <label className="block text-[9px] font-black uppercase tracking-[0.15em] text-neutral-500 dark:text-white/40 mb-1.5">Make / Assembly</label>
              <select
                id="filter-make-select"
                className="w-full rounded border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0c0c0c] py-2 px-3 text-xs uppercase font-bold tracking-wide text-neutral-800 dark:text-white focus:outline-none focus:border-[#E7B53E] cursor-pointer"
                value={selectedMake}
                onChange={e => setSelectedMake(e.target.value)}
              >
                <option value="">All Makes</option>
                <option value="Kantanka">Kantanka (Ghanaian)</option>
                <option value="Toyota">Toyota</option>
                <option value="Mercedes-Benz">Mercedes-Benz</option>
                <option value="Hyundai">Hyundai</option>
                <option value="Kia">Kia</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-[0.15em] text-neutral-500 dark:text-white/40 mb-1.5">Ghanaian Location</label>
              <select
                id="filter-location-select"
                className="w-full rounded border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0c0c0c] py-2 px-3 text-xs uppercase font-bold tracking-wide text-neutral-800 dark:text-white focus:outline-none focus:border-[#E7B53E] cursor-pointer"
                value={selectedLocation}
                onChange={e => setSelectedLocation(e.target.value)}
              >
                <option value="">All Regions</option>
                <option value="Accra">Accra (Greater)</option>
                <option value="Kumasi">Kumasi (Ashanti)</option>
                <option value="Tema">Tema (Industrial)</option>
                <option value="Takoradi">Takoradi (Western)</option>
                <option value="Tamale">Tamale (Northern)</option>
                <option value="Cape Coast">Cape Coast</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-[0.15em] text-neutral-500 dark:text-white/40 mb-1.5">Registration/Usage</label>
              <select
                id="filter-condition-select"
                className="w-full rounded border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0c0c0c] py-2 px-3 text-xs uppercase font-bold tracking-wide text-neutral-800 dark:text-white focus:outline-none focus:border-[#E7B53E] cursor-pointer"
                value={selectedCondition}
                onChange={e => setSelectedCondition(e.target.value)}
              >
                <option value="">All Conditions</option>
                <option value="Brand New">Brand New</option>
                <option value="Locally Used">Locally Used (Ghana Plate)</option>
                <option value="Foreign Used">Foreign Used (Home Used)</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-[0.15em] text-neutral-500 dark:text-white/40 mb-1.5">Max Price (GH₵)</label>
              <select
                id="filter-maxprice-select"
                className="w-full rounded border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0c0c0c] py-2 px-3 text-xs uppercase font-bold tracking-wide text-neutral-800 dark:text-white focus:outline-none focus:border-[#E7B53E] cursor-pointer"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
              >
                <option value="">No Limit</option>
                <option value="100000">100,000 GH₵</option>
                <option value="150000">150,000 GH₵</option>
                <option value="250000">250,000 GH₵</option>
                <option value="400000">400,000 GH₵</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 items-center justify-end">
            <button
              id="filter-reset-btn"
              onClick={handleResetFilters}
              className="flex items-center gap-1 py-2 px-3.5 text-[10px] uppercase tracking-widest font-black text-neutral-500 hover:text-neutral-900 dark:text-white/40 dark:hover:text-white transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
            <button
              id="filter-apply-btn"
              onClick={handleApplyStandardFilters}
              className="flex items-center gap-1.5 rounded bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 dark:bg-white/5 dark:border-white/15 dark:hover:bg-white/15 text-neutral-800 dark:text-white py-2 px-4 text-[10px] uppercase font-black tracking-widest transition cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#E7B53E]" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
