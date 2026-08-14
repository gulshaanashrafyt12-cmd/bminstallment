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
} from 'lucide-react';

export default function SettingsPage() {
  const {
    settings,
    setSettings,
    showToast,
    getFullBackupJSON,
    handleRestoreData,
    handleResetData,
    askConfirm,
  } = useApp();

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
              <p style={{ fontSize: 13, color: 'var(--text-main)', marginBottom: 16 }}>
                Aapka mukammal data (customers, mobiles stock, installments, payments, aur partners ka
                record) mahfooz rehta hai. Kisi bhi waqt 1-click backup file download karein:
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

              <div style={{ textAlign: 'right' }}>
                <button
                  type="button"
                  onClick={() =>
                    askConfirm({
                      title: 'Tamam Data Reset Karein?',
                      message:
                        'Kya aap waqai sara record saaf kar ke sample default data par lana chahte hain? Puraani entries khatam ho jayengi.',
                      onConfirm: handleResetData,
                    })
                  }
                  className="btn btn-secondary btn-sm"
                  style={{ color: 'var(--danger)', borderColor: 'var(--danger-border)' }}
                >
                  <RefreshCw size={13} />
                  <span>Reset All Data (Default)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
