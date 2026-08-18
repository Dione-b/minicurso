import { useState, type FormEvent } from 'react';
import { format } from 'date-fns';
import { Modal } from '../../ui/Modal/Modal';
import { Button } from '../../ui/Button/Button';
import { Input } from '../../ui/Input/Input';
import { useTransactionStore } from '../../../stores/transactionStore';
import { useToastStore } from '../../../stores/toastStore';
import type { Transaction, TransactionDraft, TransactionType } from '../../../types';
import styles from './TransactionForm.module.css';

const CATEGORIES = [
  'Alimentação',
  'Transporte',
  'Moradia',
  'Lazer',
  'Saúde',
  'Educação',
  'Compras',
  'Salário',
  'Outros',
];

const FORM_ID = 'transaction-form';

interface TransactionFormProps {
  open: boolean;
  initial: Transaction | null;
  initialAmount?: number | null;
  onClose: () => void;
}

interface FieldErrors {
  description?: string;
  amount?: string;
  date?: string;
}

export function TransactionForm({ open, initial, initialAmount, onClose }: TransactionFormProps) {
  const addTransaction = useTransactionStore((state) => state.addTransaction);
  const updateTransaction = useTransactionStore((state) => state.updateTransaction);
  const addToast = useToastStore((state) => state.addToast);

  const [description, setDescription] = useState(
    () => initial?.description ?? (initialAmount != null ? 'Cálculo rápido' : ''),
  );
  const [amount, setAmount] = useState(() =>
    initial
      ? String(initial.amount)
      : initialAmount != null
        ? String(initialAmount).replace('.', ',')
        : '',
  );
  const [category, setCategory] = useState(() => initial?.category ?? CATEGORIES[0]);
  const [type, setType] = useState<TransactionType>(() => initial?.type ?? 'expense');
  const [date, setDate] = useState(() => initial?.date ?? format(new Date(), 'yyyy-MM-dd'));
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const trimmedDescription = description.trim();
    const normalizedAmount = amount.trim().replace(',', '.');
    const numericAmount = Number(normalizedAmount);
    if (!trimmedDescription) nextErrors.description = 'Informe uma descrição.';
    if (!normalizedAmount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Informe um valor maior que zero.';
    }
    if (!date) nextErrors.date = 'Informe a data.';
    if (nextErrors.description || nextErrors.amount || nextErrors.date) {
      setErrors(nextErrors);
      return;
    }
    const draft: TransactionDraft = {
      description: trimmedDescription,
      amount: numericAmount,
      category,
      type,
      date,
    };
    if (initial) {
      updateTransaction(initial.id, draft);
      addToast('Transação atualizada com sucesso', 'success');
    } else {
      addTransaction(draft);
      addToast('Transação adicionada com sucesso', 'success');
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      title={initial ? 'Editar transação' : 'Nova transação'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID}>
            Salvar
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          label="Descrição"
          placeholder="Ex.: Mercado da esquina"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          error={errors.description}
        />
        <Input
          label="Valor (R$)"
          placeholder="0,00"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={errors.amount}
        />
        <div className={styles.field}>
          <label className={styles.label} htmlFor="transaction-category">
            Categoria
          </label>
          <select
            id="transaction-category"
            className={styles.select}
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <span className={styles.label} id="transaction-type-label">
            Tipo
          </span>
          <div className={styles.typeToggle} role="group" aria-labelledby="transaction-type-label">
            <button
              type="button"
              className={`${styles.typeButton} ${type === 'income' ? styles.typeIncomeActive : ''}`}
              aria-pressed={type === 'income'}
              onClick={() => setType('income')}
            >
              Entrada
            </button>
            <button
              type="button"
              className={`${styles.typeButton} ${type === 'expense' ? styles.typeExpenseActive : ''}`}
              aria-pressed={type === 'expense'}
              onClick={() => setType('expense')}
            >
              Saída
            </button>
          </div>
        </div>
        <Input
          label="Data"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          error={errors.date}
        />
      </form>
    </Modal>
  );
}
