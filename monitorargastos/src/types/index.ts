export type TransactionType = 'income' | 'expense';

export type FilterType = 'all' | TransactionType;

export type Period = '7d' | '30d' | 'custom';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
  createdAt: string;
}

export type TransactionDraft = Omit<Transaction, 'id' | 'createdAt'>;

export interface Filters {
  type: FilterType;
  period: Period;
  from: string | null;
  to: string | null;
}