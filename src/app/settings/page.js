'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import {
  Settings,
  Store,
  Phone,
  MapPin,
  Percent,
  Download,
  Upload,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Shield,
  Save,
  Cloud,
  Database,
  Trash2,
  Lock,
  ShieldAlert,
} from 'lucide-react';

export default function SettingsPage() {
  const {
    settings,
    setSettings,
    showToast,
    getFullBackupJSON,
    handleRestoreData,
    handleResetData,
    handleWipeAllData,
    askConfirm,
  } = useApp();

  const [showWipeModal, setShowWipeModal] = useState(false);
  const [wipeCode, setWipeCode] = useState('');

  const [formData, setFormData] = useState({
    shopName: settings.shopName || '',
    phone: settings.phone || '',
    address: settings.address || '',
    currency: settings.currency || 'PKR',
    defaultMarkupRate: settings.defaultMarkupRate || 20,
    defaultPenaltyRate: settings.defaultPenaltyRate || 500,
  });

  const [restoreText, setRestoreText] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettings((prev) => ({
      ...prev,
      ...formData,
    }));
    showToast('Shop Settings kamyabi se save ho gayin!');
  };

  const handleDownloadBackup = () => {
    const jsonStr = getFullBackupJSON();
    if (!jsonStr) return;

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BROTHER_MOBILES_INSTALLMENT_BACKUP_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Backup file download ho gayi!');
  };

  const handleApplyRestore = () => {
    if (!restoreText.trim()) {
      alert('Pehle backup JSON text paste karein ya file upload karein!');
      return;
    }
    const ok = handleRestoreData(restoreText);
    if (ok) setRestoreText('');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setRestoreText(event.target.result);
    };
    reader.readAsText(file);
  };

  return (
    <>
      <Header
        title="Settings & System Backup"
        subtitle="Dukaan ki maloomat, installment defaults aur mukammal hisab kitab ka backup."
      />

      <main className="app-content">
        <div className="form-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))' }}>
          {/* Shop Profile Settings */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Store size={18} color="var(--primary)" />
                <span>Dukaan Ki Maloomat (Shop Profile)</span>
              </div>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div className="card-body">
                <div className="form-group">
                  <label className="form-label">
                    Dukaan Ka Naam (Shop Name) <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.shopName}
                    onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Helpline / WhatsApp Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Dukaan Ka Mukammal Pata (Address)</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Default Annual Markup (%)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.defaultMarkupRate}
                      onChange={(e) =>
                        setFormData({ ...formData, defaultMarkupRate: Number(e.target.value) })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Late Penalty (PKR / Month)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.defaultPenaltyRate}
                      onChange={(e) =>
                        setFormData({ ...formData, defaultPenaltyRate: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="card-footer">
                <span className="text-muted" style={{ fontSize: 11 }}>
                  Yeh details receipts aur agreements par print hongi.
                </span>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Save size={14} />
                  <span>Settings Save Karein</span>
                </button>
              </div>
            </form>
          </div>

          {/* Backup & Restore Manager */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Shield size={18} color="var(--success)" />
                <span>Backup & Data Hifazat (Security)</span>
              </div>
            </div>

            <div className="card-body">
              {/* Firebase Cloud Sync Status Box */}
              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1.5px solid var(--success)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                  marginBottom: 16,
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 font-bold" style={{ color: 'var(--success)', fontSize: 13 }}>
                    <Cloud size={16} />
                    <span>Firebase Cloud Database (Active & Linked)</span>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: 9 }}>ONLINE REALTIME</span>
                </div>
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: 0 }}>
                  Project ID: <strong>installmentsbm</strong> • Tamam customers, stock, plans aur payments ka data Firebase Cloud par live mehfooz ho raha hai.
                </p>
              </div>

              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 16 }}>
                Aap kisi bhi waqt apne poore software ka data JSON file mein download kar ke apne computer ya USB mein mehfooz kar sakte hain.
              </p>

              <button onClick={handleDownloadBackup} className="btn btn-primary w-full mb-3">
                <Download size={16} />
                <span>Download Full JSON Backup</span>
              </button>

              <hr style={{ margin: '18px 0', borderColor: 'var(--border)' }} />

              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>
                Puraani Backup File Restore Karein
              </h4>
              <div className="form-group">
                <input
                  type="file"
                  accept=".json"
                  className="form-input"
                  onChange={handleFileUpload}
                />
              </div>

              {restoreText && (
                <div className="form-group">
                  <textarea
                    className="form-textarea"
                    rows={3}
                    placeholder="Backup JSON content..."
                    value={restoreText}
                    onChange={(e) => setRestoreText(e.target.value)}
                  />
                  <button
                    onClick={handleApplyRestore}
                    className="btn btn-success btn-sm mt-2 w-full"
                  >
                    <Upload size={14} />
                    <span>Apply & Restore Data</span>
                  </button>
                </div>
              )}

              <hr style={{ margin: '18px 0', borderColor: 'var(--border)' }} />

              {/* Dangerous Data Wipe Zone */}
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.06)',
                  border: '1.5px dashed var(--danger)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '14px',
                  marginTop: '12px',
                }}
              >
                <div className="flex items-center gap-2 mb-1 font-bold" style={{ color: 'var(--danger)', fontSize: 13 }}>
                  <ShieldAlert size={16} />
                  <span>Khatra Zone: Mukammal DataBase Saaf Karein (Clear All Data)</span>
                </div>
                <p style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Is option se tamam Customers, Mobile Stock, Installments, Payments aur Cloud Database ka sara data permanent delete ho jayega. Ghalti se bachne ke liye password zaroori hai.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setWipeCode('');
                    setShowWipeModal(true);
                  }}
                  className="btn btn-sm w-full font-bold"
                  style={{
                    background: 'var(--danger)',
                    color: '#fff',
                    borderColor: 'var(--danger)',
                  }}
                >
                  <Trash2 size={14} />
                  <span>Wipe All Data (Mukammal Data Delete Karein)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Confirmation Modal for Data Wipe */}
        {showWipeModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: 450 }}>
              <div className="modal-header" style={{ borderBottomColor: 'var(--danger-border)' }}>
                <div className="flex items-center gap-2" style={{ color: 'var(--danger)' }}>
                  <ShieldAlert size={20} />
                  <span style={{ fontWeight: 800 }}>MUKAMMAL DATA DELETE CONFIRMATION</span>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setShowWipeModal(false)}
                >
                  &times;
                </button>
              </div>

              <div className="modal-body">
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid var(--danger)',
                    borderRadius: 8,
                    padding: 12,
                    marginBottom: 16,
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: 'var(--text-main)',
                  }}
                >
                  ⚠️ <strong>Khabardar:</strong> Yeh amal wapis nahi ho sakta! Tamam customers, hisab kitab, installments, stock aur Firebase Cloud ka sara data <strong>100% Delete</strong> ho jayega.
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>
                    Tauseeq Ke Liye Neechay <span style={{ color: 'var(--danger)', fontFamily: 'monospace', fontSize: 14 }}>shani123</span> Likhein:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Yahan shani123 likhein..."
                    value={wipeCode}
                    onChange={(e) => setWipeCode(e.target.value)}
                    autoFocus
                    style={{
                      borderColor: wipeCode.trim().toLowerCase() === 'shani123' ? 'var(--danger)' : 'var(--border)',
                      fontWeight: 700,
                      letterSpacing: 1,
                    }}
                  />
                </div>
              </div>

              <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowWipeModal(false)}
                >
                  Cancel (Ruk Jayein)
                </button>

                <button
                  type="button"
                  className="btn font-bold"
                  disabled={wipeCode.trim().toLowerCase() !== 'shani123'}
                  style={{
                    background: wipeCode.trim().toLowerCase() === 'shani123' ? 'var(--danger)' : 'var(--border)',
                    color: '#fff',
                    cursor: wipeCode.trim().toLowerCase() === 'shani123' ? 'pointer' : 'not-allowed',
                    opacity: wipeCode.trim().toLowerCase() === 'shani123' ? 1 : 0.5,
                  }}
                  onClick={() => {
                    const ok = handleWipeAllData(wipeCode);
                    if (ok) {
                      setShowWipeModal(false);
                    }
                  }}
                >
                  <Trash2 size={14} />
                  <span>Haan, Sara Data Delete Karein</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
