
import { useEffect } from 'react';
import { Check, X, AlertCircle, AlertTriangle } from 'lucide-react';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'warning';
  onClose: () => void;
}

function Toast({
  message,
  type = 'success',
  onClose
}: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3000);
    return () => window.clearTimeout(timer);
  }, [onClose]);

  const icon = {
    success: <Check size={20} strokeWidth={2.5} />,
    error: <AlertCircle size={20} />,
    warning: <AlertTriangle size={20} />
  };

  const title = {
    success: 'Thành công!',
    error: 'Đã xảy ra lỗi!',
    warning: 'Lưu ý!'
  };

  return (
    <div
      className={`bloom-toast bloom-toast-${type}`}
      role="status"
    >
      <div className="bloom-toast-icon">
        {icon[type]}
      </div>

      <div className="bloom-toast-content">
        <strong>{title[type]}</strong>
        <p>{message}</p>
      </div>

      <button
        type="button"
        className="bloom-toast-close"
        onClick={onClose}
        aria-label="Đóng thông báo"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default Toast;
