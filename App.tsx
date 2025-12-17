import React, { useState, useEffect, useRef } from 'react';
import { CreditCard, CheckCircle, Clock, MapPin, Send, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Plan, User, MembershipType, Tab, UserMembership, ChatMessage } from './types';
import { PLANS, INITIAL_USER } from './constants';
import BottomNav from './components/BottomNav';
import GateControl from './components/GateControl';
import { createChatSession, sendMessageToGemini } from './services/geminiService';

// --- Helper Components (Inline for simplicity as requested per file structure limits) ---

const PlanCard: React.FC<{ plan: Plan; onSelect: (plan: Plan) => void }> = ({ plan, onSelect }) => (
  <div className="bg-dark-800 rounded-xl p-5 border border-gray-700 shadow-md mb-4 flex flex-col">
    <div className="flex justify-between items-start mb-2">
      <h3 className="text-xl font-bold text-white">{plan.name}</h3>
      <span className="bg-gray-700 text-xs px-2 py-1 rounded text-gray-300">{plan.duration}</span>
    </div>
    <div className="text-2xl font-bold text-brand-500 mb-4">${plan.price}</div>
    <ul className="text-gray-400 text-sm space-y-2 mb-4 flex-grow">
      {plan.features.map((f, i) => (
        <li key={i} className="flex items-center">
          <CheckCircle size={14} className="mr-2 text-brand-600" />
          {f}
        </li>
      ))}
    </ul>
    <button
      onClick={() => onSelect(plan)}
      className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-lg transition-colors"
    >
      Select Plan
    </button>
  </div>
);

const MembershipCard: React.FC<{ membership: UserMembership; plan: Plan }> = ({ membership, plan }) => (
  <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-5 border-l-4 border-brand-500 shadow-md mb-4 relative overflow-hidden">
    <div className="absolute right-0 top-0 p-4 opacity-10">
      {membership.type === MembershipType.GYM ? <Plus size={80} /> : <MapPin size={80} />}
    </div>
    <div className="relative z-10">
      <div className="flex justify-between items-center mb-1">
        <h4 className="text-lg font-bold text-white">{plan.name}</h4>
        <div className={`px-2 py-0.5 rounded text-xs font-bold ${membership.isActive ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
          {membership.isActive ? 'ACTIVE' : 'EXPIRED'}
        </div>
      </div>
      <p className="text-gray-400 text-sm mb-3">{membership.type === MembershipType.GYM ? 'Gym Access' : 'Parking Access'}</p>
      <div className="flex items-center text-xs text-gray-500 space-x-4">
        <div className="flex items-center">
          <Clock size={12} className="mr-1" />
          Expires: {new Date(membership.expiryDate).toLocaleDateString()}
        </div>
      </div>
    </div>
  </div>
);

const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-dark-900 rounded-2xl w-full max-w-sm border border-gray-800 shadow-2xl overflow-hidden">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
        </div>
        <div className="p-4 max-h-[70vh] overflow-y-auto no-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- Mock Data for Charts ---
const VISIT_DATA = [
  { day: 'Mon', visits: 1 },
  { day: 'Tue', visits: 0 },
  { day: 'Wed', visits: 1 },
  { day: 'Thu', visits: 1 },
  { day: 'Fri', visits: 0 },
  { day: 'Sat', visits: 1 },
  { day: 'Sun', visits: 0 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Hi! I am FitPark Bot. How can I help you today?', timestamp: new Date() }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const chatSessionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Stats State
  const [gateUsageCount, setGateUsageCount] = useState(14);

  useEffect(() => {
    chatSessionRef.current = createChatSession();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatTyping]);

  const handlePlanSelect = (plan: Plan) => {
    setSelectedPlan(plan);
    setPaymentModalOpen(true);
  };

  const handlePayment = () => {
    if (!selectedPlan) return;
    setIsProcessingPayment(true);
    
    // Simulate API Call
    setTimeout(() => {
      const now = new Date();
      const expiry = new Date();
      if (selectedPlan.duration === 'Daily') expiry.setDate(now.getDate() + 1);
      if (selectedPlan.duration === 'Monthly') expiry.setMonth(now.getMonth() + 1);
      if (selectedPlan.duration === 'Yearly') expiry.setFullYear(now.getFullYear() + 1);

      const newMembership: UserMembership = {
        id: Math.random().toString(36).substr(2, 9),
        planId: selectedPlan.id,
        type: selectedPlan.type,
        startDate: now.toISOString(),
        expiryDate: expiry.toISOString(),
        isActive: true,
      };

      setUser(prev => ({
        ...prev,
        memberships: [...prev.memberships, newMembership]
      }));

      setIsProcessingPayment(false);
      setPaymentModalOpen(false);
      setSelectedPlan(null);
      setActiveTab(Tab.HOME); // Go back home to show success state implicitly via UI
    }, 2000);
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !chatSessionRef.current) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsChatTyping(true);

    try {
      const responseText = await sendMessageToGemini(chatSessionRef.current, userMsg.text);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMsg]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsChatTyping(false);
    }
  };

  const handleGateUnlock = () => {
    setGateUsageCount(c => c + 1);
  };

  // --- Views ---

  const renderHome = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Welcome back,</h1>
          <p className="text-brand-500 font-medium">{user.name}</p>
        </div>
        <img src={user.avatar} alt="Profile" className="w-10 h-10 rounded-full border-2 border-gray-700" />
      </div>

      {/* Gate Control */}
      <div className="bg-dark-800 rounded-2xl p-6 shadow-xl border border-gray-800">
        <h2 className="text-gray-400 text-sm font-bold tracking-wider mb-4 uppercase text-center">Main Gate Access</h2>
        <GateControl memberships={user.memberships} onUnlock={handleGateUnlock} />
      </div>

      {/* Active Memberships Summary */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-white font-bold text-lg">My Passes</h2>
          <button onClick={() => setActiveTab(Tab.GYM)} className="text-brand-500 text-sm font-medium">Add New</button>
        </div>
        {user.memberships.length === 0 ? (
          <div className="bg-gray-900/50 border border-dashed border-gray-700 rounded-xl p-6 text-center">
            <p className="text-gray-500 mb-2">No active memberships</p>
            <button 
              onClick={() => setActiveTab(Tab.GYM)}
              className="text-brand-500 text-sm underline"
            >
              Browses Plans
            </button>
          </div>
        ) : (
          user.memberships.map(m => {
             const plan = PLANS.find(p => p.id === m.planId) || PLANS[0];
             return <MembershipCard key={m.id} membership={m} plan={plan} />;
          })
        )}
      </div>
    </div>
  );

  const renderPlans = (type: MembershipType) => (
    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
      <h2 className="text-2xl font-bold text-white mb-6">
        {type === MembershipType.GYM ? 'Gym Memberships' : 'Parking Permits'}
      </h2>
      {PLANS.filter(p => p.type === type).map(plan => (
        <PlanCard key={plan.id} plan={plan} onSelect={handlePlanSelect} />
      ))}
    </div>
  );

  const renderAssistant = () => (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="bg-dark-800 p-4 border-b border-gray-800 flex items-center shadow-sm">
        <div className="w-2 h-2 rounded-full bg-brand-500 mr-2 animate-pulse"></div>
        <h2 className="text-white font-bold">FitPark AI Assistant</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {chatMessages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-brand-600 text-white rounded-br-none' 
                : 'bg-dark-800 text-gray-200 border border-gray-700 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isChatTyping && (
          <div className="flex justify-start">
            <div className="bg-dark-800 border border-gray-700 p-3 rounded-2xl rounded-bl-none flex space-x-1">
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-0"></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div>
              <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-300"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-dark-900 border-t border-gray-800">
        <div className="flex items-center bg-dark-800 rounded-full px-4 py-2 border border-gray-700">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask about plans or gym rules..."
            className="bg-transparent text-white flex-grow outline-none text-sm placeholder-gray-500"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isChatTyping}
            className="ml-2 text-brand-500 disabled:opacity-50"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col items-center py-6">
        <div className="relative">
          <img src={user.avatar} alt="Profile" className="w-24 h-24 rounded-full border-4 border-dark-800 shadow-xl" />
          <div className="absolute bottom-0 right-0 bg-brand-500 p-1.5 rounded-full border-2 border-dark-900">
            <UserIcon size={14} className="text-white" />
          </div>
        </div>
        <h2 className="text-xl font-bold text-white mt-4">{user.name}</h2>
        <p className="text-gray-500 text-sm">{user.email}</p>
      </div>

      <div className="bg-dark-800 rounded-xl p-5 border border-gray-700">
        <h3 className="text-gray-300 font-bold mb-4 flex items-center">
          <BarChart size={18} className="mr-2 text-brand-500" />
          Weekly Activity
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={VISIT_DATA}>
              <XAxis dataKey="day" stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                cursor={{ fill: 'transparent' }}
              />
              <Bar dataKey="visits" radius={[4, 4, 0, 0]}>
                {VISIT_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.visits > 0 ? '#22c55e' : '#374151'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-dark-800 rounded-xl p-1 divide-y divide-gray-700 border border-gray-700">
         <div className="p-4 flex justify-between items-center">
           <span className="text-gray-300">Total Gate Uses</span>
           <span className="text-white font-bold">{gateUsageCount}</span>
         </div>
         <div className="p-4 flex justify-between items-center">
           <span className="text-gray-300">Payment Methods</span>
           <div className="flex items-center text-gray-400">
             <CreditCard size={16} className="mr-2" />
             <span className="text-sm">•••• 4242</span>
           </div>
         </div>
         <button className="w-full p-4 text-left text-red-400 text-sm hover:bg-red-900/10 transition-colors flex items-center">
            <Trash2 size={16} className="mr-2" />
            Delete Account
         </button>
      </div>
    </div>
  );

  // --- Main Render ---

  return (
    <div className="min-h-screen bg-black flex justify-center text-white font-sans selection:bg-brand-500 selection:text-white">
      {/* Mobile container simulation */}
      <div className="w-full max-w-md bg-dark-950 h-screen overflow-hidden relative flex flex-col shadow-2xl">
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto no-scrollbar pb-20 p-5">
           {activeTab === Tab.HOME && renderHome()}
           {activeTab === Tab.GYM && renderPlans(MembershipType.GYM)}
           {activeTab === Tab.PARKING && renderPlans(MembershipType.PARKING)}
           {activeTab === Tab.ASSISTANT && renderAssistant()}
           {activeTab === Tab.PROFILE && renderProfile()}
        </main>

        {/* Bottom Navigation */}
        <BottomNav currentTab={activeTab} onTabChange={setActiveTab} />

        {/* Payment Modal */}
        <Modal 
          isOpen={isPaymentModalOpen} 
          onClose={() => setPaymentModalOpen(false)}
          title={`Secure Checkout - $${selectedPlan?.price}`}
        >
          {isProcessingPayment ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-300">Processing Payment...</p>
            </div>
          ) : (
            <div className="space-y-4">
               <div className="bg-dark-800 p-3 rounded-lg border border-gray-700">
                  <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Plan</p>
                  <p className="font-bold text-white">{selectedPlan?.name}</p>
                  <p className="text-sm text-gray-400">{selectedPlan?.duration}</p>
               </div>
               
               <div className="space-y-2">
                 <label className="text-sm text-gray-400 block">Card Number</label>
                 <div className="relative">
                   <CreditCard className="absolute left-3 top-3 text-gray-500" size={18} />
                   <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-dark-800 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all" />
                 </div>
               </div>

               <div className="flex space-x-3">
                 <div className="space-y-2 flex-1">
                   <label className="text-sm text-gray-400 block">Expiry</label>
                   <input type="text" placeholder="MM/YY" className="w-full bg-dark-800 border border-gray-700 rounded-lg py-2.5 px-3 text-white focus:ring-2 focus:ring-brand-500 outline-none" />
                 </div>
                 <div className="space-y-2 flex-1">
                   <label className="text-sm text-gray-400 block">CVC</label>
                   <input type="text" placeholder="123" className="w-full bg-dark-800 border border-gray-700 rounded-lg py-2.5 px-3 text-white focus:ring-2 focus:ring-brand-500 outline-none" />
                 </div>
               </div>

               <button 
                onClick={handlePayment}
                className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-lg mt-4 shadow-lg shadow-brand-900/50 transition-all active:scale-95"
               >
                 Pay ${selectedPlan?.price}
               </button>
            </div>
          )}
        </Modal>

      </div>
    </div>
  );
}