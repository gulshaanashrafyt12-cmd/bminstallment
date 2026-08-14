'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate } from '@/lib/calculations';
import {
  UserCheck,
  UserPlus,
  Search,
  DollarSign,
  Briefcase,
  Edit2,
  Trash2,
  X,
  CheckCircle,
  TrendingUp,
  Send,
  KeyRound,
} from 'lucide-react';

export default function AgentsPage() {
  const {
    agents,
    plans,
    addAgent,
    updateAgent,
    deleteAgent,
    sendLoginCredentialsViaWhatsApp,
    askConfirm,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    cnic: '',
    commissionPercent: '2',
    password: 'agent123',
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      phone: '',
      cnic: '',
      commissionPercent: '2',
      password: 'agent123',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (a) => {
    setEditingId(a.id);
    setFormData({
      name: a.name || '',
      phone: a.phone || '',
      cnic: a.cnic || '',
      commissionPercent: String(a.commissionPercent || '2'),
      password: a.password || 'agent123',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const payload = {
      name: formData.name,
      phone: formData.phone,
      cnic: formData.cnic,
      commissionPercent: Number(formData.commissionPercent) || 2,
      password: formData.password || 'agent123',
    };

    if (editingId) {
      updateAgent(editingId, payload);
    } else {
      addAgent(payload);
    }
    setModalOpen(false);
  };

  return (
    <>
      <Header
        title="Salesmen & Resellers (Commission & Portals)"
        subtitle="Dukaan ke salesmen ka record, sales volume, commission, aur Reseller Login portal."
      />

      <main className="app-content">
        {/* Action Header */}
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
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800 }}>Dukaan Ke Sales Staff & Resellers</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Kul Salesmen / Resellers: <strong>{agents.length}</strong>
              </p>
            </div>

            <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
              <UserPlus size={15} />
              <span>+ Naya Reseller / Agent Add Karein</span>
            </button>
          </div>
        </div>

        {/* Agents Table */}
        <div className="card">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Salesman / Reseller</th>
                  <th>Mobile Number</th>
                  <th>Commission Rate</th>
                  <th>Kul Sales (Mobiles)</th>
                  <th>Bana Hua Commission</th>
                  <th>Login Portal</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {agents.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <div className="empty-state">
                        <UserCheck size={38} />
                        <h3>Koi Salesman Darj Nahi Hai</h3>
                        <p>Dukaan ke salesman ko add karne ke liye "+ Naya Reseller" button dabayein.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  agents.map((agent) => {
                    const agentPlans = plans.filter((p) => p.agentId === agent.id);
                    const totalSalesAmount = agentPlans.reduce(
                      (sum, p) => sum + (p.mobilePrice || 0),
                      0
                    );
                    const earnedCommission = Math.round(
                      (totalSalesAmount * (Number(agent.commissionPercent) || 0)) / 100
                    );

                    return (
                      <tr key={agent.id}>
                        <td>
                          <div style={{ fontWeight: 800 }}>{agent.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            Joined: {formatDate(agent.joinedDate)}
                          </div>
                        </td>
                        <td>{agent.phone || '—'}</td>
                        <td>
                          <span className="badge badge-blue">{agent.commissionPercent}%</span>
                        </td>
                        <td>
                          <strong>{agentPlans.length} Phones</strong>
                        </td>
                        <td>
                          <strong style={{ color: 'var(--success)' }}>
                            {formatPKR(earnedCommission)}
                          </strong>
                        </td>
                        <td>
                          <button
                            onClick={() =>
                              sendLoginCredentialsViaWhatsApp({
                                phone: agent.phone,
                                name: agent.name,
                                role: 'Reseller',
                                username: agent.username || agent.name,
                                password: agent.password || 'agent123',
                              })
                            }
                            className="btn btn-whatsapp btn-sm"
                            style={{ fontSize: 11, padding: '4px 8px' }}
                            title="WhatsApp Par Portal Login Bhein"
                          >
                            <Send size={11} />
                            <span>Send Login</span>
                          </button>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEdit(agent)}
                              className="btn btn-secondary btn-sm btn-icon"
                              title="Edit"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() =>
                                askConfirm({
                                  title: 'Salesman Delete Karein?',
                                  message: `Kya aap ${agent.name} ko delete karna chahte hain?`,
                                  onConfirm: () => deleteAgent(agent.id),
                                })
                              }
                              className="btn btn-danger btn-sm btn-icon"
                              title="Delete"
                            >
                              <Trash2 size={13} />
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

        {/* Add/Edit Modal */}
        {modalOpen && (
          <div className="modal-backdrop">
            <div className="modal-dialog" style={{ maxWidth: 460 }}>
              <div className="modal-header">
                <div className="modal-title">
                  <UserCheck size={18} color="var(--primary)" />
                  <span>{editingId ? 'Salesman Edit Karein' : 'Naya Salesman Add Karein'}</span>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: 28, height: 28 }}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleSave}>
                <div className="modal-body">
                  <div className="form-group">
                    <label className="form-label">
                      Salesman Ka Naam <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Hamza Khan"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Mobile Number</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 0333-1234567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">CNIC (Optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 42101-1122334-5"
                        value={formData.cnic}
                        onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Commission Rate (%)</label>
                    <input
                      type="number"
                      step="0.5"
                      className="form-input"
                      placeholder="2"
                      value={formData.commissionPercent}
                      onChange={(e) =>
                        setFormData({ ...formData, commissionPercent: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label">Reseller Login Password:</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="agent123"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success btn-sm">
                    <CheckCircle size={14} />
                    <span>Save Salesman</span>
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
