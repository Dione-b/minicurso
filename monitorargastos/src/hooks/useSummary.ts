import { useMemo } from 'react';
import { useFilteredTransactions } from './useFilteredTransactions';

export interface SummaryValues {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

const roundToCent = (value: number) => Math.round(value * 100) / 100;

export function useSummary(): SummaryValues {
  const transactions = useFilteredTransactions();

  return useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    for (const transaction of transactions) {
      if (transaction.type === 'income') totalIncome += transaction.amount;
      else totalExpense += transaction.amount;
    }
    totalIncome = roundToCent(totalIncome);
    totalExpense = roundToCent(totalExpense);
    return {
      balance: roundToCent(totalIncome - totalExpense),
      totalIncome,
      totalExpense,
    };
  }, [transactions]);
}
