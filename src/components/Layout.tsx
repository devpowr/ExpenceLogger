import { motion } from 'motion/react';
import { BarChart3, Home, PlusCircle, Settings, Wallet } from 'lucide-react';
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onAddClick: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, onAddClick }) => {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'transactions', icon: Wallet, label: 'Log' },
    { id: 'add', icon: PlusCircle, label: 'Add', isAction: true },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-stone-50 text-stone-900 overflow-hidden font-sans">
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 md:pl-20">
        <div className="max-w-7xl mx-auto w-full h-full p-4 md:p-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 px-6 py-3 pb-safe z-50">
        <ul className="flex justify-between items-center">
          {navItems.map((item) => (
            <li key={item.id}>
              {item.isAction ? (
                <button
                  onClick={onAddClick}
                  className="bg-emerald-600 text-white p-3 rounded-2xl shadow-lg shadow-emerald-600/30 transform -translate-y-4 hover:scale-105 transition-transform"
                >
                  <item.icon size={24} />
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`flex flex-col items-center p-2 transition-colors ${
                    activeTab === item.id ? 'text-emerald-600' : 'text-stone-400 hover:text-stone-600'
                  }`}
                >
                  <item.icon size={20} className={activeTab === item.id ? 'fill-emerald-600/20' : ''} />
                  <span className="text-[10px] mt-1 font-medium">{item.label}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Desktop Side Nav */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-20 bg-white border-r border-stone-200 py-8 z-50 items-center justify-between">
        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm">
          F
        </div>
        <ul className="flex flex-col gap-6">
          {navItems.map((item) => (
            <li key={item.id}>
              {item.isAction ? (
                <button
                  onClick={onAddClick}
                  className="bg-emerald-600 text-white p-3 rounded-2xl shadow-lg shadow-emerald-600/30 hover:scale-105 transition-transform"
                >
                  <item.icon size={24} />
                </button>
              ) : (
                <button
                  onClick={() => setActiveTab(item.id)}
                  className={`p-3 rounded-xl transition-colors ${
                    activeTab === item.id
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'text-stone-400 hover:bg-stone-50 hover:text-stone-600'
                  }`}
                  title={item.label}
                >
                  <item.icon size={24} className={activeTab === item.id ? 'fill-emerald-600/20' : ''} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="w-10 h-10 rounded-full bg-stone-200 border-2 border-white shadow-sm overflow-hidden">
          <img src="https://picsum.photos/seed/user/100/100" alt="User" referrerPolicy="no-referrer" />
        </div>
      </nav>
    </div>
  );
};
