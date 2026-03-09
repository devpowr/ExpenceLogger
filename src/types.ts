export type PaymentMethod = 'cash' | 'upi' | 'card';

export interface Tag {
  id: string;
  name: string;
  color: string;
  isPredefined?: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  date: string; // ISO string
  description: string;
  tagIds: string[];
  paymentMethod: PaymentMethod;
  receiptUrl?: string; // Base64 or URL
  isRecurring?: boolean;
}

export interface Budget {
  id: string;
  tagId: string; // 'total' for overall budget, or specific tag ID
  amount: number;
  month: string; // 'YYYY-MM'
}

export const PREDEFINED_TAGS: Tag[] = [
  { id: 't1', name: 'Food & Beverage', color: '#f59e0b', isPredefined: true },
  { id: 't2', name: 'Grocery', color: '#10b981', isPredefined: true },
  { id: 't3', name: 'Transport', color: '#3b82f6', isPredefined: true },
  { id: 't4', name: 'Fuel', color: '#ef4444', isPredefined: true },
  { id: 't5', name: 'Clothing', color: '#ec4899', isPredefined: true },
  { id: 't6', name: 'Healthcare', color: '#14b8a6', isPredefined: true },
  { id: 't7', name: 'Entertainment', color: '#8b5cf6', isPredefined: true },
  { id: 't8', name: 'Bills & Utilities', color: '#64748b', isPredefined: true },
  { id: 't9', name: 'Education', color: '#f97316', isPredefined: true },
  { id: 't10', name: 'Personal Care', color: '#06b6d4', isPredefined: true },
];
