import { AnimatePresence } from 'motion/react';
import React, { useState } from 'react';
import { Analytics } from './components/Analytics';
import { Dashboard } from './components/Dashboard';
import { Layout } from './components/Layout';
import { Settings } from './components/Settings';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { AppProvider } from './store';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <AppProvider>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab} onAddClick={() => setIsAddModalOpen(true)}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'transactions' && <TransactionList />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'settings' && <Settings />}
      </Layout>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
            <TransactionForm onClose={() => setIsAddModalOpen(false)} />
          </div>
        )}
      </AnimatePresence>
    </AppProvider>
  );
}
