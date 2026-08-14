'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate, formatDateInput, parseDateInput } from '@/lib/calculations';
import {
  BarChart3,
  Calendar,
  DollarSign,
  Printer,
  TrendingUp,
  Users,
  AlertTriangle,
  FileText,
  Handshake,
  Download,
} from 'lucide-react';

export default function ReportsPage() {
  const { plans, payments, customers, stock, partners, settings } = useApp();

  const [activeReport, setActiveReport] = useState('daily'); // 'daily' | 'monthly' | 'defaulters' | 'profit' | 'customer' | 'partners'
  const [selectedDate, setSelectedDate] = useState(formatDateInput(Date.now()));
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');

  // 1. Daily Collection Report
  const targetDayStart = new Date(selectedDate).setHours(0, 0, 0, 0);
  const targetDayEnd = new Date(selectedDate).setHours(23, 59, 59, 999);
  const dailyPayments = payments.filter((p) => p.date >= targetDayStart && p.date <= targetDayEnd);
  const dailyTotal = dailyPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  // 2. Defaulters Report
  const now = Date.now();
  const defaulters = [];
  plans.forEach((plan) => {
    (plan.schedule || []).forEach((item) => {
      if (item.status === 'overdue' || (item.dueDate < now && item.status !== 'paid')) {
        defaulters.push({
          customerName: plan.customerName,
          customerPhone: plan.customerPhone,
          planNumber: plan.planNumber,
          mobileTitle: plan.mobileTitle,
          installmentNumber: item.installmentNumber,
          dueDate: item.dueDate,
          amountDue: item.amountDue - (item.amountPaid || 0),
          daysLate: Math.max(1, Math.floor((now - item.dueDate) / 86400000)),
        });
      }
    });
  });

  // 3. Profit & Loss Metrics
  let totalSalesVolume = 0;
  let totalMarkupEarned = 0;
  let totalFinanced = 0;
  plans.forEach((p) => {
    totalSalesVolume += p.mobilePrice || 0;
    totalMarkupEarned += p.totalMarkup || 0;
    totalFinanced += p.financedPrincipal || 0;
  });

  // 4. Customer Statement
  const selectedCust = customers.find((c) => c.id === selectedCustomerId);
  const custPlans = plans.filter((p) => p.customerId === selectedCustomerId);
  const custPayments = payments.filter((p) => p.customerId === selectedCustomerId);

  return (
    <>
      <Header
        title="Reports & Hisab Kitab (Financial Analytics)"
        subtitle="Daily collection, defaulters list, customer ledgers aur profit/loss statements."
      />

      <main className="app-content">
        {/* Navigation Tabs for Reports */}
        <div className="card mb-3 no-print">
          <div
            className="card-body"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div className="flex gap-2" style={{ overflowX: 'auto', whiteSpace: 'nowrap' }}>
              <button
                onClick={() => setActiveReport('daily')}
                className={`btn btn-sm ${activeReport === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <Calendar size={14} />
                <span>Daily Collection</span>
              </button>
              <button
                onClick={() => setActiveReport('defaulters')}
                className={`btn btn-sm ${activeReport === 'defaulters' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <AlertTriangle size={14} />
                <span>Defaulters List ({defaulters.length})</span>
              </button>
              <button
                onClick={() => setActiveReport('profit')}
                className={`btn btn-sm ${activeReport === 'profit' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <TrendingUp size={14} />
                <span>Profit & Loss</span>
              </button>
              <button
                onClick={() => setActiveReport('customer')}
                className={`btn btn-sm ${activeReport === 'customer' ? 'btn-primary' : 'btn-secondary'}`}
              >
                <FileText size={14} />
                <span>Customer Ledger</span>
              </button>
            </div>

            <button onClick={() => window.print()} className="btn btn-secondary btn-sm">
              <Printer size={14} />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* 1. DAILY COLLECTION REPORT */}
        {/* ------------------------------------------------------------- */}
        {activeReport === 'daily' && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Calendar size={18} color="var(--primary)" />
                <span>Daily Cash Collection Report</span>
              </div>
              <div className="flex items-center gap-2 no-print">
                <span className="text-muted" style={{ fontSize: 12 }}>
                  Tareekh Chunein:
                </span>
                <input
                  type="date"
                  className="form-input"
                  style={{ width: 160, padding: '5px 10px' }}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>

            <div className="card-body" style={{ background: '#fcfdfd' }}>
              <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 16 }}>
                <div className="stat-box">
                  <div className="stat-icon-wrapper stat-icon-green">
                    <DollarSign size={24} />
                  </div>
                  <div className="stat-meta">
                    <div className="stat-label">Kul Wasool Shuda (Total)</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>
                      {formatPKR(dailyTotal)}
                    </div>
                    <div className="stat-sub">{dailyPayments.length} Payments Received</div>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-icon-wrapper stat-icon-blue">
                    <Calendar size={24} />
                  </div>
                  <div className="stat-meta">
                    <div className="stat-label">Tareekh (Selected Date)</div>
                    <div className="stat-value" style={{ fontSize: 18 }}>
                      {formatDate(targetDayStart)}
                    </div>
                    <div className="stat-sub">{settings.shopName}</div>
                  </div>
                </div>
              </div>

              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Raseed #</th>
                      <th>Grahak (Customer)</th>
                      <th>Mobile Phone</th>
                      <th>Qist #</th>
                      <th>Tareeqa</th>
                      <th>Raqam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dailyPayments.length === 0 ? (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">
                            <p>Is tareekh ko koi payment record nahi hui.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      dailyPayments.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <span className="badge badge-blue">{p.receiptNumber}</span>
                          </td>
                          <td>
                            <strong>{p.customerName}</strong>
                          </td>
                          <td>{p.mobileTitle}</td>
                          <td>Installment #{p.installmentNumber}</td>
                          <td>{p.paymentMethod || 'Cash'}</td>
                          <td>
                            <strong style={{ color: 'var(--success)' }}>
                              {formatPKR(p.amount)}
                            </strong>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 2. DEFAULTERS LIST REPORT */}
        {/* ------------------------------------------------------------- */}
        {activeReport === 'defaulters' && (
          <div className="card">
            <div className="card-header">
              <div className="card-title" style={{ color: 'var(--danger)' }}>
                <AlertTriangle size={18} />
                <span>Defaulters / Overdue Accounts List ({defaulters.length})</span>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Grahak (Customer)</th>
                    <th>Mobile Phone</th>
                    <th>Plan #</th>
                    <th>Qist #</th>
                    <th>Due Date</th>
                    <th>Baqi Raqam</th>
                    <th>Late Din</th>
                  </tr>
                </thead>
                <tbody>
                  {defaulters.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">
                          <p style={{ color: 'var(--success)' }}>
                            Alhamdulillah koi defaulter nahi hai!
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    defaulters.map((d, idx) => (
                      <tr key={idx}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{d.customerName}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {d.customerPhone}
                          </div>
                        </td>
                        <td>{d.mobileTitle}</td>
                        <td>
                          <span className="badge badge-gray">{d.planNumber}</span>
                        </td>
                        <td>Qist #{d.installmentNumber}</td>
                        <td>{formatDate(d.dueDate)}</td>
                        <td>
                          <strong style={{ color: 'var(--danger)' }}>
                            {formatPKR(d.amountDue)}
                          </strong>
                        </td>
                        <td>
                          <span className="badge badge-red">{d.daysLate} Din Overdue</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 3. PROFIT & LOSS REPORT */}
        {/* ------------------------------------------------------------- */}
        {activeReport === 'profit' && (
          <div className="card">
            <div className="card-header">
              <div className="card-title" style={{ color: 'var(--success)' }}>
                <TrendingUp size={18} />
                <span>Munafa & Kharcha (Profit & Loss Statement)</span>
              </div>
            </div>

            <div className="card-body">
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-icon-wrapper stat-icon-blue">
                    <TrendingUp size={22} />
                  </div>
                  <div className="stat-meta">
                    <div className="stat-label">Kul Financed Value</div>
                    <div className="stat-value">{formatPKR(totalFinanced)}</div>
                    <div className="stat-sub">Asal Raqam (Principal)</div>
                  </div>
                </div>

                <div className="stat-box">
                  <div className="stat-icon-wrapper stat-icon-green">
                    <DollarSign size={22} />
                  </div>
                  <div className="stat-meta">
                    <div className="stat-label">Kul Munafa (Total Markup)</div>
                    <div className="stat-value" style={{ color: 'var(--success)' }}>
                      {formatPKR(totalMarkupEarned)}
                    </div>
                    <div className="stat-sub">Expected Profit on Plans</div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  borderRadius: 'var(--radius-md)',
                  padding: 20,
                  marginTop: 10,
                }}
              >
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>
                  Business Summary Breakdown
                </h4>
                <div className="receipt-row">
                  <span className="text-muted">Total Mobile Installment Agreements:</span>
                  <span className="font-bold">{plans.length} Plans</span>
                </div>
                <div className="receipt-row">
                  <span className="text-muted">Active On-Going Plans:</span>
                  <span>{plans.filter((p) => p.status === 'active').length} Plans</span>
                </div>
                <div className="receipt-row">
                  <span className="text-muted">Completed Plans:</span>
                  <span className="text-success">
                    {plans.filter((p) => p.status === 'completed').length} Plans
                  </span>
                </div>
                <hr style={{ margin: '12px 0', borderColor: 'var(--border)' }} />
                <div className="receipt-row" style={{ fontSize: 16, fontWeight: 800 }}>
                  <span>Estimated Gross Profit From Markups:</span>
                  <span style={{ color: 'var(--success)' }}>{formatPKR(totalMarkupEarned)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* 4. CUSTOMER LEDGER STATEMENT */}
        {/* ------------------------------------------------------------- */}
        {activeReport === 'customer' && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <FileText size={18} color="var(--primary)" />
                <span>Customer Khata (Ledger Statement)</span>
              </div>
              <div className="flex items-center gap-2 no-print">
                <span className="text-muted" style={{ fontSize: 12 }}>
                  Customer:
                </span>
                <select
                  className="form-select"
                  style={{ width: 220, padding: '5px 10px' }}
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.phone}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="card-body">
              {selectedCust && (
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    padding: 16,
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: 20,
                    fontSize: 13,
                  }}
                >
                  <div className="receipt-row">
                    <span className="text-muted">Customer Name:</span>
                    <span className="font-bold">{selectedCust.name}</span>
                  </div>
                  <div className="receipt-row">
                    <span className="text-muted">Phone:</span>
                    <span>{selectedCust.phone}</span>
                  </div>
                  <div className="receipt-row">
                    <span className="text-muted">Address:</span>
                    <span>{selectedCust.address || '—'}</span>
                  </div>
                  <div className="receipt-row">
                    <span className="text-muted">Guarantor:</span>
                    <span>
                      {selectedCust.guarantorName || '—'} ({selectedCust.guarantorPhone || 'N/A'})
                    </span>
                  </div>
                </div>
              )}

              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
                Payment History ({custPayments.length})
              </h4>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Raseed #</th>
                      <th>Tareekh</th>
                      <th>Mobile Phone</th>
                      <th>Qist #</th>
                      <th>Raqam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {custPayments.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <div className="empty-state">
                            <p>Is customer ki abhi tak koi payment darj nahi hui.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      custPayments.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <span className="badge badge-blue">{p.receiptNumber}</span>
                          </td>
                          <td>{formatDate(p.date)}</td>
                          <td>{p.mobileTitle}</td>
                          <td>Installment #{p.installmentNumber}</td>
                          <td>
                            <strong style={{ color: 'var(--success)' }}>
                              {formatPKR(p.amount)}
                            </strong>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
