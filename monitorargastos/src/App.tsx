import { lazy, Suspense, useState } from 'react';
import { Layout } from './components/layout/Layout/Layout';
import { SummaryHeader } from './components/summary/SummaryHeader/SummaryHeader';
import { TransactionFilters } from './components/transaction/TransactionFilters/TransactionFilters';
import { TransactionForm } from './components/transaction/TransactionForm/TransactionForm';
import { TransactionList } from './components/transaction/TransactionList/TransactionList';
import { ConfirmDeleteModal } from './components/transaction/ConfirmDeleteModal/ConfirmDeleteModal';
import { ExportButton } from './components/export/ExportButton/ExportButton';
import { ToastViewport } from './components/ui/Toast/Toast';
import { Button } from './components/ui/Button/Button';
import { useToastStore } from './stores/toastStore';
import type { Transaction } from './types';
import styles from './App.module.css';

const Calculator = lazy(() => import('./components/calculator/Calculator/Calculator'));

function App() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [amountToInsert, setAmountToInsert] = useState<number | null>(null);
  const addToast = useToastStore((state) => state.addToast);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (transaction: Transaction) => {
    setEditing(transaction);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    setAmountToInsert(null);
  };

  const handleCalculatorInsert = (amount: number) => {
    setCalculatorOpen(false);
    setAmountToInsert(amount);
    setEditing(null);
    setFormOpen(true);
    addToast('Valor pronto para cadastro', 'info');
  };

  return (
    <Layout>
      <div className={styles.page}>
        <SummaryHeader />
        <TransactionFilters />
        <div className={styles.actions}>
          <Button size="lg" fullWidth onClick={openCreate}>
            + Nova transação
          </Button>
          <div className={styles.actionRow}>
            <Button variant="secondary" onClick={() => setCalculatorOpen(true)}>
              Calculadora
            </Button>
            <ExportButton />
          </div>
        </div>
        <TransactionList onEdit={openEdit} onDelete={setDeleting} />
      </div>
      <TransactionForm
        key={`${formOpen ? 'open' : 'closed'}-${editing?.id ?? 'new'}-${amountToInsert ?? 'none'}`}
        open={formOpen}
        initial={editing}
        initialAmount={amountToInsert}
        onClose={closeForm}
      />
      <ConfirmDeleteModal
        open={deleting !== null}
        transaction={deleting}
        onClose={() => setDeleting(null)}
      />
      {calculatorOpen && (
        <Suspense fallback={null}>
          <Calculator
            open={calculatorOpen}
            onClose={() => setCalculatorOpen(false)}
            onInsert={handleCalculatorInsert}
          />
        </Suspense>
      )}
      <ToastViewport />
    </Layout>
  );
}

export default App;