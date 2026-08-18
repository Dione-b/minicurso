import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction, TransactionDraft } from '../types';

interface TransactionState {
  transactions: Transaction[];
  addTransaction: (draft: TransactionDraft) => Transaction;
  updateTransaction: (id: string, draft: TransactionDraft) => void;
  removeTransaction: (id: string) => void;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set) => ({
      transactions: [],
      addTransaction: (draft) => {
        const transaction: Transaction = {
          ...draft,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ transactions: [...state.transactions, transaction] }));
        return transaction;
      },
      updateTransaction: (id, draft) =>
        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...draft } : t,
          ),
        })),
      removeTransaction: (id) =>
        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'monitor-gastos:transactions',
      version: 1,
    },
  ),
);