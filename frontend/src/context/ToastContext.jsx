import { createContext, useCallback, useState } from 'react';

export const ToastContext = createContext(null);

let toastSeq = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (message, { type = 'info', title = '', duration = 4000 } = {}) => {
      const id = ++toastSeq;
      setToasts((prev) => [...prev, { id, message, type, title }]);
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = 'Success') => addToast(message, { type: 'success', title }),
    error: (message, title = 'Error') => addToast(message, { type: 'error', title, duration: 5000 }),
    warning: (message, title = 'Reminder') => addToast(message, { type: 'warning', title }),
    info: (message, title = '') => addToast(message, { type: 'info', title }),
  };

  return (
    <ToastContext.Provider value={{ toasts, toast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
}
