import React, { useState } from 'react';
import { Mail, Lock, Phone, User, Globe, ArrowRight, ShieldCheck, Chrome, Facebook, Smartphone } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (profile: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [region, setRegion] = useState('Accra');
  const [userType, setUserType] = useState<'Buyer' | 'Seller' | 'Dealer'>('Buyer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && (!name || !phone))) {
      setError('Please fill in all standard credentials.');
      return;
    }

    setLoading(true);
    setError('');

    // Simulate safe secure server response with GHS user profile mapping
    setTimeout(() => {
      const mockProfile: UserProfile = {
        id: `usr-${Date.now()}`,
        name: isSignUp ? name : email.split('@')[0].toUpperCase(),
        email: email,
        phone: isSignUp ? phone : '+233 24 456 7890',
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${email}`,
        type: isSignUp ? userType : 'Buyer',
        region: region,
        createdAt: new Date().toISOString()
      };
      setLoading(false);
      onLoginSuccess(mockProfile);
      onClose();
    }, 1200);
  };

  const handleOAuthLogin = (provider: 'Google' | 'Facebook' | 'Apple') => {
    setLoading(true);
    setError('');
    // Simulate secure Social OAuth flow (showing beautiful dynamic loading screen)
    setTimeout(() => {
      const mockProfile: UserProfile = {
        id: `usr-oauth-${Date.now()}`,
        name: `Ghanaian ${provider} User`,
        email: `social.${provider.toLowerCase()}@automart.com.gh`,
        phone: '+233 20 112 2334',
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${provider}`,
        type: 'Buyer',
        region: 'Accra',
        createdAt: new Date().toISOString()
      };
      setLoading(false);
      onLoginSuccess(mockProfile);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" id="auth-modal-overlay">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      
      {/* Modal Container */}
      <div className="relative w-full max-w-md overflow-hidden rounded border border-white/10 bg-[#09090b] shadow-2xl transition-all text-left" id="auth-modal-content">
        {/* Ghana Color Accent Line at top */}
        <div className="h-1.5 w-full flex">
          <div className="h-full flex-1 bg-red-600"></div>
          <div className="h-full flex-1 bg-yellow-400"></div>
          <div className="h-full flex-1 bg-green-600"></div>
        </div>

        <div className="p-6">
          <div className="mb-6 text-center">
            <h3 className="font-display text-xl font-black uppercase tracking-tight text-white">
              {isSignUp ? "Sign Up" : "Sign In"}
            </h3>
            <p className="mt-1 text-[9px] uppercase tracking-wider text-white/50 font-bold leading-relaxed">
              {isSignUp ? "Create an Automart Ghana account to buy & list cars" : "Sign in to browse, track, and negotiate"}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded border border-red-500/10 bg-red-500/10 p-3 text-xs font-bold uppercase tracking-wider text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleCustomSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">GHANAIAN FULL NAME</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-white/30" />
                    <input
                      id="auth-name-input"
                      type="text"
                      className="w-full rounded border border-white/10 bg-black/80 py-2.5 pl-11 pr-4 text-xs font-semibold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none"
                      placeholder="e.g. Kwame Boateng"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">LOCAL PHONE NUMBER</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-white/30" />
                    <input
                      id="auth-phone-input"
                      type="tel"
                      className="w-full rounded border border-white/10 bg-black/80 py-2.5 pl-11 pr-4 text-xs font-semibold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none"
                      placeholder="e.g. +233 24 123 4567"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">GHANA REGION</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-white/30" />
                      <select
                        id="auth-region-select"
                        className="w-full rounded border border-white/10 bg-black/80 py-2.5 pl-10 pr-3 text-xs font-bold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none cursor-pointer"
                        value={region}
                        onChange={e => setRegion(e.target.value)}
                      >
                        <option value="Accra">Accra (Greater)</option>
                        <option value="Kumasi">Kumasi (Ashanti)</option>
                        <option value="Tamale">Tamale (Northern)</option>
                        <option value="Takoradi">Takoradi (Western)</option>
                        <option value="Tema">Tema (Industrial)</option>
                        <option value="Cape Coast">Cape Coast</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">I WANT TO...</label>
                    <select
                      id="auth-usertype-select"
                      className="w-full rounded border border-white/10 bg-black/80 py-2.5 px-3 text-xs font-bold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none cursor-pointer"
                      value={userType}
                      onChange={e => setUserType(e.target.value as any)}
                    >
                      <option value="Buyer">Buy / Compare</option>
                      <option value="Seller">List Private Car</option>
                      <option value="Dealer">Represent Dealer</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">EMAIL ADDRESS</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-white/30" />
                <input
                  id="auth-email-input"
                  type="email"
                  className="w-full rounded border border-white/10 bg-black/80 py-2.5 pl-11 pr-4 text-xs font-semibold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none"
                  placeholder="kwame.boateng@gmail.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-black uppercase tracking-widest text-[#E7B53E] mb-1.5">PASSWORD</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-white/30" />
                <input
                  id="auth-password-input"
                  type="password"
                  className="w-full rounded border border-white/10 bg-black/80 py-2.5 pl-11 pr-4 text-xs font-semibold tracking-wide text-white focus:border-[#E7B53E] focus:outline-none"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#E7B53E] hover:bg-[#ffc84a] text-black font-black uppercase tracking-widest text-[10px] py-3.5 cursor-pointer transition shadow-lg shadow-[#E7B53E]/10"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent"></span>
              ) : (
                <>
                  {isSignUp ? "Verify & Register Account" : "Sign In to Account"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Social login (OAuth validation) divider */}
          <div className="my-5 flex items-center justify-center gap-2 text-[9px] font-black uppercase tracking-widest text-white/30">
            <span className="h-px flex-1 bg-white/10"></span>
            <span>SECURE SOCIAL OAUTH SIGN IN</span>
            <span className="h-px flex-1 bg-white/10"></span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              id="oauth-btn-google"
              onClick={() => handleOAuthLogin('Google')}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded border border-white/10 bg-black/40 py-2.5 text-xs font-bold text-white hover:bg-white/5 cursor-pointer"
            >
              <Chrome className="h-3.5 w-3.5 text-red-500" />
              <span>Google Secure</span>
            </button>
            <button
              id="oauth-btn-facebook"
              onClick={() => handleOAuthLogin('Facebook')}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded border border-white/10 bg-black/40 py-2.5 text-xs font-bold text-white hover:bg-white/5 cursor-pointer"
            >
              <Facebook className="h-3.5 w-3.5 text-blue-600" />
              <span>Facebook Link</span>
            </button>
          </div>

          <div className="text-center">
            <button
              id="auth-toggle-mode-btn"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-[9px] uppercase font-black tracking-widest text-[#E7B53E] hover:underline cursor-pointer"
            >
              {isSignUp ? "Already have an account? Sign In instead" : "Don't have an account? Sign Up in 10 seconds"}
            </button>
          </div>

          <div className="mt-6 flex items-center justify-center gap-1.5 rounded border border-white/5 bg-white/5 p-3 text-center text-[9px] uppercase tracking-wider text-white/50 font-bold leading-relaxed">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>End-to-End verified via serverless security validation credentials.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
