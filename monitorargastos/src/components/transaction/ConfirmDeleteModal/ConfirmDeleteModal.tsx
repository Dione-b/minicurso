import { Modal } from '../../ui/Modal/Modal';
import { Button } from '../../ui/Button/Button';
import { useTransactionStore } from '../../../stores/transactionStore';
import { useToastStore } from '../../../stores/toastStore';
import type { Transaction } from '../../../types';
import styles from './ConfirmDeleteModal.module.css';

interface ConfirmDeleteModalProps {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
}

export function ConfirmDeleteModal({ open, transaction, onClose }: ConfirmDeleteModalProps) {
  const removeTransaction = useTransactionStore((state) => state.removeTransaction);
  const addToast = useToastStore((state) => state.addToast);

  if (!transaction) return null;

  const handleConfirm = () => {
    removeTransaction(transaction.id);
    addToast('Transação excluída', 'success');
    onClose();
  };

  return (
    <Modal
      open={open}
      title="Excluir transação"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleConfirm}>
            Excluir
          </Button>
        </>
      }
    >
      <p className={styles.text}>Excluir esta transação?</p>
      <p className={styles.name}>{transaction.description}</p>
    </Modal>
  );
}
