import { useState, useEffect } from 'react';
import { 
  Bell, 
  MessageSquare, 
  PlusCircle, 
  User, 
  LogOut, 
  Sun, 
  Moon, 
  Sparkles, 
  CheckCheck,
  Flag,
  Award,
  CircleDot
} from 'lucide-react';
import { UserProfile, AppNotification } from '../types';

interface NavbarProps {
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onNavigate: (tab: 'browse' | 'compare' | 'list' | 'analytics' | 'chat') => void;
  activeTab: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  unreadCount?: number;
}

export default function Navbar({ 
  user, 
  onOpenAuth, 
  onLogout, 
  onNavigate, 
  activeTab, 
  darkMode, 
  onToggleDarkMode,
  unreadCount = 0
}: NavbarProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // Poll notifications from standard full-stack API endpoint
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await fetch('/api/notifications');
        if (response.ok) {
          const data = await response.json();
          setNotifications(data);
        }
      } catch (err) {
        console.log("Mocking silent local notifications safely.");
      }
    };

    fetchNotifications();
    const timer = setInterval(fetchNotifications, 5000); // Check every 5 seconds for "real-time" feel!
    return () => clearInterval(timer);
  }, []);

  const unreadNotifs = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-read', { method: 'POST' });
      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (err) {
      console.log("Failed to clear notifications on endpoints.");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/80 dark:border-white/10 bg-white/90 dark:bg-[#050505]/95 backdrop-blur-md transition-colors duration-300" id="app-header">
      {/* Dynamic Ghana Flag top accents line */}
      <div className="h-1.5 w-full flex shrink-0">
        <div className="h-full flex-1 bg-red-600"></div>
        <div className="h-full flex-1 bg-[#E7B53E]"></div>
        <div className="h-full flex-1 bg-green-600"></div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo - Styled Boldly with tracked tracking-tighter text-[#E7B53E] */}
        <div 
          onClick={() => onNavigate('browse')} 
          className="flex cursor-pointer items-center gap-3 group"
          id="brand-logo-container"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded bg-gradient-to-tr from-[#E7B53E] to-[#FF4D00] font-display text-base font-black text-black transition-transform group-hover:scale-105 shadow-md shadow-[#E7B53E]/10">
            AM
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-black tracking-tighter text-[#E7B53E] transition-colors">
                AUTOMART.GH
              </span>
              <span className="rounded bg-white/10 border border-white/10 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-widest text-[#E7B53E]">
                LIVE GHS
              </span>
            </div>
            <p className="text-[9px] uppercase tracking-wider text-neutral-500 dark:text-white/40 font-bold">Verified Ghana Trade Engine</p>
          </div>
        </div>

        {/* Tab Navigation links: uppercase, tracking-wider, text-[10px], bold fonts */}
        <nav className="hidden md:flex items-center gap-2" id="desktop-nav">
          <button
            id="nav-btn-browse"
            onClick={() => onNavigate('browse')}
            className={`rounded px-3 py-1.5 text-[10px] uppercase tracking-widest font-black transition-all ${
              activeTab === 'browse'
                ? 'bg-[#E7B53E] text-black shadow-lg shadow-[#E7B53E]/15'
                : 'text-neutral-600 hover:bg-neutral-100 dark:text-white/60 dark:hover:bg-white/5 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Marketplace
          </button>
          <button
            id="nav-btn-compare"
            onClick={() => onNavigate('compare')}
            className={`rounded px-3 py-1.5 text-[10px] uppercase tracking-widest font-black transition-all ${
              activeTab === 'compare'
                ? 'bg-[#E7B53E] text-black shadow-lg shadow-[#E7B53E]/15'
                : 'text-neutral-600 hover:bg-neutral-100 dark:text-white/60 dark:hover:bg-white/5 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Compare Grid
          </button>
          <button
            id="nav-btn-analytics"
            onClick={() => onNavigate('analytics')}
            className={`rounded px-3 py-1.5 text-[10px] uppercase tracking-widest font-black transition-all ${
              activeTab === 'analytics'
                ? 'bg-[#E7B53E] text-black shadow-lg shadow-[#E7B53E]/15'
                : 'text-neutral-600 hover:bg-neutral-100 dark:text-white/60 dark:hover:bg-white/5 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Market Analytics
          </button>
          {user && (
            <button
              id="nav-btn-list-car"
              onClick={() => onNavigate('list')}
              className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-[10px] uppercase tracking-widest font-black transition-all ${
                activeTab === 'list'
                  ? 'bg-[#E7B53E] text-black shadow-lg shadow-[#E7B53E]/15'
                  : 'text-neutral-600 hover:bg-neutral-100 dark:text-white/60 dark:hover:bg-white/5 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Sell Car</span>
            </button>
          )}
        </nav>

        {/* Right side controls utility group */}
        <div className="flex items-center gap-3">
          {/* Live rate ticker banner */}
          <div className="hidden lg:flex text-[9px] uppercase tracking-widest font-bold bg-neutral-100 dark:bg-white/5 border border-neutral-200 dark:border-white/10 px-3 py-1.5 rounded-full items-center gap-2 text-neutral-600 dark:text-white/70">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            <span className="opacity-60">LIVE MARKET: GH₵/USD 14.82</span>
          </div>

          {/* Light/Dark Toggle (kept simple, but styled minimal dark) */}
          <button
            id="nav-btn-darkmode"
            onClick={onToggleDarkMode}
            className="rounded p-2 text-neutral-500 dark:text-white/60 hover:bg-neutral-100 dark:hover:bg-white/5 hover:text-neutral-900 dark:hover:text-white"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-4 w-4 text-[#E7B53E]" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* User Chat Trigger */}
          {user && (
            <button
              id="nav-btn-chat"
              onClick={() => onNavigate('chat')}
              className={`relative rounded p-2 transition-all ${
                activeTab === 'chat'
                  ? 'bg-[#E7B53E]/10 dark:bg-white/10 text-black dark:text-white border border-[#E7B53E]/30 dark:border-white/10'
                  : 'text-neutral-500 dark:text-white/60 hover:bg-neutral-105 dark:hover:bg-white/5'
              }`}
            >
              <MessageSquare className="h-4 w-4 text-[#E7B53E]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF4D00] text-[9px] font-bold text-white ring-2 ring-black">
                  {unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Interactive Notification Bell */}
          <div className="relative">
            <button
              id="nav-btn-notif"
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="relative rounded p-2 text-neutral-500 dark:text-white/60 hover:bg-neutral-100 dark:hover:bg-white/5"
            >
              <Bell className="h-4 w-4" />
              {unreadNotifs > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF4D00] text-[9px] font-bold text-white ring-2 ring-black">
                  {unreadNotifs}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-80 rounded border border-neutral-200 bg-white dark:border-white/10 dark:bg-[#080808] text-neutral-900 dark:text-white shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-3">
                <div className="flex items-center justify-between border-b border-neutral-100 dark:border-white/10 px-4 py-3 bg-neutral-50 dark:bg-[#0a0a0a]">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#E7B53E]">Alert Cabin 🇬🇭</span>
                  {unreadNotifs > 0 && (
                    <button
                      id="notif-read-all-btn"
                      onClick={handleMarkAllRead}
                      className="text-[9px] font-black uppercase tracking-widest text-[#E7B53E] hover:underline flex items-center gap-0.5"
                    >
                      <CheckCheck className="h-3 w-3" />
                      <span>Read All</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100 dark:divide-white/10">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-[10px] uppercase font-bold text-neutral-450 dark:text-white/40 tracking-wider">No recent notifications</p>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n.id} 
                        className={`p-3.5 text-left transition-colors ${!n.read ? 'bg-neutral-50 dark:bg-white/5' : ''} hover:bg-neutral-100 dark:hover:bg-white/10`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`h-1.5 w-1.5 rounded-full ${n.type === 'listing' ? 'bg-[#E7B53E]' : n.type==='chat' ? 'bg-blue-500' : 'bg-[#FF4D00]'}`}></span>
                          <span className="text-[10px] font-black uppercase tracking-wide text-[#E7B53E]">{n.title}</span>
                        </div>
                        <p className="mt-1 text-xs text-neutral-700 dark:text-white/80 line-clamp-2">{n.message}</p>
                        <span className="mt-1 block text-[8px] text-neutral-400 dark:text-white/40 font-mono tracking-tighter uppercase">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Social Social Account profile block or Login */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-neutral-200 dark:border-white/10">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="h-8 w-8 rounded-full bg-neutral-100 dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-0.5"
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-black text-neutral-805 dark:text-white truncate max-w-[100px]">{user.name}</p>
                <div className="flex items-center gap-1 text-[8px] font-bold text-neutral-450 dark:text-white/45 uppercase tracking-wide">
                  <span className="h-1.5 w-1.5 bg-green-500 rounded-full"></span>
                  <span>{user.region}</span>
                </div>
              </div>
              <button 
                id="nav-btn-logout"
                onClick={onLogout} 
                className="rounded p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-[#FF4D00] dark:text-white/40 dark:hover:bg-white/5"
                title="Sign out of portal"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              id="nav-btn-login"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded bg-[#E7B53E] text-black px-4 py-2 text-[10px] uppercase font-black tracking-widest hover:bg-[#ffc84a] transition shadow-lg shadow-[#E7B53E]/20"
            >
              <User className="h-3.5 w-3.5 text-black" />
              <span>Sign Up</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
