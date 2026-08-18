import { Button } from '../../ui/Button/Button';
import { formatCurrency, formatDate } from '../../../utils/format';
import type { Transaction } from '../../../types';
import styles from './TransactionItem.module.css';

interface TransactionItemProps {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.type === 'income';
  const sign = isIncome ? '+' : '-';

  return (
    <li className={styles.item}>
      <div className={styles.info}>
        <span className={styles.description}>{transaction.description}</span>
        <span className={styles.meta}>
          <span className={styles.category}>{transaction.category}</span>
          <span className={styles.date}>{formatDate(transaction.date)}</span>
        </span>
      </div>
      <div className={styles.right}>
        <span className={`${styles.amount} ${isIncome ? styles.income : styles.expense}`}>
          {sign} {formatCurrency(transaction.amount)}
        </span>
        <div className={styles.actions}>
          <Button
            size="sm"
            variant="ghost"
            className={styles.action}
            onClick={() => onEdit(transaction)}
          >
            Editar
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={styles.actionDanger}
            onClick={() => onDelete(transaction)}
          >
            Excluir
          </Button>
        </div>
      </div>
    </li>
  );
}
