import React, { createContext, useContext, useEffect, useState } from 'react';
import { Budget, PREDEFINED_TAGS, Tag, Transaction } from './types';

interface AppState {
  transactions: Transaction[];
  tags: Tag[];
  budgets: Budget[];
}

interface AppContextType extends AppState {
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, t: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addTag: (t: Omit<Tag, 'id'>) => void;
  updateTag: (id: string, t: Partial<Tag>) => void;
  deleteTag: (id: string) => void;
  setBudget: (b: Omit<Budget, 'id'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('finance-app-state');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse state', e);
      }
    }
    return {
      transactions: [],
      tags: PREDEFINED_TAGS,
      budgets: [],
    };
  });

  useEffect(() => {
    localStorage.setItem('finance-app-state', JSON.stringify(state));
  }, [state]);

  const addTransaction = (t: Omit<Transaction, 'id'>) => {
    setState((prev) => ({
      ...prev,
      transactions: [{ ...t, id: Math.random().toString(36).substring(2, 9) }, ...prev.transactions],
    }));
  };

  const updateTransaction = (id: string, t: Partial<Transaction>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tr) => (tr.id === id ? { ...tr, ...t } : tr)),
    }));
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tr) => tr.id !== id),
    }));
  };

  const addTag = (t: Omit<Tag, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tags: [...prev.tags, { ...t, id: Math.random().toString(36).substring(2, 9) }],
    }));
  };

  const updateTag = (id: string, t: Partial<Tag>) => {
    setState((prev) => ({
      ...prev,
      tags: prev.tags.map((tag) => (tag.id === id ? { ...tag, ...t } : tag)),
    }));
  };

  const deleteTag = (id: string) => {
    setState((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag.id !== id),
      // Also remove this tag from all transactions
      transactions: prev.transactions.map((tr) => ({
        ...tr,
        tagIds: tr.tagIds.filter((tid) => tid !== id),
      })),
      // And remove budgets for this tag
      budgets: prev.budgets.filter((b) => b.tagId !== id),
    }));
  };

  const setBudget = (b: Omit<Budget, 'id'>) => {
    setState((prev) => {
      const existing = prev.budgets.find((bg) => bg.tagId === b.tagId && bg.month === b.month);
      if (existing) {
        return {
          ...prev,
          budgets: prev.budgets.map((bg) => (bg.id === existing.id ? { ...bg, ...b } : bg)),
        };
      }
      return {
        ...prev,
        budgets: [...prev.budgets, { ...b, id: Math.random().toString(36).substring(2, 9) }],
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addTag,
        updateTag,
        deleteTag,
        setBudget,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
