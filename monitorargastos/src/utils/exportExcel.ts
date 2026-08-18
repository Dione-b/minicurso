import { format } from 'date-fns';
import type { Transaction } from '../types';

const HEADERS = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor (R$)'];

export async function exportTransactionsToExcel(
  transactions: Transaction[],
): Promise<boolean> {
  if (transactions.length === 0) return false;

  const XLSX = await import('xlsx');

  const rows = transactions.map((transaction) => [
    format(new Date(`${transaction.date}T12:00:00`), 'dd/MM/yyyy'),
    transaction.description,
    transaction.category,
    transaction.type === 'income' ? 'Entrada' : 'Saída',
    transaction.type === 'income' ? transaction.amount : -transaction.amount,
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet([HEADERS, ...rows]);
  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 34 },
    { wch: 14 },
    { wch: 10 },
    { wch: 12 },
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transações');
  XLSX.writeFile(workbook, `monitor-gastos-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  return true;
}