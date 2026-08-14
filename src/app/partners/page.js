'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate } from '@/lib/calculations';
import {
  Handshake,
  UserPlus,
  DollarSign,
  Plus,
  TrendingUp,
  ArrowDownRight,
  Trash2,
  Edit2,
  X,
  CheckCircle,
  FileText,
  Printer,
  Send,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';

export default function PartnersPage() {
  const {
    partners,
    withdrawals,
    plans,
    addPartner,
    updatePartner,
    deletePartner,
    addWithdrawal,
    sendLoginCredentialsViaWhatsApp,
    askConfirm,
    settings,
  } = useApp();

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState(null);
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
  const [selectedPartnerForWdraw, setSelectedPartnerForWdraw] = useState('');

  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    cnic: '',
    investedAmount: '',
    profitSharePercent: '50',
    password: 'partner123',
  });

  const [wdrawForm, setWdrawForm] = useState({
    amount: '',
    reason: '',
  });

  const totalShopMarkup = plans.reduce((sum, p) => sum + (p.totalMarkup || 0), 0);

  const handleOpenAddPartner = () => {
    setEditingPartnerId(null);
    setPartnerForm({
      name: '',
      phone: '',
      cnic: '',
      investedAmount: '',
      profitSharePercent: '50',
      password: 'partner123',
    });
    setPartnerModalOpen(true);
  };

  const handleOpenEditPartner = (p) => {
    setEditingPartnerId(p.id);
    setPartnerForm({
      name: p.name || '',
      phone: p.phone || '',
      cnic: p.cnic || '',
      investedAmount: String(p.investedAmount || ''),
      profitSharePercent: String(p.profitSharePercent || '50'),
      password: p.password || 'partner123',
    });
    setPartnerModalOpen(true);
  };

  const handleSavePartner = (e) => {
    e.preventDefault();
    if (!partnerForm.name.trim()) {
      alert('Partner ka naam lazmi darj karein!');
      return;
    }

    const payload = {
      name: partnerForm.name,
      phone: partnerForm.phone,
      cnic: partnerForm.cnic,
      investedAmount: Number(partnerForm.investedAmount) || 0,
      profitSharePercent: Number(partnerForm.profitSharePercent) || 50,
      password: partnerForm.password || 'partner123',
    };

    if (editingPartnerId) {
      updatePartner(editingPartnerId, payload);
    } else {
      addPartner(payload);
    }
    setPartnerModalOpen(false);
  };

  const handleOpenAddWithdrawal = (partnerId) => {
    setSelectedPartnerForWdraw(partnerId);
    setWdrawForm({ amount: '', reason: '' });
    setWithdrawalModalOpen(true);
  };

  const handleSaveWithdrawal = (e) => {
    e.preventDefault();
    if (!wdrawForm.amount || !selectedPartnerForWdraw) return;

    const partner = partners.find((p) => p.id === selectedPartnerForWdraw);
    addWithdrawal({
      partnerId: selectedPartnerForWdraw,
      partnerName: partner?.name || 'Partner',
      amount: Number(wdrawForm.amount),
      reason: wdrawForm.reason || 'Personal Withdrawal',
    });

    setWithdrawalModalOpen(false);
  };

  return (
    <>
      <Header
        title="Partners (Hissa-dar & Shareholders)"
        subtitle="Sarmayakari (Investments), 50-50 profit split, nikasi, aur Partner Login portal."
      />

      <main className="app-content">
        {/* Top Partner Action Bar */}
        <div className="card mb-3 no-print">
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
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800 }}>Partners & Capital Management</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Kul Sarmayakari:{' '}
                <strong>
                  {formatPKR(
                    partners.reduce((sum, p) => sum + (Number(p.investedAmount) || 0), 0)
                  )}
                </strong>
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={() => window.print()} className="btn btn-secondary btn-sm">
                <Printer size={14} />
                <span>Print Statement</span>
              </button>
              <button onClick={handleOpenAddPartner} className="btn btn-primary btn-sm">
                <UserPlus size={15} />
                <span>+ Naya Partner Shamil Karein</span>
              </button>
            </div>
          </div>
        </div>

        {/* Partners Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
            gap: 16,
            marginBottom: 24,
          }}
        >
          {partners.map((partner) => {
            const partnerSharePct = Number(partner.profitSharePercent) || 50;
            const partnerTotalProfit = Math.round((totalShopMarkup * partnerSharePct) / 100);

            const partnerWdraws = withdrawals.filter((w) => w.partnerId === partner.id);
            const totalWithdrawn = partnerWdraws.reduce(
              (sum, w) => sum + (Number(w.amount) || 0),
              0
            );
            const netPayable = partnerTotalProfit - totalWithdrawn;

            return (
              <div key={partner.id} className="card" style={{ marginBottom: 0 }}>
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                      }}
                    >
                      <Handshake size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: 15, fontWeight: 700 }}>{partner.name}</h4>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {partner.phone || 'No Phone'}
                      </span>
                    </div>
                  </div>

                  <span className="badge badge-blue">{partner.profitSharePercent}% Profit Share</span>
                </div>

                <div className="card-body" style={{ fontSize: 13 }}>
                  <div className="receipt-row">
                    <span className="text-muted">Total Sarmayakari (Investment):</span>
                    <span className="font-bold">{formatPKR(partner.investedAmount)}</span>
                  </div>
                  <div className="receipt-row">
                    <span className="text-muted">Kul Munafa Hissa ({partner.profitSharePercent}%):</span>
                    <span className="font-bold" style={{ color: 'var(--success)' }}>
                      {formatPKR(partnerTotalProfit)}
                    </span>
                  </div>
                  <div className="receipt-row">
                    <span className="text-muted">Wasool Shuda Nikasi (Draws):</span>
                    <span className="font-bold" style={{ color: 'var(--danger)' }}>
                      - {formatPKR(totalWithdrawn)}
                    </span>
                  </div>
                  <hr style={{ margin: '10px 0', borderColor: 'var(--border)' }} />
                  <div className="receipt-row" style={{ fontSize: 15, fontWeight: 800 }}>
                    <span>Net Balance (Dena Baqi):</span>
                    <span
                      style={{
                        color: netPayable >= 0 ? 'var(--primary)' : 'var(--danger)',
                      }}
                    >
                      {formatPKR(netPayable)}
                    </span>
                  </div>

                  {/* Portal Credentials Bar */}
                  <div
                    style={{
                      background: 'var(--surface-alt)',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-sm)',
                      marginTop: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 11.5,
                    }}
                  >
                    <span>
                      🔑 User: <strong>{partner.username || partner.name}</strong> | Pass: <strong>{partner.password || 'partner123'}</strong>
                    </span>
                    <button
                      onClick={() =>
                        sendLoginCredentialsViaWhatsApp({
                          phone: partner.phone,
                          name: partner.name,
                          role: 'Partner',
                          username: partner.username || partner.name,
                          password: partner.password || 'partner123',
                        })
                      }
                      className="btn btn-whatsapp btn-sm"
                      style={{ fontSize: 11, padding: '3px 8px' }}
                      title="WhatsApp Par Login Bhein"
                    >
                      <Send size={11} />
                      <span>WhatsApp Login</span>
                    </button>
                  </div>
                </div>

                <div className="card-footer no-print">
                  <button
                    onClick={() => handleOpenAddWithdrawal(partner.id)}
                    className="btn btn-primary btn-sm"
                  >
                    <ArrowDownRight size={14} />
                    <span>Raqam Nikalain (Withdraw)</span>
                  </button>

                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenEditPartner(partner)}
                      className="btn btn-secondary btn-sm btn-icon"
                      title="Edit"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button
                      onClick={() =>
                        askConfirm({
                          title: 'Partner Remove Karein?',
                          message: `Kya aap ${partner.name} ko system se delete karna chahte hain?`,
                          onConfirm: () => deletePartner(partner.id),
                        })
                      }
                      className="btn btn-danger btn-sm btn-icon"
                      title="Delete"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Withdrawal Logs Table */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <FileText size={18} color="var(--primary)" />
              <span>Partners Ki Haaliya Nikasi (Withdrawals Log)</span>
            </div>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Tareekh (Date)</th>
                  <th>Partner Ka Naam</th>
                  <th>Nikali Gai Raqam</th>
                  <th>Waja / Details (Reason)</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      <div className="empty-state">
                        <p>Abhi tak kisi partner ne koi raqam nahi nikali.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  withdrawals.map((w) => (
                    <tr key={w.id}>
                      <td>{formatDate(w.date)}</td>
                      <td>
                        <strong>{w.partnerName}</strong>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--danger)' }}>{formatPKR(w.amount)}</strong>
                      </td>
                      <td>{w.reason || 'General Withdrawal'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Modal */}
        {partnerModalOpen && (
          <div className="modal-backdrop">
            <div className="modal-dialog">
              <div className="modal-header">
                <div className="modal-title">
                  <Handshake size={18} color="var(--primary)" />
                  <span>{editingPartnerId ? 'Partner Edit Karein' : 'Naya Partner Shamil Karein'}</span>
                </div>
                <button
                  onClick={() => setPartnerModalOpen(false)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSavePartner}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">
                      Partner Ka Mukammal Naam <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Muhammad Asif"
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Mobile Number</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 0321-1234567"
                        value={partnerForm.phone}
                        onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Shanakhti Card (CNIC)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 42101-1234567-1"
                        value={partnerForm.cnic}
                        onChange={(e) => setPartnerForm({ ...partnerForm, cnic: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Sarmayakari (Invested Capital in PKR)</label>
                      <input
                        type="number"
                        className="form-input"
                        placeholder="e.g. 1500000"
                        value={partnerForm.investedAmount}
                        onChange={(e) =>
                          setPartnerForm({ ...partnerForm, investedAmount: e.target.value })
                        }
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Munafa Hissa (Profit Share %)</label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className="form-input"
                        placeholder="50"
                        value={partnerForm.profitSharePercent}
                        onChange={(e) =>
                          setPartnerForm({ ...partnerForm, profitSharePercent: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label">Partner Login Password:</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="partner123"
                      value={partnerForm.password}
                      onChange={(e) => setPartnerForm({ ...partnerForm, password: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={() => setPartnerModalOpen(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success btn-sm">
                    <CheckCircle size={14} />
                    <span>Save Partner</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Withdrawal Modal */}
        {withdrawalModalOpen && (
          <div className="modal-backdrop">
            <div className="modal-dialog" style={{ maxWidth: 440 }}>
              <div className="modal-header">
                <div className="modal-title" style={{ color: 'var(--primary)' }}>
                  <ArrowDownRight size={18} />
                  <span>Partner Nikasi (Record Withdrawal)</span>
                </div>
                <button
                  onClick={() => setWithdrawalModalOpen(false)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSaveWithdrawal}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">
                      Nikali Gai Raqam (Amount In PKR) <span className="req">*</span>
                    </label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="e.g. 25000"
                      value={wdrawForm.amount}
                      onChange={(e) => setWdrawForm({ ...wdrawForm, amount: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Waja / Description (Reason)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Monthly Personal Draw / Kharcha"
                      value={wdrawForm.reason}
                      onChange={(e) => setWdrawForm({ ...wdrawForm, reason: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={() => setWithdrawalModalOpen(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success btn-sm">
                    <CheckCircle size={14} />
                    <span>Nikasi Record Karein</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
