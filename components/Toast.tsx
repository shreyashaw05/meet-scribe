import React, { useEffect } from 'react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  message: ToastMessage | null;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  onClose,
  duration = 3000,
}) => {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  const bgColors = {
    success: 'bg-emerald-950/90 text-emerald-400 border border-emerald-500/20 shadow-emerald-950/20',
    error: 'bg-red-950/90 text-red-400 border border-red-500/20 shadow-red-950/20',
    info: 'bg-indigo-950/90 text-indigo-400 border border-indigo-500/20 shadow-indigo-950/20',
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
      <div className={`flex items-center px-4 py-3 rounded-xl shadow-lg backdrop-blur-md text-sm font-medium border ${bgColors[message.type]}`}>
        <span>{message.text}</span>
        <button
          onClick={onClose}
          className="ml-3 hover:opacity-75 transition-opacity text-current cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
