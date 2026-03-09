import { format, parseISO } from 'date-fns';
import { Filter, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { useAppContext } from '../store';
import { formatCurrency } from '../utils';

export const TransactionList: React.FC = () => {
  const { transactions, tags, deleteTransaction } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        const matchesSearch =
          t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.amount.toString().includes(searchTerm);
        const matchesTag = selectedTag === 'all' || t.tagIds.includes(selectedTag);
        const matchesMethod = selectedMethod === 'all' || t.paymentMethod === selectedMethod;
        return matchesSearch && matchesTag && matchesMethod;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          return sortOrder === 'desc'
            ? new Date(b.date).getTime() - new Date(a.date).getTime()
            : new Date(a.date).getTime() - new Date(b.date).getTime();
        } else {
          return sortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount;
        }
      });
  }, [transactions, searchTerm, selectedTag, selectedMethod, sortBy, sortOrder]);

  return (
    <div className="space-y-6 pb-24 md:pb-8 h-full flex flex-col">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-stone-900 tracking-tight">Transactions</h1>
          <p className="text-stone-500 text-sm mt-1">{filteredTransactions.length} entries found</p>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-stone-100 space-y-4">
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search descriptions, amounts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-stone-50 border-none rounded-2xl text-stone-900 focus:ring-2 focus:ring-emerald-500 transition-shadow"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="px-4 py-2 bg-stone-50 border-none rounded-xl text-sm font-medium text-stone-700 focus:ring-2 focus:ring-emerald-500 appearance-none pr-8 relative"
            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
          >
            <option value="all">All Tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>

          <select
            value={selectedMethod}
            onChange={(e) => setSelectedMethod(e.target.value)}
            className="px-4 py-2 bg-stone-50 border-none rounded-xl text-sm font-medium text-stone-700 focus:ring-2 focus:ring-emerald-500 appearance-none pr-8 relative capitalize"
            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
          >
            <option value="all">All Methods</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
            <option value="cash">Cash</option>
          </select>

          <button
            onClick={() => {
              if (sortBy === 'date') {
                if (sortOrder === 'desc') setSortOrder('asc');
                else { setSortBy('amount'); setSortOrder('desc'); }
              } else {
                if (sortOrder === 'desc') setSortOrder('asc');
                else { setSortBy('date'); setSortOrder('desc'); }
              }
            }}
            className="flex items-center gap-2 px-4 py-2 bg-stone-50 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <SlidersHorizontal size={16} />
            Sort: {sortBy === 'date' ? 'Date' : 'Amount'} ({sortOrder === 'desc' ? '↓' : '↑'})
          </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden flex flex-col">
        <div className="overflow-y-auto flex-1 p-2 md:p-4">
          <div className="space-y-2">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((t) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl border border-stone-100 bg-white hover:shadow-md transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                      style={{
                        backgroundColor: tags.find((tag) => tag.id === t.tagIds[0])?.color || '#ccc',
                      }}
                    >
                      {t.description.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-stone-900 text-lg leading-tight">{t.description}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-sm text-stone-500 font-medium">{format(parseISO(t.date), 'MMM dd, yyyy')}</span>
                        <span className="w-1 h-1 rounded-full bg-stone-300" />
                        <span className="text-sm text-stone-500 capitalize font-medium">{t.paymentMethod}</span>
                        {t.isRecurring && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-stone-300" />
                            <span className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-md font-semibold">Recurring</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full pl-16 sm:pl-0">
                    <div className="flex flex-wrap gap-1 max-w-[150px] justify-end">
                      {t.tagIds.map((tagId) => {
                        const tag = tags.find((tg) => tg.id === tagId);
                        if (!tag) return null;
                        return (
                          <span
                            key={tag.id}
                            className="text-[10px] px-2 py-1 rounded-md font-bold uppercase tracking-wider"
                            style={{ backgroundColor: `${tag.color}15`, color: tag.color }}
                          >
                            {tag.name}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-stone-900 text-xl tracking-tight">
                        {formatCurrency(t.amount)}
                      </span>
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Delete transaction"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-12 text-center text-stone-500 flex flex-col items-center justify-center h-full">
                <Filter size={48} className="text-stone-200 mb-4" />
                <p className="text-lg font-medium text-stone-900">No transactions found</p>
                <p className="text-sm mt-1">Try adjusting your filters or search term.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
