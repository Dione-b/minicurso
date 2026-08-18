import { useSummary } from '../../../hooks/useSummary';
import { formatCurrency } from '../../../utils/format';
import styles from './SummaryHeader.module.css';

export function SummaryHeader() {
  const { balance, totalIncome, totalExpense } = useSummary();

  return (
    <section className={styles.card} aria-label="Resumo financeiro">
      <div className={styles.balanceBlock}>
        <span className={styles.balanceLabel}>Saldo Atual</span>
        <span className={styles.balanceValue}>{formatCurrency(balance)}</span>
      </div>
      <div className={styles.block}>
        <span className={styles.blockLabel}>Total de Entradas</span>
        <span className={`${styles.blockValue} ${styles.incomeValue}`}>
          {formatCurrency(totalIncome)}
        </span>
      </div>
      <div className={styles.block}>
        <span className={styles.blockLabel}>Total de Saídas</span>
        <span className={`${styles.blockValue} ${styles.expenseValue}`}>
          {formatCurrency(totalExpense)}
        </span>
      </div>
    </section>
  );
}
