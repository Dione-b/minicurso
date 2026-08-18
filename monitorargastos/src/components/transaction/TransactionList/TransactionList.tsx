import { useMemo } from 'react';
import { useFilteredTransactions } from '../../../hooks/useFilteredTransactions';
import { TransactionItem } from '../TransactionItem/TransactionItem';
import type { Transaction } from '../../../types';
import styles from './TransactionList.module.css';

interface TransactionListProps {
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionList({ onEdit, onDelete }: TransactionListProps) {
  const transactions = useFilteredTransactions();

  const sorted = useMemo(
    () =>
      [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      ),
    [transactions],
  );

  if (sorted.length === 0) {
    return (
      <div className={styles.empty} role="status">
        <p className={styles.emptyTitle}>Nenhuma transação encontrada</p>
        <p className={styles.emptyHint}>
          Adicione uma nova transação ou ajuste os filtros para começar.
        </p>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {sorted.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
