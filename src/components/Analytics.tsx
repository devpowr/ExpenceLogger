import { format, isSameMonth, parseISO, subMonths } from 'date-fns';
import { motion } from 'motion/react';
import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAppContext } from '../store';
import { formatCurrency } from '../utils';

export const Analytics: React.FC = () => {
  const { transactions, tags } = useAppContext();

  const currentMonth = new Date();

  const { dailyData, topTransactions, tagBreakdown } = useMemo(() => {
    const dailyMap: Record<string, number> = {};
    const tagMap: Record<string, number> = {};
    const currentMonthTxs = [];

    transactions.forEach((t) => {
      const date = parseISO(t.date);
      if (isSameMonth(date, currentMonth)) {
        currentMonthTxs.push(t);
        const day = format(date, 'dd MMM');
        dailyMap[day] = (dailyMap[day] || 0) + t.amount;

        t.tagIds.forEach((tagId) => {
          tagMap[tagId] = (tagMap[tagId] || 0) + t.amount;
        });
      }
    });

    const daily = Object.entries(dailyMap)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const topTxs = [...currentMonthTxs].sort((a, b) => b.amount - a.amount).slice(0, 5);

    const breakdown = Object.entries(tagMap)
      .map(([tagId, amount]) => ({
        name: tags.find((t) => t.id === tagId)?.name || 'Unknown',
        amount,
        color: tags.find((t) => t.id === tagId)?.color || '#ccc',
      }))
      .sort((a, b) => b.amount - a.amount);

    return { dailyData: daily, topTransactions: topTxs, tagBreakdown: breakdown };
  }, [transactions, tags]);

  return (
    <div className="space-y-6 pb-24 md:pb-8 h-full flex flex-col">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-stone-900 tracking-tight">Analytics</h1>
          <p className="text-stone-500 text-sm mt-1">{format(currentMonth, 'MMMM yyyy')} Insights</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 overflow-y-auto">
        {/* Daily Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 flex flex-col min-h-[300px]"
        >
          <h2 className="text-lg font-semibold text-stone-900 mb-6">Daily Spending Trend</h2>
          <div className="flex-1 w-full h-full min-h-[200px]">
            {dailyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#a8a29e', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#a8a29e', fontSize: 12 }} tickFormatter={(val) => `₹${val}`} dx={-10} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line type="monotone" dataKey="amount" stroke="#059669" strokeWidth={3} dot={{ r: 4, fill: '#059669', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-stone-400">No data for this month</div>
            )}
          </div>
        </motion.div>

        {/* Tag Breakdown Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 flex flex-col min-h-[300px]"
        >
          <h2 className="text-lg font-semibold text-stone-900 mb-6">Spending by Category</h2>
          <div className="flex-1 w-full h-full min-h-[200px]">
            {tagBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tagBreakdown} layout="vertical" margin={{ top: 0, right: 0, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f5f5f4" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#a8a29e', fontSize: 12 }} tickFormatter={(val) => `₹${val}`} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#57534e', fontSize: 12, fontWeight: 500 }} dx={-10} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    cursor={{ fill: '#f5f5f4' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="amount" radius={[0, 8, 8, 0]} barSize={24}>
                    {tagBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-stone-400">No data for this month</div>
            )}
          </div>
        </motion.div>

        {/* Highest Single Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 col-span-1 lg:col-span-2"
        >
          <h2 className="text-lg font-semibold text-stone-900 mb-6">Highest Single Transactions</h2>
          <div className="space-y-4">
            {topTransactions.length > 0 ? (
              topTransactions.map((t, i) => (
                <div key={t.id} className="flex items-center justify-between p-4 rounded-2xl bg-stone-50 hover:bg-stone-100 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-stone-500 font-bold shadow-sm border border-stone-100">
                      #{i + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-stone-900">{t.description}</h3>
                      <p className="text-sm text-stone-500">{format(parseISO(t.date), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-stone-900 text-lg">{formatCurrency(t.amount)}</span>
                    <div className="flex gap-1 mt-1 justify-end">
                      {t.tagIds.slice(0, 2).map((tagId) => {
                        const tag = tags.find((tg) => tg.id === tagId);
                        if (!tag) return null;
                        return (
                          <span
                            key={tag.id}
                            className="text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider"
                            style={{ backgroundColor: `${tag.color}15`, color: tag.color }}
                          >
                            {tag.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-stone-400 py-8">No transactions this month</div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
