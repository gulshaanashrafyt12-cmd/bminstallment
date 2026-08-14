'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate } from '@/lib/calculations';
import { Printer, MessageSquare, X, CheckCircle } from 'lucide-react';

export default function ReceiptModal() {
  const { activeReceipt, setActiveReceipt, settings, plans } = useApp();

  if (!activeReceipt) return null;

  const plan = plans.find((p) => p.id === activeReceipt.planId);
  const remainingBalance = plan
    ? (plan.schedule || [])
        .filter((s) => s.status !== 'paid')
        .reduce((sum, s) => sum + (s.amountDue - (s.amountPaid || 0)), 0)
    : 0;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppSend = () => {
    const rawPhone = (activeReceipt.customerPhone || '').replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.startsWith('0') ? '92' + rawPhone.slice(1) : rawPhone;
    
    const msg = `*--- PAYMENT RECEIPT / RASEED ---*
*Shop:* ${settings.shopName || 'Brother Mobiles Shop Layyah'}
*Receipt No:* ${activeReceipt.receiptNumber}
*Customer:* ${activeReceipt.customerName}
*Phone:* ${activeReceipt.customerPhone || 'N/A'}
*Mobile Model:* ${activeReceipt.mobileTitle}
*Qist Number:* #${activeReceipt.installmentNumber}
*Raqam Received:* ${formatPKR(activeReceipt.amount)}
*Date:* ${formatDate(activeReceipt.date)}
*Baqi Balance:* ${formatPKR(remainingBalance)}
*Wasool Kuninda:* ${activeReceipt.receivedBy || 'Shop Owner'}

_Shukriya aap ke aitmad ka!_
${settings.address || 'Main Mobile Market, Layyah'}
${settings.phone || ''}`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog" style={{ maxWidth: 520 }}>
        <div className="modal-header no-print">
          <div className="modal-title" style={{ color: 'var(--success)' }}>
            <CheckCircle size={20} />
            <span>Qist Ki Raseed (Payment Receipt)</span>
          </div>
          <button
            onClick={() => setActiveReceipt(null)}
            className="btn btn-secondary btn-icon"
            style={{ width: 28, height: 28 }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ background: '#fcfdfd' }}>
          <div className="receipt-box" id="printable-receipt">
            <div className="receipt-header">
              <h2 style={{ fontSize: 18, fontWeight: 800, color: 'var(--primary)' }}>
                {settings.shopName || 'Brother Mobiles Shop Layyah'}
              </h2>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                {settings.address || 'Main Mobile Market, Layyah'}
              </p>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Helpline: {settings.phone || '0300-1234567'}
              </p>
              <div
                style={{
                  display: 'inline-block',
                  background: 'var(--success-light)',
                  color: 'var(--success)',
                  padding: '3px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                  marginTop: 8,
                }}
              >
                PAYMENT VOUCHER / RASEED
              </div>
            </div>

            <div className="receipt-row">
              <span className="text-muted">Receipt Number:</span>
              <span className="font-bold">{activeReceipt.receiptNumber}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Tareekh (Date):</span>
              <span>{formatDate(activeReceipt.date)}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Grahak (Customer):</span>
              <span className="font-bold">{activeReceipt.customerName}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Phone Number:</span>
              <span>{activeReceipt.customerPhone || '—'}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Mobile Phone:</span>
              <span className="font-bold">{activeReceipt.mobileTitle}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Qist Number:</span>
              <span>Installment #{activeReceipt.installmentNumber}</span>
            </div>
            <div className="receipt-row">
              <span className="text-muted">Tareeqa-e-Adaigi:</span>
              <span>{activeReceipt.paymentMethod || 'Cash'}</span>
            </div>

            <div className="receipt-total receipt-row" style={{ color: 'var(--success)' }}>
              <span>Wasool Shuda Raqam:</span>
              <span style={{ fontSize: 18 }}>{formatPKR(activeReceipt.amount)}</span>
            </div>

            <div className="receipt-row" style={{ marginTop: 8 }}>
              <span className="text-muted">Baqi Kul Balance:</span>
              <span className="font-bold" style={{ color: 'var(--danger)' }}>
                {formatPKR(remainingBalance)}
              </span>
            </div>

            {activeReceipt.notes && (
              <div className="receipt-row" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                <span>Notes:</span>
                <span>{activeReceipt.notes}</span>
              </div>
            )}

            <div
              style={{
                marginTop: 24,
                paddingTop: 16,
                borderTop: '1px dashed var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 11,
                color: 'var(--text-muted)',
              }}
            >
              <div>
                <p>___________________</p>
                <p style={{ marginTop: 4 }}>Customer Dastakhat</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p>___________________</p>
                <p style={{ marginTop: 4 }}>Authorised Signature</p>
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer no-print">
          <button onClick={handleWhatsAppSend} className="btn btn-whatsapp btn-sm">
            <MessageSquare size={15} />
            <span>WhatsApp Par Bhejein</span>
          </button>
          <button onClick={handlePrint} className="btn btn-primary btn-sm">
            <Printer size={15} />
            <span>Print Receipt</span>
          </button>
          <button onClick={() => setActiveReceipt(null)} className="btn btn-secondary btn-sm">
            Band Karein
          </button>
        </div>
      </div>
    </div>
  );
}
