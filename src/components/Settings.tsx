import { format } from 'date-fns';
import { Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useMemo, useState } from 'react';
import { useAppContext } from '../store';
import { formatCurrency } from '../utils';

export const Settings: React.FC = () => {
  const { tags, budgets, addTag, deleteTag, setBudget, transactions } = useAppContext();
  const [activeSection, setActiveSection] = useState<'budgets' | 'tags'>('budgets');

  const currentMonth = format(new Date(), 'yyyy-MM');

  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#10b981');

  const [budgetTagId, setBudgetTagId] = useState<string>('total');
  const [budgetAmount, setBudgetAmount] = useState('');

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    addTag({ name: newTagName.trim(), color: newTagColor });
    setNewTagName('');
  };

  const handleSetBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!budgetAmount) return;
    setBudget({
      tagId: budgetTagId,
      amount: parseFloat(budgetAmount),
      month: currentMonth,
    });
    setBudgetAmount('');
  };

  const tagSpending = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;
    transactions.forEach((t) => {
      if (t.date.startsWith(currentMonth)) {
        total += t.amount;
        t.tagIds.forEach((tagId) => {
          map[tagId] = (map[tagId] || 0) + t.amount;
        });
      }
    });
    return { map, total };
  }, [transactions, currentMonth]);

  const currentBudgets = budgets.filter((b) => b.month === currentMonth);

  return (
    <div className="space-y-6 pb-24 md:pb-8 h-full flex flex-col">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-stone-900 tracking-tight">Settings</h1>
          <p className="text-stone-500 text-sm mt-1">Manage budgets and tags</p>
        </div>
      </header>

      <div className="flex gap-2 bg-stone-200/50 p-1 rounded-2xl w-fit">
        <button
          onClick={() => setActiveSection('budgets')}
          className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeSection === 'budgets' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          Budgets
        </button>
        <button
          onClick={() => setActiveSection('tags')}
          className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeSection === 'tags' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-700'
          }`}
        >
          Tags
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeSection === 'budgets' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              <h2 className="text-lg font-semibold text-stone-900 mb-4">Set Monthly Budget</h2>
              <form onSubmit={handleSetBudget} className="flex flex-col sm:flex-row gap-4">
                <select
                  value={budgetTagId}
                  onChange={(e) => setBudgetTagId(e.target.value)}
                  className="px-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 focus:ring-2 focus:ring-emerald-500 flex-1"
                >
                  <option value="total">Overall Total Budget</option>
                  {tags.map((tag) => (
                    <option key={tag.id} value={tag.id}>
                      {tag.name}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 font-medium">₹</span>
                  <input
                    type="number"
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    placeholder="Amount"
                    className="w-full pl-10 pr-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={18} /> Set
                </button>
              </form>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-stone-900 px-2">Current Budgets ({format(new Date(), 'MMM yyyy')})</h2>
              {currentBudgets.length > 0 ? (
                currentBudgets.map((b) => {
                  const isTotal = b.tagId === 'total';
                  const tag = isTotal ? { name: 'Overall Budget', color: '#059669' } : tags.find((t) => t.id === b.tagId);
                  if (!tag) return null;

                  const spent = isTotal ? tagSpending.total : tagSpending.map[b.tagId] || 0;
                  const progress = (spent / b.amount) * 100;
                  const isOver = progress > 100;

                  return (
                    <div key={b.id} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                      <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.color }} />
                          <h3 className="font-semibold text-stone-900">{tag.name}</h3>
                        </div>
                        <div className="text-right">
                          <span className={`font-bold text-lg ${isOver ? 'text-red-600' : 'text-stone-900'}`}>
                            {formatCurrency(spent)}
                          </span>
                          <span className="text-stone-500 text-sm"> / {formatCurrency(b.amount)}</span>
                        </div>
                      </div>
                      <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isOver ? 'bg-red-500' : progress > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      {isOver && (
                        <p className="text-red-500 text-xs font-medium mt-2">
                          Over budget by {formatCurrency(spent - b.amount)}!
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center text-stone-400 py-8 bg-white rounded-3xl border border-stone-100">
                  No budgets set for this month
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeSection === 'tags' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              <h2 className="text-lg font-semibold text-stone-900 mb-4">Create Custom Tag</h2>
              <form onSubmit={handleAddTag} className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Tag Name"
                  className="flex-1 px-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 focus:ring-2 focus:ring-emerald-500"
                  required
                />
                <div className="flex items-center gap-4">
                  <input
                    type="color"
                    value={newTagColor}
                    onChange={(e) => setNewTagColor(e.target.value)}
                    className="w-12 h-12 rounded-xl border-none cursor-pointer bg-transparent p-0"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 flex-1 sm:flex-none"
                  >
                    <Plus size={18} /> Add Tag
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              <h2 className="text-lg font-semibold text-stone-900 mb-4">All Tags</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {tags.map((tag) => (
                  <div key={tag.id} className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 border border-stone-100">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.color }} />
                      <span className="font-medium text-stone-900">{tag.name}</span>
                    </div>
                    {!tag.isPredefined && (
                      <button
                        onClick={() => deleteTag(tag.id)}
                        className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        title="Delete tag"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
