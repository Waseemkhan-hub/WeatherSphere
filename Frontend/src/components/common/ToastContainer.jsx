import { useToast } from '../../hooks/useToast';
import Toast from './Toast';
import './Toast.css';

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="wx-toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} tone={t.tone} onDismiss={() => dismiss(t.id)} />
      ))}
    </div>
  );
}
