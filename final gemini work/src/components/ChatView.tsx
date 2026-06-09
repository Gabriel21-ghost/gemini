import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  MessageSquare, 
  User, 
  Phone, 
  Sparkles, 
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Building,
  Flag
} from 'lucide-react';
import { ChatChannel, Message } from '../types';

interface ChatViewProps {
  user: any;
  onOpenAuth: () => void;
  selectedDefaultCarListing?: any; 
  onResetDefaultCar?: () => void;
  incrementUnreadCount?: () => void;
}

export default function ChatView({ user, onOpenAuth, selectedDefaultCarListing, onResetDefaultCar, incrementUnreadCount }: ChatViewProps) {
  const [channels, setChannels] = useState<ChatChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Poll channels from fullstack API
  const fetchChannels = async () => {
    try {
      const res = await fetch('/api/chat/channels');
      if (res.ok) {
        const data = await res.json();
        setChannels(data);
        
        // If we have channels but none active yet, select the first
        if (data.length > 0 && !activeChannelId) {
          setActiveChannelId(data[0].id);
        }
      }
    } catch (err) {
      console.log("Mocking silent local chat persistence channel lists safely.");
    }
  };

  useEffect(() => {
    fetchChannels();
    const pollInterval = setInterval(fetchChannels, 4000); // Poll chat lists every 4 seconds to grab simulated responses
    return () => clearInterval(pollInterval);
  }, [activeChannelId]);

  // Handle default selected vehicle chat initiation
  useEffect(() => {
    if (selectedDefaultCarListing) {
      initiateExternalListingChat(selectedDefaultCarListing);
    }
  }, [selectedDefaultCarListing]);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channels, activeChannelId]);

  const initiateExternalListingChat = async (car: any) => {
    if (!user) {
      onOpenAuth();
      return;
    }

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: car.id,
          text: `Hello! I would like to inquire about the ${car.make} ${car.model} listed for GH₵ ${car.price.toLocaleString()}. Is it still available near ${car.location}?`
        })
      });

      if (response.ok) {
        const updatedChannel = await response.json();
        await fetchChannels();
        setActiveChannelId(updatedChannel.id);
        if (onResetDefaultCar) onResetDefaultCar();
      }
    } catch (err) {
      console.log("Chat setup error");
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeChannelId) return;

    const currentChannel = channels.find(c => c.id === activeChannelId);
    if (!currentChannel) return;

    const textToSend = messageText;
    setMessageText('');

    try {
      const response = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: currentChannel.listingId,
          text: textToSend,
          senderId: 'currentUser',
          senderName: user?.name || 'You'
        })
      });

      if (response.ok) {
        await fetchChannels();
      }
    } catch (err) {
      console.log("Send message endpoint failure.");
    }
  };

  const activeChannel = channels.find(c => c.id === activeChannelId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" id="chat-center-panel">
      
      {!user ? (
        <div className="rounded border border-white/10 bg-black/40 p-12 text-center shadow-xl" id="chat-unauth-view">
          <Lock className="mx-auto h-12 w-12 text-[#E7B53E] animate-bounce mb-4" />
          <h3 className="font-display text-lg font-black uppercase tracking-widest text-[#E7B53E]">Sign In to Message Seller</h3>
          <p className="mt-3 text-xs uppercase tracking-wider text-white/50 max-w-sm mx-auto leading-relaxed">Authenticate securely using standard logins or social OAuth links to start chatting with verified vehicle owners instantly.</p>
          <button
            id="chat-unauth-login-btn"
            onClick={onOpenAuth}
            className="mt-6 inline-flex items-center gap-1.5 bg-[#E7B53E] text-black font-black uppercase tracking-widest px-6 py-3 rounded text-[10px] cursor-pointer shadow-lg shadow-[#E7B53E]/20"
          >
            <span>Sign Up or Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 rounded border border-white/10 bg-black/40 shadow-xl overflow-hidden min-h-[550px]" id="chat-screen-grid">
          
          {/* Channels list sidebar */}
          <div className="border-r border-white/10 bg-black/20" id="chat-sidebar">
            <div className="p-4 border-b border-white/10 text-left">
              <h3 className="font-display font-black text-xs text-white uppercase tracking-widest flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-[#E7B53E]" />
                <span>Active Leads ({channels.length})</span>
              </h3>
            </div>

            <div className="divide-y divide-white/5 overflow-y-auto max-h-[500px]" id="chat-channels-list">
              {channels.length === 0 ? (
                <div className="p-8 text-center" id="empty-chat-state">
                  <p className="text-xs uppercase tracking-wider text-white/40 font-bold">No active discussions. Explore listings and initiate a chat.</p>
                </div>
              ) : (
                channels.map(ch => {
                  const lastMsg = ch.messages[ch.messages.length - 1];
                  const isActive = ch.id === activeChannelId;
                  return (
                    <div
                      key={ch.id}
                      id={`channel-tab-${ch.id}`}
                      onClick={() => setActiveChannelId(ch.id)}
                      className={`p-3.5 text-left cursor-pointer transition-colors ${
                        isActive 
                          ? 'bg-[#E7B53E]/10 border-l-4 border-[#E7B53E]' 
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex gap-3">
                        <img 
                          src={ch.listingImage} 
                          alt={ch.listingModel} 
                          className="h-10 w-14 rounded object-cover bg-black border border-white/10"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-black text-[#E7B53E] font-mono truncate uppercase">{ch.listingModel}</p>
                          <p className="text-xs font-black text-white uppercase tracking-tight truncate">{ch.sellerName}</p>
                          <p className="text-[10px] text-white/50 truncate mt-0.5">
                            {lastMsg ? `${lastMsg.senderName}: ${lastMsg.text}` : 'Inquire listing info'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Conversation viewport box */}
          <div className="md:col-span-2 flex flex-col h-[550px] bg-black/10" id="chat-viewport-container">
            {activeChannel ? (
              <>
                {/* Active Channel Header detailing vehicle being bought */}
                <div className="p-4 border-b border-white/10 bg-black/40 flex items-center justify-between" id="active-chat-header">
                  <div className="flex items-center gap-3 text-left">
                    <img 
                      src={activeChannel.listingImage} 
                      alt={activeChannel.listingModel} 
                      className="h-10 w-14 rounded object-cover bg-black border border-white/10"
                    />
                    <div>
                      <h4 className="font-display text-sm font-black text-white uppercase tracking-tight leading-tight">
                        {activeChannel.sellerName}
                      </h4>
                      <p className="text-[10px] font-bold text-white/45 uppercase tracking-widest mt-0.5">Referencing: {activeChannel.listingModel} • <span className="font-black text-[#E7B53E]">GH₵ {activeChannel.listingPrice.toLocaleString()}</span></p>
                    </div>
                  </div>

                  <div className="rounded bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-[8px] uppercase tracking-widest font-black text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Verified Deal</span>
                  </div>
                </div>

              {/* Messages grid area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20" id="chat-messages-container">
                {activeChannel.messages.map((msg: Message) => {
                  const isMyMsg = msg.senderId === 'currentUser';
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col ${isMyMsg ? 'items-end' : 'items-start'}`}
                    >
                      <div className={`max-w-[80%] rounded px-3.5 py-2.5 text-xs leading-relaxed ${
                        isMyMsg 
                          ? 'bg-[#E7B53E] text-black font-semibold' 
                          : 'bg-white/5 text-white border border-white/10 shadow-sm'
                      }`}>
                        <p className="text-[8px] font-black uppercase tracking-widest mb-1 opacity-70">
                          {msg.senderName}
                        </p>
                        <p className="font-medium">{msg.text}</p>
                      </div>
                      <span className="text-[8px] text-white/40 mt-1 font-mono uppercase tracking-wide">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input action form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 flex gap-2 bg-black/40" id="chat-input-form">
                <input
                  id="chat-message-input"
                  type="text"
                  className="flex-1 rounded border border-white/10 bg-black/85 py-3 px-4 text-xs focus:border-[#E7B53E] focus:outline-none text-white font-medium"
                  placeholder="Ask about DVLA plates, custom clearance status, location, etc."
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                />
                <button
                  id="chat-message-send-btn"
                  type="submit"
                  className="rounded bg-[#E7B53E] hover:bg-[#E7B53E]/85 text-black py-3 px-5 text-[10px] uppercase font-black tracking-widest cursor-pointer transition flex items-center justify-center gap-1 shadow-sm"
                >
                  <span>Send</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-white/40" id="no-active-channel-selected">
              <MessageSquare className="h-12 w-12 text-[#E7B53E]/25 mb-3 animate-pulse" />
              <p className="text-xs uppercase tracking-wider font-bold">Select any discussion in your active leads to negotiate immediately.</p>
            </div>
          )}
        </div>
        </div>
      )}
    </div>
  );
}
