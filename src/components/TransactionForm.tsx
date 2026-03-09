import { format } from 'date-fns';
import { Camera, Check, ChevronDown, Tag as TagIcon, X } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { useAppContext } from '../store';
import { PaymentMethod, Tag, Transaction } from '../types';

interface TransactionFormProps {
  onClose: () => void;
  initialData?: Transaction;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onClose, initialData }) => {
  const { addTransaction, updateTransaction, tags } = useAppContext();

  const [amount, setAmount] = useState(initialData?.amount.toString() || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [date, setDate] = useState(initialData?.date.split('T')[0] || format(new Date(), 'yyyy-MM-dd'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initialData?.paymentMethod || 'upi');
  const [selectedTags, setSelectedTags] = useState<string[]>(initialData?.tagIds || []);
  const [isRecurring, setIsRecurring] = useState(initialData?.isRecurring || false);
  const [receiptUrl, setReceiptUrl] = useState(initialData?.receiptUrl || '');

  const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !description || selectedTags.length === 0) return;

    const transactionData = {
      amount: parseFloat(amount),
      description,
      date: new Date(date).toISOString(),
      paymentMethod,
      tagIds: selectedTags,
      isRecurring,
      receiptUrl,
    };

    if (initialData) {
      updateTransaction(initialData.id, transactionData);
    } else {
      addTransaction(transactionData);
    }
    onClose();
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      className="bg-white rounded-[2rem] shadow-xl border border-stone-100 overflow-hidden max-w-lg w-full mx-auto flex flex-col max-h-[90vh]"
    >
      <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
        <h2 className="text-xl font-bold text-stone-900">{initialData ? 'Edit Expense' : 'New Expense'}</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-full hover:bg-stone-200 text-stone-500 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-6">
        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-2">Amount (₹)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-xl font-medium">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-10 pr-4 py-4 bg-stone-50 border-none rounded-2xl text-2xl font-bold text-stone-900 focus:ring-2 focus:ring-emerald-500 transition-shadow"
              placeholder="0.00"
              step="0.01"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-2">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 focus:ring-2 focus:ring-emerald-500 transition-shadow"
            placeholder="What was this for?"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 focus:ring-2 focus:ring-emerald-500 transition-shadow"
              required
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Payment Method</label>
            <div className="relative">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-4 py-3 bg-stone-50 border-none rounded-xl text-stone-900 appearance-none focus:ring-2 focus:ring-emerald-500 transition-shadow capitalize"
              >
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="cash">Cash</option>
              </select>
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="relative">
          <label className="block text-sm font-medium text-stone-700 mb-2 flex justify-between items-center">
            <span>Tags</span>
            <span className="text-xs text-stone-400 font-normal">Select multiple</span>
          </label>
          <button
            type="button"
            onClick={() => setIsTagDropdownOpen(!isTagDropdownOpen)}
            className="w-full px-4 py-3 bg-stone-50 border-none rounded-xl text-left flex items-center justify-between focus:ring-2 focus:ring-emerald-500 transition-shadow"
          >
            <div className="flex flex-wrap gap-2">
              {selectedTags.length > 0 ? (
                selectedTags.map((id) => {
                  const tag = tags.find((t) => t.id === id);
                  if (!tag) return null;
                  return (
                    <span
                      key={id}
                      className="text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1"
                      style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                    >
                      {tag.name}
                    </span>
                  );
                })
              ) : (
                <span className="text-stone-400">Select tags...</span>
              )}
            </div>
            <ChevronDown size={16} className={`text-stone-400 transition-transform ${isTagDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isTagDropdownOpen && (
            <div className="absolute z-20 mt-2 w-full bg-white border border-stone-100 rounded-2xl shadow-xl max-h-60 overflow-y-auto p-2">
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-stone-50 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.color }} />
                    <span className="text-stone-700 font-medium text-sm">{tag.name}</span>
                  </div>
                  {selectedTags.includes(tag.id) && <Check size={16} className="text-emerald-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Receipt & Recurring */}
        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${isRecurring ? 'bg-emerald-600 border-emerald-600' : 'border-stone-300 group-hover:border-emerald-500'}`}>
              {isRecurring && <Check size={14} className="text-white" />}
            </div>
            <input
              type="checkbox"
              className="hidden"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
            />
            <span className="text-sm font-medium text-stone-700">Recurring Expense</span>
          </label>

          <div>
            <input
              type="file"
              accept="image/*"
              id="receipt-upload"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <label
              htmlFor="receipt-upload"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium cursor-pointer transition-colors ${
                receiptUrl ? 'bg-emerald-50 text-emerald-600' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Camera size={16} />
              {receiptUrl ? 'Receipt Added' : 'Add Receipt'}
            </label>
          </div>
        </div>
      </form>

      <div className="p-6 border-t border-stone-100 bg-stone-50/50">
        <button
          onClick={handleSubmit}
          disabled={!amount || !description || selectedTags.length === 0}
          className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          {initialData ? 'Save Changes' : 'Log Expense'}
        </button>
      </div>
    </motion.div>
  );
};
