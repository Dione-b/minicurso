import { useEffect, useState } from 'react';
import { Modal } from '../../ui/Modal/Modal';
import { Button } from '../../ui/Button/Button';
import styles from './Calculator.module.css';

interface CalculatorProps {
  open: boolean;
  onClose: () => void;
  onInsert: (amount: number) => void;
}

interface KeyProps {
  id: string;
  label: string;
  className: string;
  onClick: () => void;
}

type Operation = 'add' | 'subtract' | 'multiply' | 'divide';

const OP_SYMBOL: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function formatNumber(value: number): string {
  return String(value).replace('.', ',');
}

function applyOperation(op: Operation, a: number, b: number): number {
  switch (op) {
    case 'add':
      return a + b;
    case 'subtract':
      return a - b;
    case 'multiply':
      return a * b;
    case 'divide':
      return b === 0 ? NaN : a / b;
  }
}

export default function Calculator({ open, onClose, onInsert }: CalculatorProps) {
  const [current, setCurrent] = useState('');
  const [accumulator, setAccumulator] = useState(0);
  const [pendingOp, setPendingOp] = useState<Operation | null>(null);
  const [result, setResult] = useState<number | null>(null);

  const resetAll = () => {
    setCurrent('');
    setAccumulator(0);
    setPendingOp(null);
    setResult(null);
  };

  const pressDigit = (digit: string) => {
    if (result !== null) {
      resetAll();
      if (digit !== '0') setCurrent(digit);
      return;
    }
    if (current === '0') {
      if (digit !== '0') setCurrent(digit);
      return;
    }
    const decimals = current.split('.')[1];
    if (decimals !== undefined && decimals.length >= 2) return;
    setCurrent((prev) => prev + digit);
  };

  const pressComma = () => {
    if (result !== null) {
      resetAll();
      setCurrent('0.');
      return;
    }
    setCurrent((prev) =>
      prev === '' ? '0.' : prev.includes('.') ? prev : prev + '.',
    );
  };

  const pressOperation = (op: Operation) => {
    const value = current === '' ? null : Number(current);
    if (result !== null) {
      setResult(null);
    } else if (value !== null && Number.isFinite(value)) {
      const next = pendingOp !== null ? applyOperation(pendingOp, accumulator, value) : value;
      setAccumulator(round2(next));
    }
    setPendingOp(op);
    setCurrent('');
  };

  const pressEquals = () => {
    const value = current === '' ? null : Number(current);
    if (pendingOp === null) {
      if (value !== null && Number.isFinite(value)) {
        setResult(round2(value));
        setAccumulator(round2(value));
        setCurrent('');
      }
      return;
    }
    const operand = value !== null && Number.isFinite(value) ? value : accumulator;
    const total = applyOperation(pendingOp, accumulator, operand);
    setResult(round2(total));
    setAccumulator(round2(total));
    setPendingOp(null);
    setCurrent('');
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        pressDigit(event.key);
      } else if (event.key === ',' || event.key === '.') {
        event.preventDefault();
        pressComma();
      } else if (event.key === '+') {
        event.preventDefault();
        pressOperation('add');
      } else if (event.key === '-') {
        event.preventDefault();
        pressOperation('subtract');
      } else if (event.key === '*' || event.key === 'x' || event.key === 'X') {
        event.preventDefault();
        pressOperation('multiply');
      } else if (event.key === '/') {
        event.preventDefault();
        pressOperation('divide');
      } else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        pressEquals();
      } else if (event.key === 'c' || event.key === 'C') {
        resetAll();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const insertableAmount = current !== '' ? Number(current) : (result ?? accumulator);
  const canInsert = Number.isFinite(insertableAmount) && insertableAmount > 0;

  const handleInsert = () => {
    if (!canInsert) return;
    onInsert(round2(insertableAmount));
  };

  const displayedNumber = current !== '' ? Number(current) : (result ?? accumulator);
  const displayValue = Number.isFinite(displayedNumber) ? formatNumber(displayedNumber) : 'Erro';

  const statusLabel = result !== null
    ? 'Resultado'
    : pendingOp !== null
      ? `${formatNumber(accumulator)} ${OP_SYMBOL[pendingOp]}`
      : 'Pronto';

  const keys: KeyProps[] = [
    { id: 'd7', label: '7', className: styles.key, onClick: () => pressDigit('7') },
    { id: 'd8', label: '8', className: styles.key, onClick: () => pressDigit('8') },
    { id: 'd9', label: '9', className: styles.key, onClick: () => pressDigit('9') },
    {
      id: 'divide',
      label: '÷',
      className: `${styles.key} ${styles.operator}`,
      onClick: () => pressOperation('divide'),
    },
    { id: 'd4', label: '4', className: styles.key, onClick: () => pressDigit('4') },
    { id: 'd5', label: '5', className: styles.key, onClick: () => pressDigit('5') },
    { id: 'd6', label: '6', className: styles.key, onClick: () => pressDigit('6') },
    {
      id: 'multiply',
      label: '×',
      className: `${styles.key} ${styles.operator}`,
      onClick: () => pressOperation('multiply'),
    },
    { id: 'd1', label: '1', className: styles.key, onClick: () => pressDigit('1') },
    { id: 'd2', label: '2', className: styles.key, onClick: () => pressDigit('2') },
    { id: 'd3', label: '3', className: styles.key, onClick: () => pressDigit('3') },
    {
      id: 'subtract',
      label: '−',
      className: `${styles.key} ${styles.operator}`,
      onClick: () => pressOperation('subtract'),
    },
    { id: 'd0', label: '0', className: styles.key, onClick: () => pressDigit('0') },
    { id: 'comma', label: ',', className: styles.key, onClick: pressComma },
    {
      id: 'add',
      label: '+',
      className: `${styles.key} ${styles.operator}`,
      onClick: () => pressOperation('add'),
    },
    {
      id: 'equals',
      label: '=',
      className: `${styles.key} ${styles.equals}`,
      onClick: pressEquals,
    },
  ];

  return (
    <Modal
      open={open}
      title="Calculadora de Gastos"
      onClose={onClose}
      footer={
        <Button
          variant="primary"
          fullWidth
          className={styles.footerAction}
          onClick={handleInsert}
          disabled={!canInsert}
        >
          Inserir como Transação
        </Button>
      }
    >
      <div className={styles.display}>
        <span className={styles.status}>{statusLabel}</span>
        <span className={styles.value} aria-live="polite">
          {displayValue}
        </span>
      </div>
      <button
        type="button"
        className={`${styles.key} ${styles.clear} ${styles.clearBar}`}
        onClick={resetAll}
      >
        C
      </button>
      <div className={styles.keypad}>
        {keys.map((key) => (
          <button
            key={key.id}
            type="button"
            className={key.className}
            onClick={key.onClick}
          >
            {key.label}
          </button>
        ))}
      </div>
    </Modal>
  );
}