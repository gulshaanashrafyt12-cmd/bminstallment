'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';

export default function ToastContainer() {
  const { toasts } = useApp();

  if (!toasts.length) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        if (toast.type === 'danger') Icon = AlertCircle;
        if (toast.type === 'warning') Icon = AlertTriangle;
        if (toast.type === 'info') Icon = Info;

        return (
          <div key={toast.id} className={`toast-item ${toast.type}`}>
            <Icon size={18} strokeWidth={2.2} />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
