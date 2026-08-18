import { useTransactionStore } from '../../../stores/transactionStore';
import { useToastStore } from '../../../stores/toastStore';
import { exportTransactionsToExcel } from '../../../utils/exportExcel';
import { Button } from '../../ui/Button/Button';

export function ExportButton() {
  const transactions = useTransactionStore((state) => state.transactions);
  const addToast = useToastStore((state) => state.addToast);

  const handleExport = async () => {
    const exported = await exportTransactionsToExcel(transactions);
    if (exported) addToast('Dados exportados com sucesso', 'success');
    else addToast('Nenhuma transação para exportar', 'error');
  };

  return (
    <Button variant="secondary" onClick={handleExport}>
      Exportar
    </Button>
  );
}