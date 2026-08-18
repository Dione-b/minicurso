import { useMemo } from 'react';
import { compareAsc, isAfter, isBefore, parseISO, startOfDay, subDays } from 'date-fns';
import type { Filters, Transaction } from '../types';
import { useFilterStore } from '../stores/filterStore';
import { useTransactionStore } from '../stores/transactionStore';

const DAYS_BY_PERIOD: Record<'7d' | '30d', number> = { '7d': 6, '30d': 29 };

export function filterTransactions(
  transactions: Transaction[],
  filters: Filters,
): Transaction[] {
  const today = startOfDay(new Date());
  return transactions.filter((transaction) => {
    if (filters.type !== 'all' && transaction.type !== filters.type) return false;
    if (filters.period === 'custom') {
      const transactionDate = parseISO(transaction.date);
      if (filters.from && isBefore(transactionDate, parseISO(filters.from))) return false;
      if (filters.to && isAfter(transactionDate, parseISO(filters.to))) return false;
      return true;
    }
    const cutoff = subDays(today, DAYS_BY_PERIOD[filters.period]);
    return compareAsc(parseISO(transaction.date), cutoff) >= 0;
  });
}

export function useFilteredTransactions(): Transaction[] {
  const transactions = useTransactionStore((state) => state.transactions);
  const filterType = useFilterStore((state) => state.type);
  const period = useFilterStore((state) => state.period);
  const from = useFilterStore((state) => state.from);
  const to = useFilterStore((state) => state.to);

  return useMemo(
    () => filterTransactions(transactions, { type: filterType, period, from, to }),
    [transactions, filterType, period, from, to],
  );
}
