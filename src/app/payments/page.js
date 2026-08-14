'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate, formatDateInput, getCleanMobileName, formatPriceForVoice, formatDateForVoice } from '@/lib/calculations';
import {
  Banknote,
  CheckCircle,
  Clock,
  AlertTriangle,
  Printer,
  Send,
  Search,
  Filter,
  CreditCard,
  User,
  Smartphone,
  Calendar,
  X,
  Save,
  CheckSquare,
  Square,
  Zap,
  Radio,
  RefreshCw,
  Mic,
  Volume2,
  Sparkles,
} from 'lucide-react';

const BOT_API = 'http://localhost:3001';

export default function PaymentsPage() {
  const {
    plans,
    customers,
    recordPayment,
    setActiveReceipt,
    settings,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('dueToday'); // 'dueToday' | 'overdue' | 'all' | 'paid'
  const [searchQuery, setSearchQuery] = useState('');
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);

  // WhatsApp Multi-Select & Auto-Send State
  const [selectedRowKeys, setSelectedRowKeys] = useState(new Set());
  const [isSendingBatch, setIsSendingBatch] = useState(false);
  const [batchIncludeVoice, setBatchIncludeVoice] = useState(true);
  const [botConnected, setBotConnected] = useState(false);
  const [sendingKey, setSendingKey] = useState(null);

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    amountReceived: '',
    paymentMethod: 'Cash',
    receivedBy: 'Shop Owner',
    notes: '',
  });

  // Check WhatsApp Bot status
  useEffect(() => {
    const checkBot = async () => {
      try {
        const res = await fetch(`${BOT_API}/status`);
        if (res.ok) {
          const data = await res.json();
          setBotConnected(data.status === 'connected');
        }
      } catch (e) {}
    };
    checkBot();
    const interval = setInterval(checkBot, 5000);
    return () => clearInterval(interval);
  }, []);

  // Flatten all installments across plans
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEnd = new Date().setHours(23, 59, 59, 999);

  const allItems = [];
  plans.forEach((plan) => {
    const cust = customers.find((c) => c.id === plan.customerId);
    (plan.schedule || []).forEach((inst) => {
      allItems.push({
        uniqueKey: `${plan.id}-${inst.installmentNumber}`,
        plan,
        customer: cust,
        installment: inst,
      });
    });
  });

  // Filter based on active tab
  const filteredItems = allItems.filter((item) => {
    const { installment, customer, plan } = item;

    // Search filter
    const matchesSearch =
      (customer?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (customer?.phone || '').includes(searchQuery) ||
      (plan.mobileTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (plan.planNumber || '').toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'dueToday') {
      return installment.dueDate >= todayStart && installment.dueDate <= todayEnd && installment.status !== 'paid';
    }
    if (activeTab === 'overdue') {
      return (installment.status === 'overdue' || (installment.dueDate < todayStart && installment.status !== 'paid'));
    }
    if (activeTab === 'paid') {
      return installment.status === 'paid';
    }
    return true; // 'all'
  });

  // Toggle selection for batch reminders
  const toggleSelectRow = (key) => {
    setSelectedRowKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    const unpaidFiltered = filteredItems.filter((i) => i.installment.status !== 'paid');
    if (selectedRowKeys.size === unpaidFiltered.length && unpaidFiltered.length > 0) {
      setSelectedRowKeys(new Set());
    } else {
      const next = new Set(unpaidFiltered.map((i) => i.uniqueKey));
      setSelectedRowKeys(next);
    }
  };

  // Open Receive Payment Modal
  const openPayModal = (item) => {
    setSelectedInstallment(item);
    setPaymentForm({
      amountReceived: item.installment.amountDue - (item.installment.amountPaid || 0),
      paymentMethod: 'Cash',
      receivedBy: 'Brother Mobiles Admin',
      notes: '',
    });
    setIsPayModalOpen(true);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (!selectedInstallment) return;

    recordPayment({
      planId: selectedInstallment.plan.id,
      installmentNumber: selectedInstallment.installment.installmentNumber,
      amountReceived: paymentForm.amountReceived,
      paymentMethod: paymentForm.paymentMethod,
      receivedBy: paymentForm.receivedBy,
      notes: paymentForm.notes,
    });

    setIsPayModalOpen(false);
  };

  // Direct Background Send to SINGLE customer with optional ElevenLabs AI Voice Note (PTT)
  const handleDirectSendReminder = async (item, withVoice = false) => {
    const { customer, plan, installment, uniqueKey } = item;
    if (!customer?.phone) {
      showToast('Grahak ka phone number nahi mila!', 'danger');
      return;
    }

    setSendingKey(uniqueKey);
    const isLate = installment.status === 'overdue' || installment.dueDate < todayStart;
    const targetTpl = isLate
      ? templates.find((t) => t.id === 'tpl-2') || templates[0]
      : templates.find((t) => t.id === 'tpl-1') || templates[0];

    const cleanMobile = getCleanMobileName(plan.mobileTitle);
    const spokenPrice = formatPriceForVoice(installment.amountDue);
    const spokenDate = formatDateForVoice(installment.dueDate);
    const shopName = settings.shopName || 'Brother Mobiles Shop Layyah';

    const msg = (targetTpl?.content || `Assalam o Alaikum {customer_name} bhai! Aapki {shop_name} se mobile ({mobile_name}) ki qist {amount} tareekh {due_date} ko due hai.`)
      .replace(/{customer_name}/g, customer.name)
      .replace(/{amount}/g, formatPKR(installment.amountDue))
      .replace(/{due_date}/g, formatDate(installment.dueDate))
      .replace(/{shop_name}/g, shopName)
      .replace(/{shop_phone}/g, settings.phone || '+923097860772')
      .replace(/{mobile_name}/g, cleanMobile);

    const voiceSpokenText = (targetTpl?.voiceContent || `Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah se baat kar raha hoon. Umeed hai aap khairiyat se honge. Bhai aapke mobile {mobile_name} ki is maheenay ki qist {amount} tareekh {due_date} ko ban rahi hai. To bas yaad dahani karwani thi ke waqt par dukaan par aakar ya online transfer ke zariye qist jama karwa dein. Bohat shukriya!`)
      .replace(/{customer_name}/g, customer.name)
      .replace(/{amount}/g, spokenPrice)
      .replace(/{due_date}/g, spokenDate)
      .replace(/{shop_name}/g, shopName)
      .replace(/{shop_phone}/g, settings.phone || '+923097860772')
      .replace(/{mobile_name}/g, cleanMobile);

    try {
      if (botConnected) {
        if (withVoice) {
          showToast(`🎙️ Natural Urdu AI Voice Note generating for ${customer.name}...`, 'info');
        }

        const res = await fetch(`${BOT_API}/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: customer.phone,
            message: msg,
            sendVoice: withVoice,
            voiceText: voiceSpokenText,
            voiceId: settings.activeVoiceId || 'elevenlabs_7qBNUtXRGP0jPi0H4r8k',
          }),
        });
        const result = await res.json();
        if (result.success) {
          showToast(
            withVoice
              ? `🎙️ Text + Natural Urdu Voice Note delivered to ${customer.name}!`
              : `Direct WhatsApp reminder sent to ${customer.name}!`
          );
        } else {
          showToast(`Send Error: ${result.error}`, 'danger');
        }
      } else {
        const cleanPhone = (customer.phone || '').replace(/[^0-9]/g, '');
        const formatted = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone;
        window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(msg)}`, '_blank');
      }
    } catch (e) {
      showToast('Error: ' + e.message, 'danger');
    } finally {
      setSendingKey(null);
    }
  };

  // Direct Background Batch Send to ALL Selected Customers (with Natural Urdu AI Voice Notes)
  const handleBatchSendReminders = async () => {
    const selectedItems = allItems.filter((i) => selectedRowKeys.has(i.uniqueKey));
    if (selectedItems.length === 0) return;

    if (!botConnected) {
      showToast('Pehle WhatsApp Hub se apna WhatsApp connect karein!', 'warning');
      return;
    }

    setIsSendingBatch(true);
    showToast(
      batchIncludeVoice
        ? `🎙️ Tamam ${selectedItems.length} grahakon ko Text + Natural Urdu AI Voice Notes send ho rahe hain...`
        : `Tamam ${selectedItems.length} chune hue grahakon ko reminders send ho rahe hain...`,
      'info'
    );

    for (let idx = 0; idx < selectedItems.length; idx++) {
      const item = selectedItems[idx];
      const isLate = item.installment.status === 'overdue' || item.installment.dueDate < todayStart;
      const targetTpl = isLate
        ? templates.find((t) => t.id === 'tpl-2') || templates[0]
        : templates.find((t) => t.id === 'tpl-1') || templates[0];

      const cleanMob = getCleanMobileName(item.plan.mobileTitle);
      const spkPrice = formatPriceForVoice(item.installment.amountDue);
      const spkDate = formatDateForVoice(item.installment.dueDate);
      const sName = settings.shopName || 'Brother Mobiles Shop Layyah';

      const msg = (targetTpl?.content || `Assalam o Alaikum {customer_name} bhai! Aapki {shop_name} se mobile ({mobile_name}) ki qist {amount} tareekh {due_date} ko due hai.`)
        .replace(/{customer_name}/g, item.customer?.name || 'Customer')
        .replace(/{amount}/g, formatPKR(item.installment.amountDue))
        .replace(/{due_date}/g, formatDate(item.installment.dueDate))
        .replace(/{shop_name}/g, sName)
        .replace(/{shop_phone}/g, settings.phone || '+923097860772')
        .replace(/{mobile_name}/g, cleanMob);

      const voiceSpokenText = (targetTpl?.voiceContent || `Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah se baat kar raha hoon. Umeed hai aap khairiyat se honge. Bhai aapke mobile {mobile_name} ki is maheenay ki qist {amount} tareekh {due_date} ko ban rahi hai. To bas yaad dahani karwani thi ke waqt par dukaan par aakar ya online transfer ke zariye qist jama karwa dein. Bohat shukriya!`)
        .replace(/{customer_name}/g, item.customer?.name || 'Customer')
        .replace(/{amount}/g, spkPrice)
        .replace(/{due_date}/g, spkDate)
        .replace(/{shop_name}/g, sName)
        .replace(/{shop_phone}/g, settings.phone || '+923097860772')
        .replace(/{mobile_name}/g, cleanMob);

      try {
        await fetch(`${BOT_API}/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: item.customer?.phone,
            message: msg,
            sendVoice: batchIncludeVoice,
            voiceText: voiceSpokenText,
            voiceId: settings.activeVoiceId || 'elevenlabs_7qBNUtXRGP0jPi0H4r8k',
          }),
        });
      } catch (err) {
        console.error('Batch send item error:', err);
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    setIsSendingBatch(false);
    setSelectedRowKeys(new Set());
    showToast('Tamam chune hue grahakon ko direct WhatsApp messages aur AI Voice Notes deliver ho gaye! ✅');
  };

  // Counts for tabs
  const dueTodayCount = allItems.filter(
    (i) => i.installment.dueDate >= todayStart && i.installment.dueDate <= todayEnd && i.installment.status !== 'paid'
  ).length;

  const overdueCount = allItems.filter(
    (i) => i.installment.status === 'overdue' || (i.installment.dueDate < todayStart && i.installment.status !== 'paid')
  ).length;

  const unpaidInFiltered = filteredItems.filter((i) => i.installment.status !== 'paid');

  return (
    <>
      <Header
        title="Qist Wasooli (Payments & Collection)"
        subtitle="Mahana qistain wasool karein, raseed print karein, aur ElevenLabs AI Voice Notes send karein."
      />

      <main className="app-content">
        {/* Top Filter Tabs & Search Bar */}
        <div className="card mb-3">
          <div
            className="card-header"
            style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}
          >
            <div className="flex gap-1 flex-wrap">
              <button
                onClick={() => setActiveTab('dueToday')}
                className={`btn btn-sm ${activeTab === 'dueToday' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <Clock size={13} />
                <span>Aaj Due Qistain ({dueTodayCount})</span>
              </button>

              <button
                onClick={() => setActiveTab('overdue')}
                className={`btn btn-sm ${activeTab === 'overdue' ? 'btn-danger' : 'btn-secondary'}`}
              >
                <AlertTriangle size={13} />
                <span>Overdue (Late) ({overdueCount})</span>
              </button>

              <button
                onClick={() => setActiveTab('all')}
                className={`btn btn-sm ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <span>Tamam Qistain ({allItems.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('paid')}
                className={`btn btn-sm ${activeTab === 'paid' ? 'btn-success' : 'btn-secondary'}`}
              >
                <CheckCircle size={13} />
                <span>Wasool Shuda (Paid)</span>
              </button>
            </div>

            <div className="input-with-icon" style={{ maxWidth: 300, width: '100%' }}>
              <Search size={15} />
              <input
                type="text"
                placeholder="Grahak, Phone, ya Mobile..."
                className="form-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* BATCH ACTION BAR WITH ELEVENLABS AI VOICE NOTE TOGGLE */}
          {selectedRowKeys.size > 0 && (
            <div
              style={{
                background: 'var(--whatsapp-light)',
                borderBottom: '2px solid var(--whatsapp)',
                padding: '12px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div className="flex items-center gap-3">
                <span className="badge badge-green font-bold" style={{ fontSize: 13 }}>
                  {selectedRowKeys.size} Grahak Selected
                </span>

                {/* Voice Note Checkbox */}
                <label
                  className="flex items-center gap-2"
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: 'var(--surface)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={batchIncludeVoice}
                    onChange={(e) => setBatchIncludeVoice(e.target.checked)}
                  />
                  <Mic size={14} color="var(--primary)" />
                  <span>🎙️ Saath ElevenLabs AI Voice Note (Audio) Bhein</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedRowKeys(new Set())}
                  className="btn btn-secondary btn-sm"
                >
                  Clear Selection
                </button>

                <button
                  onClick={handleBatchSendReminders}
                  disabled={isSendingBatch}
                  className="btn btn-whatsapp btn-sm font-bold"
                >
                  {isSendingBatch ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Sending Messages & Voice Notes...</span>
                    </>
                  ) : (
                    <>
                      <Zap size={14} />
                      <span>
                        Direct WhatsApp Send ({selectedRowKeys.size}
                        {batchIncludeVoice ? ' + 🎙️ Voice' : ''})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          <div className="card-body">
            {filteredItems.length === 0 ? (
              <div className="empty-state">
                <CheckCircle size={40} color="var(--success)" />
                <h3>Koi Record Nahi Mila</h3>
                <p>Aapke chune hue filter ke mutabiq tamam accounts clear hain.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th style={{ width: 40, textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={toggleSelectAll}
                          className="btn btn-secondary btn-icon btn-sm"
                          title="Sab Select Karein"
                          style={{ width: 28, height: 28 }}
                        >
                          {selectedRowKeys.size > 0 && selectedRowKeys.size === unpaidInFiltered.length ? (
                            <CheckSquare size={16} color="var(--primary)" />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                      </th>
                      <th>Plan & Qist #</th>
                      <th>Grahak (Customer)</th>
                      <th>Mobile Phone</th>
                      <th>Tareekh (Due Date)</th>
                      <th>Qist Raqam</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredItems.map((item) => {
                      const { installment, customer, plan, uniqueKey } = item;
                      const isSelected = selectedRowKeys.has(uniqueKey);
                      const isPaid = installment.status === 'paid';
                      const isSending = sendingKey === uniqueKey;

                      return (
                        <tr
                          key={uniqueKey}
                          style={isSelected ? { background: 'var(--primary-light)' } : {}}
                        >
                          {/* Multi-Select Checkbox */}
                          <td style={{ textAlign: 'center' }}>
                            {!isPaid ? (
                              <button
                                type="button"
                                onClick={() => toggleSelectRow(uniqueKey)}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  color: isSelected ? 'var(--primary)' : 'var(--text-muted)',
                                }}
                              >
                                {isSelected ? (
                                  <CheckSquare size={18} color="var(--primary)" />
                                ) : (
                                  <Square size={18} />
                                )}
                              </button>
                            ) : (
                              <CheckCircle size={16} color="var(--success)" opacity={0.6} />
                            )}
                          </td>

                          <td>
                            <span className="badge badge-blue">{plan.planNumber}</span>
                            <div style={{ fontSize: 11, fontWeight: 700, marginTop: 2 }}>
                              Qist #{installment.installmentNumber}
                            </div>
                          </td>

                          <td>
                            <div className="font-bold">{customer?.name || 'Customer'}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                              {customer?.phone}
                            </div>
                          </td>

                          <td>
                            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{plan.mobileTitle}</div>
                            {installment.receiptNumber && (
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                Rec: {installment.receiptNumber}
                              </div>
                            )}
                          </td>

                          <td>
                            <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                              {formatDate(installment.dueDate)}
                            </div>
                            {isPaid && (
                              <div style={{ fontSize: 11, color: 'var(--success)' }}>
                                Paid on: {formatDate(installment.paidDate)}
                              </div>
                            )}
                          </td>

                          <td>
                            <strong style={{ fontSize: 13.5 }}>
                              {formatPKR(installment.amountDue)}
                            </strong>
                          </td>

                          <td>
                            {isPaid ? (
                              <span className="badge badge-green">PAID / ADA</span>
                            ) : installment.status === 'overdue' || installment.dueDate < todayStart ? (
                              <span className="badge badge-red">OVERDUE / LATE</span>
                            ) : (
                              <span className="badge badge-yellow">DUE / PENDING</span>
                            )}
                          </td>

                          <td>
                            <div className="flex items-center gap-1.5">
                              {!isPaid ? (
                                <>
                                  {/* Receive Payment */}
                                  <button
                                    onClick={() => openPayModal(item)}
                                    className="btn btn-success btn-sm"
                                  >
                                    <Banknote size={13} />
                                    <span>Wasool</span>
                                  </button>

                                  {/* Text Reminder Button */}
                                  <button
                                    onClick={() => handleDirectSendReminder(item, false)}
                                    disabled={isSending}
                                    className="btn btn-secondary btn-icon btn-sm"
                                    title="Sirf Text Reminder Bhein"
                                  >
                                    <Send size={13} />
                                  </button>

                                  {/* AI Voice Note + Text Button */}
                                  <button
                                    onClick={() => handleDirectSendReminder(item, true)}
                                    disabled={isSending}
                                    className="btn btn-whatsapp btn-sm"
                                    title="ElevenLabs AI Voice Note (Audio) + Text Bhein"
                                    style={{ fontSize: 11.5, padding: '5px 9px' }}
                                  >
                                    <Mic size={13} />
                                    <span>Voice + Text</span>
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() =>
                                    setActiveReceipt({
                                      receiptNumber: installment.receiptNumber || 'REC-PAID',
                                      customerName: customer?.name,
                                      customerPhone: customer?.phone,
                                      mobileTitle: plan.mobileTitle,
                                      installmentNumber: installment.installmentNumber,
                                      amount: installment.amountDue,
                                      date: installment.paidDate || Date.now(),
                                      paymentMethod: 'Cash',
                                      receivedBy: 'Shop Owner',
                                    })
                                  }
                                  className="btn btn-secondary btn-sm"
                                >
                                  <Printer size={13} />
                                  <span>Raseed</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Receive Payment Modal */}
      {isPayModalOpen && selectedInstallment && (
        <div className="modal-backdrop" onClick={() => setIsPayModalOpen(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 520 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title">
                <Banknote size={20} color="var(--success)" />
                <span>Qist Wasooli (Payment Receive)</span>
              </div>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="btn btn-secondary btn-icon btn-sm"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit}>
              <div className="modal-body">
                {/* Summary Card */}
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '14px 16px',
                    marginBottom: 16,
                  }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Grahak:</span>
                    <strong>{selectedInstallment.customer?.name}</strong>
                  </div>
                  <div className="flex justify-between items-center mb-1">
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mobile:</span>
                    <span>{selectedInstallment.plan.mobileTitle}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Qist #:</span>
                    <strong>Qist #{selectedInstallment.installment.installmentNumber}</strong>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Wasool Shuda Raqam (PKR) <span className="req">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    className="form-input font-bold"
                    style={{ fontSize: 16, color: 'var(--success)' }}
                    value={paymentForm.amountReceived}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, amountReceived: e.target.value })
                    }
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Payment Method:</label>
                    <select
                      className="form-select"
                      value={paymentForm.paymentMethod}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })
                      }
                    >
                      <option value="Cash">Cash (Naqad)</option>
                      <option value="EasyPaisa">EasyPaisa</option>
                      <option value="JazzCash">JazzCash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Wasool Karne Wala:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={paymentForm.receivedBy}
                      onChange={(e) =>
                        setPaymentForm({ ...paymentForm, receivedBy: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-group mb-0">
                  <label className="form-label">Remarks / Notes (Optional):</label>
                  <input
                    type="text"
                    placeholder="e.g. Paid in full on time"
                    className="form-input"
                    value={paymentForm.notes}
                    onChange={(e) =>
                      setPaymentForm({ ...paymentForm, notes: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  <span>Cancel</span>
                </button>
                <button type="submit" className="btn btn-success btn-sm">
                  <Save size={14} />
                  <span>Jama Karein & Raseed Print Karein</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
