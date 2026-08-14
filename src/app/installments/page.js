'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import {
  formatPKR,
  formatDate,
  calculateInstallmentPlan,
  generateSchedule,
} from '@/lib/calculations';
import {
  CreditCard,
  Plus,
  Search,
  CheckCircle,
  Clock,
  Calendar,
  User,
  Smartphone,
  Banknote,
  FileText,
  Trash2,
  Eye,
  X,
  ArrowRight,
  ArrowLeft,
  Printer,
} from 'lucide-react';

export default function InstallmentsPage() {
  const {
    plans,
    customers,
    stock,
    partners,
    agents,
    addPlan,
    deletePlan,
    askConfirm,
    settings,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlanDetail, setSelectedPlanDetail] = useState(null);

  // Stepper state
  const [step, setStep] = useState(1);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [selectedStockId, setSelectedStockId] = useState('');
  const [mobilePrice, setMobilePrice] = useState(45000);
  const [downPayment, setDownPayment] = useState(15000);
  const [months, setMonths] = useState(6);
  const [markupRate, setMarkupRate] = useState(20);
  const [selectedAgentId, setSelectedAgentId] = useState(agents[0]?.id || '');
  const [selectedPartnerId, setSelectedPartnerId] = useState(partners[0]?.id || '');

  // Calculate live preview
  const planCalculation = calculateInstallmentPlan({
    mobilePrice,
    downPayment,
    months,
    markupRateAnnual: markupRate,
  });

  const handleOpenWizard = () => {
    setStep(1);
    setSelectedCustomerId(customers[0]?.id || '');
    const firstStock = stock.find((s) => s.quantity > 0) || stock[0];
    if (firstStock) {
      setSelectedStockId(firstStock.id);
      setMobilePrice(firstStock.installmentBasePrice || firstStock.cashPrice || 45000);
      setDownPayment(Math.round((firstStock.installmentBasePrice || 45000) * 0.3));
    }
    setMonths(6);
    setMarkupRate(settings.defaultMarkupRate || 20);
    setSelectedAgentId(agents[0]?.id || '');
    setSelectedPartnerId(partners[0]?.id || '');
    setModalOpen(true);
  };

  const handleStockSelect = (stockId) => {
    setSelectedStockId(stockId);
    const item = stock.find((s) => s.id === stockId);
    if (item) {
      const p = item.installmentBasePrice || item.cashPrice || item.purchasePrice * 1.15;
      setMobilePrice(p);
      setDownPayment(Math.round(p * 0.3));
    }
  };

  const handleSavePlan = () => {
    const cust = customers.find((c) => c.id === selectedCustomerId);
    const item = stock.find((s) => s.id === selectedStockId);

    if (!cust) {
      alert('Pehle customer select karein!');
      return;
    }
    if (!item) {
      alert('Pehle mobile phone select karein!');
      return;
    }

    const schedule = generateSchedule({
      months: planCalculation.months,
      monthlyInstallment: planCalculation.monthlyInstallment,
      startDate: Date.now(),
    });

    const newPlanPayload = {
      customerId: cust.id,
      customerName: cust.name,
      customerPhone: cust.phone,
      stockId: item.id,
      mobileTitle: `${item.brand} ${item.modelName} (${item.ramRom || ''})`,
      imei: item.imei || '',
      mobilePrice: planCalculation.mobilePrice,
      downPayment: planCalculation.downPayment,
      financedPrincipal: planCalculation.financedPrincipal,
      markupPercent: planCalculation.markupPercent,
      totalMarkup: planCalculation.totalMarkup,
      totalPayable: planCalculation.totalPayable,
      monthlyInstallment: planCalculation.monthlyInstallment,
      months: planCalculation.months,
      startDate: Date.now(),
      agentId: selectedAgentId,
      partnerId: selectedPartnerId,
      schedule,
    };

    addPlan(newPlanPayload);
    setModalOpen(false);
  };

  const filteredPlans = plans.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      (p.customerName || '').toLowerCase().includes(q) ||
      (p.mobileTitle || '').toLowerCase().includes(q) ||
      (p.planNumber || '').toLowerCase().includes(q)
    );
  });

  return (
    <>
      <Header
        title="Installment Plans (Qist Muahida)"
        subtitle="Mobiles ke 3, 6, 12, 24 mahine ke plans aur schedule."
      />

      <main className="app-content">
        {/* Top Actions */}
        <div className="card mb-3">
          <div
            className="card-body"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div className="input-with-icon" style={{ minWidth: 280, flex: 1 }}>
              <Search size={16} />
              <input
                type="text"
                className="form-input"
                placeholder="Search plan by Customer Name, Mobile ya Plan Number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button onClick={handleOpenWizard} className="btn btn-primary">
              <Plus size={16} />
              <span>+ Naya Installment Plan Banao</span>
            </button>
          </div>
        </div>

        {/* Plans List Table */}
        <div className="card">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Plan #</th>
                  <th>Grahak (Customer)</th>
                  <th>Mobile Phone</th>
                  <th>Total Price</th>
                  <th>Advance</th>
                  <th>Mahana Qist</th>
                  <th>Progress (Adaigi)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlans.length === 0 ? (
                  <tr>
                    <td colSpan={9}>
                      <div className="empty-state">
                        <CreditCard size={38} />
                        <h3>Koi Installment Plan Mojood Nahi</h3>
                        <p>Naya plan banane ke liye "+ Naya Installment Plan" button dabayein.</p>
                        <button onClick={handleOpenWizard} className="btn btn-primary btn-sm">
                          <Plus size={14} />
                          <span>Naya Plan Banayein</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPlans.map((p) => {
                    const paidCount = (p.schedule || []).filter((s) => s.status === 'paid').length;
                    const totalCount = (p.schedule || []).length;
                    const pct = Math.round((paidCount / (totalCount || 1)) * 100);

                    return (
                      <tr key={p.id}>
                        <td>
                          <span className="badge badge-blue">{p.planNumber}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{p.customerName}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {p.customerPhone}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{p.mobileTitle}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {p.months} Months Duration
                          </div>
                        </td>
                        <td>
                          <strong>{formatPKR(p.totalPayable + (p.downPayment || 0))}</strong>
                        </td>
                        <td>{formatPKR(p.downPayment)}</td>
                        <td>
                          <strong style={{ color: 'var(--primary)' }}>
                            {formatPKR(p.monthlyInstallment)}
                          </strong>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>/mo</span>
                        </td>
                        <td style={{ minWidth: 130 }}>
                          <div style={{ fontSize: 11.5, marginBottom: 2 }}>
                            {paidCount} of {totalCount} ({pct}%)
                          </div>
                          <div
                            style={{
                              background: 'var(--surface-alt)',
                              height: 6,
                              borderRadius: 10,
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                background: pct === 100 ? 'var(--success)' : 'var(--primary)',
                                height: '100%',
                                width: `${pct}%`,
                              }}
                            />
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              p.status === 'completed' ? 'badge-green' : 'badge-blue'
                            }`}
                          >
                            {p.status.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => setSelectedPlanDetail(p)}
                              className="btn btn-secondary btn-sm btn-icon"
                              title="Schedule & Details"
                            >
                              <Eye size={14} />
                            </button>
                            <button
                              onClick={() =>
                                askConfirm({
                                  title: 'Plan Delete Karein?',
                                  message: `Kya aap ${p.customerName} ka Plan #${p.planNumber} delete karna chahte hain?`,
                                  onConfirm: () => deletePlan(p.id),
                                })
                              }
                              className="btn btn-danger btn-sm btn-icon"
                              title="Delete Plan"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* 3-STEP PLAN WIZARD MODAL */}
        {/* ------------------------------------------------------------- */}
        {modalOpen && (
          <div className="modal-backdrop">
            <div className="modal-dialog" style={{ maxWidth: 680 }}>
              <div className="modal-header">
                <div className="modal-title">
                  <CreditCard size={18} color="var(--primary)" />
                  <span>Naya Installment Plan Banayein</span>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="modal-body">
                {/* Stepper Header */}
                <div className="stepper-header">
                  <div className={`step-node ${step === 1 ? 'active' : step > 1 ? 'completed' : ''}`}>
                    <div className="step-bubble">{step > 1 ? <CheckCircle size={16} /> : '1'}</div>
                    <span className="step-title">Customer & Mobile</span>
                  </div>
                  <div className={`step-node ${step === 2 ? 'active' : step > 2 ? 'completed' : ''}`}>
                    <div className="step-bubble">{step > 2 ? <CheckCircle size={16} /> : '2'}</div>
                    <span className="step-title">Qist & Hisab</span>
                  </div>
                  <div className={`step-node ${step === 3 ? 'active' : ''}`}>
                    <div className="step-bubble">3</div>
                    <span className="step-title">Team & Confirm</span>
                  </div>
                </div>

                {/* Step 1: Customer & Stock Selection */}
                {step === 1 && (
                  <div>
                    <div className="form-group">
                      <label className="form-label">
                        Customer (Grahak) Chunein <span className="req">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={selectedCustomerId}
                        onChange={(e) => setSelectedCustomerId(e.target.value)}
                      >
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} — {c.phone} ({c.cnic || 'No CNIC'})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Mobile Phone Chunein (Stock Se) <span className="req">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={selectedStockId}
                        onChange={(e) => handleStockSelect(e.target.value)}
                      >
                        {stock.map((s) => (
                          <option key={s.id} value={s.id} disabled={s.quantity <= 0}>
                            {s.brand} {s.modelName} ({s.ramRom || ''}) — {formatPKR(s.installmentBasePrice)} [
                            {s.quantity} Available]
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Mobile Base Price (PKR)</label>
                        <input
                          type="number"
                          className="form-input"
                          value={mobilePrice}
                          onChange={(e) => setMobilePrice(Number(e.target.value))}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Advance / Down Payment (PKR)</label>
                        <input
                          type="number"
                          className="form-input"
                          value={downPayment}
                          onChange={(e) => setDownPayment(Number(e.target.value))}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 2: Duration, Markup & Live Preview */}
                {step === 2 && (
                  <div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Installment Mahine (Months)</label>
                        <select
                          className="form-select"
                          value={months}
                          onChange={(e) => setMonths(Number(e.target.value))}
                        >
                          <option value={3}>3 Mahine (Fast)</option>
                          <option value={6}>6 Mahine (Standard)</option>
                          <option value={9}>9 Mahine</option>
                          <option value={12}>12 Mahine (1 Saal)</option>
                          <option value={18}>18 Mahine</option>
                          <option value={24}>24 Mahine (2 Saal)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Salana Markup Rate (%)</label>
                        <input
                          type="number"
                          className="form-input"
                          value={markupRate}
                          onChange={(e) => setMarkupRate(Number(e.target.value))}
                        />
                      </div>
                    </div>

                    {/* Live Calculation Preview Box */}
                    <div
                      style={{
                        background: 'linear-gradient(135deg, var(--surface-alt) 0%, #f8fafc 100%)',
                        border: '1.5px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: 18,
                        marginTop: 10,
                      }}
                    >
                      <h4 style={{ fontSize: 14, fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
                        Live Installment Calculation
                      </h4>

                      <div className="receipt-row">
                        <span className="text-muted">Total Mobile Price:</span>
                        <span>{formatPKR(planCalculation.mobilePrice)}</span>
                      </div>
                      <div className="receipt-row">
                        <span className="text-muted">Advance (Down Payment):</span>
                        <span className="text-success"> - {formatPKR(planCalculation.downPayment)}</span>
                      </div>
                      <div className="receipt-row">
                        <span className="text-muted">Baqi Asal Raqam (Principal):</span>
                        <span>{formatPKR(planCalculation.financedPrincipal)}</span>
                      </div>
                      <div className="receipt-row">
                        <span className="text-muted">
                          Munafa / Markup ({planCalculation.markupPercent}% for {planCalculation.months}m):
                        </span>
                        <span> + {formatPKR(planCalculation.totalMarkup)}</span>
                      </div>
                      <hr style={{ margin: '8px 0', borderColor: 'var(--border)' }} />
                      <div className="receipt-row" style={{ fontSize: 16, fontWeight: 800 }}>
                        <span style={{ color: 'var(--primary)' }}>Har Mahine Ki Qist:</span>
                        <span style={{ color: 'var(--primary)' }}>
                          {formatPKR(planCalculation.monthlyInstallment)} / Month
                        </span>
                      </div>
                      <div className="receipt-row" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        <span>Kul Baqi Adaigi (Total Payable):</span>
                        <span>{formatPKR(planCalculation.totalPayable)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Team Attribution & Confirm */}
                {step === 3 && (
                  <div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Salesman / Agent</label>
                        <select
                          className="form-select"
                          value={selectedAgentId}
                          onChange={(e) => setSelectedAgentId(e.target.value)}
                        >
                          {agents.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({a.commissionPercent}% Commission)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Partner Attribution (Hissadar)</label>
                        <select
                          className="form-select"
                          value={selectedPartnerId}
                          onChange={(e) => setSelectedPartnerId(e.target.value)}
                        >
                          {partners.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.profitSharePercent}% Share)
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--success-light)',
                        border: '1px solid var(--success-border)',
                        color: 'var(--success)',
                        padding: 14,
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 13,
                        marginTop: 10,
                      }}
                    >
                      <div className="flex items-center gap-2 font-bold mb-1">
                        <CheckCircle size={16} />
                        <span>Plan Ready To Save!</span>
                      </div>
                      <p>
                        "Plan Save Karein" dabane par customer ka {months} mahine ka mukammal schedule ban
                        jayega aur stock se 1 mobile deduct ho jayega.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                {step > 1 && (
                  <button onClick={() => setStep(step - 1)} className="btn btn-secondary btn-sm">
                    <ArrowLeft size={14} />
                    <span>Peechay</span>
                  </button>
                )}

                {step < 3 ? (
                  <button onClick={() => setStep(step + 1)} className="btn btn-primary btn-sm">
                    <span>Agla Step</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button onClick={handleSavePlan} className="btn btn-success btn-sm">
                    <CheckCircle size={14} />
                    <span>Plan Save Karein</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW PLAN DETAIL & SCHEDULE MODAL */}
        {/* ------------------------------------------------------------- */}
        {selectedPlanDetail && (
          <div className="modal-backdrop">
            <div className="modal-dialog" style={{ maxWidth: 720 }}>
              <div className="modal-header">
                <div className="modal-title">
                  <FileText size={18} color="var(--primary)" />
                  <span>
                    Plan #{selectedPlanDetail.planNumber} — {selectedPlanDetail.customerName}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedPlanDetail(null)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="modal-body">
                {/* Summary Info */}
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    padding: 14,
                    borderRadius: 'var(--radius-sm)',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: 12,
                    fontSize: 12.5,
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <span className="text-muted">Mobile Model:</span>
                    <div style={{ fontWeight: 700 }}>{selectedPlanDetail.mobileTitle}</div>
                  </div>
                  <div>
                    <span className="text-muted">Mahana Qist:</span>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {formatPKR(selectedPlanDetail.monthlyInstallment)}
                    </div>
                  </div>
                  <div>
                    <span className="text-muted">Advance:</span>
                    <div>{formatPKR(selectedPlanDetail.downPayment)}</div>
                  </div>
                  <div>
                    <span className="text-muted">Kul Payable:</span>
                    <div style={{ fontWeight: 700 }}>
                      {formatPKR(selectedPlanDetail.totalPayable)}
                    </div>
                  </div>
                </div>

                {/* Schedule Table */}
                <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 10 }}>
                  Mahana Qiston Ka Schedule
                </h4>

                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Tareekh (Due Date)</th>
                        <th>Qist Raqam</th>
                        <th>Wasool Shuda</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedPlanDetail.schedule || []).map((inst) => (
                        <tr key={inst.installmentNumber}>
                          <td>
                            <strong>#{inst.installmentNumber}</strong>
                          </td>
                          <td>{formatDate(inst.dueDate)}</td>
                          <td>{formatPKR(inst.amountDue)}</td>
                          <td>
                            {inst.amountPaid > 0 ? (
                              <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                                {formatPKR(inst.amountPaid)}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                inst.status === 'paid'
                                  ? 'badge-green'
                                  : inst.status === 'overdue'
                                  ? 'badge-red'
                                  : 'badge-yellow'
                              }`}
                            >
                              {inst.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  onClick={() => window.print()}
                  className="btn btn-secondary btn-sm"
                >
                  <Printer size={14} />
                  <span>Print Schedule</span>
                </button>
                <button
                  onClick={() => setSelectedPlanDetail(null)}
                  className="btn btn-primary btn-sm"
                >
                  Band Karein
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
