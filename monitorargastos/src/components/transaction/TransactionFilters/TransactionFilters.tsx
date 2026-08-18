import { useState } from 'react';
import { format, subDays } from 'date-fns';
import { Input } from '../../ui/Input/Input';
import { useFilterStore } from '../../../stores/filterStore';
import type { FilterType, Period } from '../../../types';
import styles from './TransactionFilters.module.css';

const TYPE_OPTIONS: ReadonlyArray<{ value: FilterType; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'income', label: 'Entradas' },
  { value: 'expense', label: 'Saídas' },
];

const PERIOD_OPTIONS: ReadonlyArray<{ value: Period; label: string }> = [
  { value: '7d', label: '7 dias' },
  { value: '30d', label: '30 dias' },
  { value: 'custom', label: 'Personalizado' },
];

const todayIso = () => format(new Date(), 'yyyy-MM-dd');

const last30DaysIso = () => format(subDays(new Date(), 29), 'yyyy-MM-dd');

export function TransactionFilters() {
  const filterType = useFilterStore((state) => state.type);
  const period = useFilterStore((state) => state.period);
  const from = useFilterStore((state) => state.from);
  const to = useFilterStore((state) => state.to);
  const setType = useFilterStore((state) => state.setType);
  const setPeriod = useFilterStore((state) => state.setPeriod);
  const setCustomRange = useFilterStore((state) => state.setCustomRange);

  const [rangeError, setRangeError] = useState('');

  const handlePeriodSelect = (selected: Period) => {
    if (selected === 'custom') {
      setPeriod('custom');
      setCustomRange(from || last30DaysIso(), to || todayIso());
      setRangeError('');
    } else {
      setPeriod(selected);
      setRangeError('');
    }
  };

  const handleFromChange = (value: string) => {
    const end = to || value || todayIso();
    if (value && value > end) {
      setRangeError('A data inicial não pode ser posterior à data final.');
      return;
    }
    setRangeError('');
    setCustomRange(value, end);
  };

  const handleToChange = (value: string) => {
    const start = from || value || last30DaysIso();
    if (value && value < start) {
      setRangeError('A data final não pode ser anterior à data inicial.');
      return;
    }
    setRangeError('');
    setCustomRange(start, value);
  };

  const customActive = period === 'custom';

  return (
    <section className={styles.filters} aria-label="Filtros">
      <div className={styles.group}>
        <span className={styles.groupLabel}>Tipo</span>
        <div className={styles.segmented} role="group" aria-label="Filtrar por tipo">
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.segment} ${filterType === option.value ? styles.segmentActive : ''}`}
              aria-pressed={filterType === option.value}
              onClick={() => setType(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.group}>
        <span className={styles.groupLabel}>Período</span>
        <div className={styles.segmented} role="group" aria-label="Filtrar por período">
          {PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.segment} ${period === option.value ? styles.segmentActive : ''}`}
              aria-pressed={period === option.value}
              onClick={() => handlePeriodSelect(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {customActive && (
        <div className={styles.range}>
          <Input
            label="De"
            type="date"
            value={from ?? ''}
            onChange={(event) => handleFromChange(event.target.value)}
          />
          <Input
            label="Até"
            type="date"
            value={to ?? ''}
            onChange={(event) => handleToChange(event.target.value)}
          />
        </div>
      )}
      {rangeError && (
        <p className={styles.rangeError} role="alert">
          {rangeError}
        </p>
      )}
    </section>
  );
}
