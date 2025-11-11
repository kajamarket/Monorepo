import React from 'react';
import { Toast } from '../types';
import { CheckCircleIcon, InformationCircleIcon, ErrorIcon, CloseIcon } from './Icons';

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: number) => void;
}

const defaultToastIcons = {
  success: <CheckCircleIcon className="w-6 h-6 text-green-500" />,
  error: <ErrorIcon className="w-6 h-6 text-red-500" />,
  info: <InformationCircleIcon className="w-6 h-6 text-blue-500" />,
};

const toastColors = {
  success: 'border-green-500 dark:border-green-600',
  error: 'border-red-500 dark:border-red-600',
  info: 'border-blue-500 dark:border-blue-600',
};

const ToastMessage: React.FC<{ toast: Toast; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 5000); // Auto-dismiss after 5 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [toast, onDismiss]);

  return (
    <div className={`relative w-full max-w-sm p-4 bg-white dark:bg-slate-800 rounded-lg shadow-lg border-l-4 ${toastColors[toast.type]} flex items-start gap-3 animate-slide-and-fade-in`}>
      <div className="flex-shrink-0">{toast.icon || defaultToastIcons[toast.type]}</div>
      <p className="flex-1 text-sm text-slate-700 dark:text-slate-200">{toast.message}</p>
      <button onClick={() => onDismiss(toast.id)} className="p-1 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700">
        <CloseIcon className="w-4 h-4" />
      </button>
    </div>
  );
};


export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 w-full max-w-sm">
      {toasts.map((toast) => (
        <ToastMessage key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>
  );
};

export default ToastContainer;
