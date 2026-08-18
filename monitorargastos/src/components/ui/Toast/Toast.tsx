import { createPortal } from 'react-dom';
import { useToastStore } from '../../../stores/toastStore';
import styles from './Toast.module.css';

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts);

  return createPortal(
    <div className={styles.viewport} aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${styles.toast} ${styles[toast.type]}`}
          role="status"
        >
          {toast.message}
        </div>
      ))}
    </div>,
    document.body,
  );
}