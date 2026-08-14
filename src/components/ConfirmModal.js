'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal() {
  const { confirmState, closeConfirm } = useApp();

  if (!confirmState.isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div className="modal-title" style={{ color: 'var(--danger)' }}>
            <AlertTriangle size={20} />
            <span>{confirmState.title || 'Tasdeeq Karein'}</span>
          </div>
          <button onClick={closeConfirm} className="btn btn-secondary btn-icon" style={{ width: 28, height: 28 }}>
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: 14, color: 'var(--text-main)', lineHeight: 1.6 }}>
            {confirmState.message || 'Kya aap waqai yeh amal karna chahte hain?'}
          </p>
        </div>

        <div className="modal-footer">
          <button onClick={closeConfirm} className="btn btn-secondary btn-sm">
            Nahi, Cancel Karein
          </button>
          <button onClick={confirmState.onConfirm} className="btn btn-danger btn-sm">
            Haan, Delete Karein
          </button>
        </div>
      </div>
    </div>
  );
}
