import { format, isSameMonth, parseISO, subMonths } from 'date-fns';
import { ArrowDownRight, ArrowUpRight, TrendingUp, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useMemo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useAppContext } from '../store';
import { formatCurrency } from '../utils';

export const Dashboard: React.FC = () => {
  const { transactions, tags, budgets } = useAppContext();

  const currentMonth = new Date();
  const lastMonth = subMonths(currentMonth, 1);

  const { currentMonthTotal, lastMonthTotal, tagTotals, recentTransactions } = useMemo(() => {
    let currentTotal = 0;
    let lastTotal = 0;
    const tagMap: Record<string, number> = {};

    transactions.forEach((t) => {
      const date = parseISO(t.date);
      if (isSameMonth(date, currentMonth)) {
        currentTotal += t.amount;
        t.tagIds.forEach((tagId) => {
          tagMap[tagId] = (tagMap[tagId] || 0) + t.amount;
        });
      } else if (isSameMonth(date, lastMonth)) {
        lastTotal += t.amount;
      }
    });

    const totals = Object.entries(tagMap)
      .map(([tagId, amount]) => ({
        tag: tags.find((t) => t.id === tagId) || { id: tagId, name: 'Unknown', color: '#ccc' },
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      currentMonthTotal: currentTotal,
      lastMonthTotal: lastTotal,
      tagTotals: totals,
      recentTransactions: transactions.slice(0, 5),
    };
  }, [transactions, tags]);

  const percentageChange =
    lastMonthTotal === 0
      ? 100
      : ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;

  const pieData = tagTotals.slice(0, 5).map((t) => ({
    name: t.tag.name,
    value: t.amount,
    color: t.tag.color,
  }));

  const overallBudget = budgets.find((b) => b.tagId === 'total' && b.month === format(currentMonth, 'yyyy-MM'));
  const budgetProgress = overallBudget ? (currentMonthTotal / overallBudget.amount) * 100 : 0;

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-stone-900 tracking-tight">Dashboard</h1>
          <p className="text-stone-500 text-sm mt-1">{format(currentMonth, 'MMMM yyyy')} Overview</p>
        </div>
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shadow-sm">
          <Wallet size={24} />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Total Spent Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 col-span-1 md:col-span-2 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -mr-8 -mt-8 z-0" />
          <div className="relative z-10">
            <h2 className="text-stone-500 font-medium mb-2">Total Spent</h2>
            <div className="flex items-end gap-4">
              <span className="text-4xl md:text-5xl font-bold text-stone-900 tracking-tight">
                {formatCurrency(currentMonthTotal)}
              </span>
              <div
                className={`flex items-center text-sm font-medium mb-1 px-2 py-1 rounded-lg ${
                  percentageChange > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {percentageChange > 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                <span>{Math.abs(percentageChange).toFixed(1)}%</span>
              </div>
            </div>

            {overallBudget && (
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-stone-500">Monthly Budget</span>
                  <span className="font-medium text-stone-700">{formatCurrency(overallBudget.amount)}</span>
                </div>
                <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      budgetProgress > 90 ? 'bg-red-500' : budgetProgress > 75 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(budgetProgress, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Top Categories Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 flex flex-col"
        >
          <h2 className="text-stone-900 font-semibold mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-emerald-600" />
            Top Categories
          </h2>
          <div className="flex-1 min-h-[180px] relative">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-stone-400 text-sm">
                No data this month
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Transactions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden"
      >
        <div className="p-6 border-b border-stone-100 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-stone-900">Recent Transactions</h2>
          <button className="text-emerald-600 text-sm font-medium hover:text-emerald-700 transition-colors">
            View All
          </button>
        </div>
        <div className="divide-y divide-stone-50">
          {recentTransactions.length > 0 ? (
            recentTransactions.map((t) => (
              <div key={t.id} className="p-4 md:p-6 flex items-center justify-between hover:bg-stone-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{
                      backgroundColor: tags.find((tag) => tag.id === t.tagIds[0])?.color || '#ccc',
                    }}
                  >
                    {t.description.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-medium text-stone-900">{t.description}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-stone-500">{format(parseISO(t.date), 'MMM dd, yyyy')}</span>
                      <span className="w-1 h-1 rounded-full bg-stone-300" />
                      <span className="text-xs text-stone-500 capitalize">{t.paymentMethod}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-stone-900 block">{formatCurrency(t.amount)}</span>
                  <div className="flex gap-1 mt-1 justify-end">
                    {t.tagIds.slice(0, 2).map((tagId) => {
                      const tag = tags.find((tg) => tg.id === tagId);
                      if (!tag) return null;
                      return (
                        <span
                          key={tag.id}
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                        >
                          {tag.name}
                        </span>
                      );
                    })}
                    {t.tagIds.length > 2 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-stone-100 text-stone-500">
                        +{t.tagIds.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-stone-500">No transactions yet. Start logging!</div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
