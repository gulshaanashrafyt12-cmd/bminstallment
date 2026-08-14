'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR } from '@/lib/calculations';
import {
  Smartphone,
  Plus,
  Search,
  Tag,
  AlertTriangle,
  Edit2,
  Trash2,
  CheckCircle,
  X,
  Package,
  Layers,
  TrendingUp,
} from 'lucide-react';

const POPULAR_BRANDS = ['All', 'Samsung', 'Infinix', 'Vivo', 'Tecno', 'Apple', 'Xiaomi / Redmi', 'Oppo', 'Realme'];

export default function StockPage() {
  const { stock, addStockItem, updateStockItem, deleteStockItem, askConfirm } = useApp();

  const [selectedBrand, setSelectedBrand] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    brand: 'Samsung',
    modelName: '',
    ramRom: '',
    color: '',
    imei: '',
    purchasePrice: '',
    cashPrice: '',
    installmentBasePrice: '',
    quantity: '1',
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      brand: 'Samsung',
      modelName: '',
      ramRom: '',
      color: '',
      imei: '',
      purchasePrice: '',
      cashPrice: '',
      installmentBasePrice: '',
      quantity: '1',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      brand: item.brand || 'Samsung',
      modelName: item.modelName || '',
      ramRom: item.ramRom || '',
      color: item.color || '',
      imei: item.imei || '',
      purchasePrice: String(item.purchasePrice || ''),
      cashPrice: String(item.cashPrice || ''),
      installmentBasePrice: String(item.installmentBasePrice || ''),
      quantity: String(item.quantity || '1'),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.modelName.trim() || !formData.purchasePrice) {
      alert('Model Name aur Kharidari (Purchase) Price zaroori hai!');
      return;
    }

    const payload = {
      brand: formData.brand,
      modelName: formData.modelName,
      ramRom: formData.ramRom,
      color: formData.color,
      imei: formData.imei,
      purchasePrice: Number(formData.purchasePrice) || 0,
      cashPrice: Number(formData.cashPrice) || Number(formData.purchasePrice) * 1.1,
      installmentBasePrice:
        Number(formData.installmentBasePrice) || Number(formData.purchasePrice) * 1.15,
      quantity: Number(formData.quantity) || 1,
    };

    if (editingId) {
      updateStockItem(editingId, payload);
    } else {
      addStockItem(payload);
    }
    setModalOpen(false);
  };

  const filteredStock = stock.filter((item) => {
    const brandMatch = selectedBrand === 'All' || item.brand.toLowerCase() === selectedBrand.toLowerCase();
    const query = searchQuery.toLowerCase();
    const textMatch =
      (item.modelName || '').toLowerCase().includes(query) ||
      (item.brand || '').toLowerCase().includes(query) ||
      (item.imei || '').toLowerCase().includes(query);
    return brandMatch && textMatch;
  });

  const totalStockCount = stock.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const totalStockValue = stock.reduce(
    (sum, item) => sum + (Number(item.purchasePrice) || 0) * (Number(item.quantity) || 0),
    0
  );

  return (
    <>
      <Header
        title="Mobile Stock & Inventory"
        subtitle="Mobiles ki kharidari, frokht (selling), aur mojood tadad ka hisab."
      />

      <main className="app-content">
        {/* Top Summary Bar */}
        <div className="stats-grid" style={{ marginBottom: 16 }}>
          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-blue">
              <Package size={22} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Kul Phones (In Stock)</div>
              <div className="stat-value">{totalStockCount}</div>
              <div className="stat-sub">{stock.length} Models</div>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-green">
              <TrendingUp size={22} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Stock Ki Maleyat (Cost)</div>
              <div className="stat-value">{formatPKR(totalStockValue)}</div>
              <div className="stat-sub">Kharidari Rate Par</div>
            </div>
          </div>
        </div>

        {/* Action Controls & Brand Filter */}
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
            <div className="flex items-center gap-2" style={{ flex: 1, minWidth: 260 }}>
              <div className="input-with-icon w-full">
                <Search size={16} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by Brand, Model Name ya IMEI..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <button onClick={handleOpenAdd} className="btn btn-primary">
              <Plus size={16} />
              <span>+ Naya Mobile Add Karein</span>
            </button>
          </div>

          {/* Brand Filter Pills */}
          <div
            style={{
              padding: '0 20px 14px 20px',
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
              whiteSpace: 'nowrap',
            }}
          >
            {POPULAR_BRANDS.map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBrand(b)}
                className={`btn btn-sm ${selectedBrand === b ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: 20 }}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Stock Table */}
        <div className="card">
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Brand & Model</th>
                  <th>Specs (RAM/ROM)</th>
                  <th>Color & IMEI</th>
                  <th>Kharidari (Buying)</th>
                  <th>Cash Price</th>
                  <th>Installment Base</th>
                  <th>Quantity (Tadad)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.length === 0 ? (
                  <tr>
                    <td colSpan={8}>
                      <div className="empty-state">
                        <Smartphone size={38} />
                        <h3>Koi Mobile Stock Mein Nahi Mila</h3>
                        <p>Naya phone stock me shamil karne ke liye button dabayein.</p>
                        <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
                          <Plus size={14} />
                          <span>Mobile Add Karein</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredStock.map((item) => {
                    const isLowStock = item.quantity <= 1;

                    return (
                      <tr key={item.id}>
                        <td>
                          <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--primary)' }}>
                            {item.brand}
                          </div>
                          <div style={{ fontWeight: 600 }}>{item.modelName}</div>
                        </td>
                        <td>
                          <span className="badge badge-gray">{item.ramRom || 'Standard'}</span>
                        </td>
                        <td>
                          <div>{item.color || 'Standard'}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {item.imei ? `IMEI: ${item.imei}` : '—'}
                          </div>
                        </td>
                        <td>
                          <strong>{formatPKR(item.purchasePrice)}</strong>
                        </td>
                        <td>{formatPKR(item.cashPrice)}</td>
                        <td>
                          <strong style={{ color: 'var(--success)' }}>
                            {formatPKR(item.installmentBasePrice)}
                          </strong>
                        </td>
                        <td>
                          {isLowStock ? (
                            <span className="badge badge-red flex items-center gap-1">
                              <AlertTriangle size={12} />
                              <span>{item.quantity} Baqi (Low)</span>
                            </span>
                          ) : (
                            <span className="badge badge-green">{item.quantity} Mojood</span>
                          )}
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="btn btn-secondary btn-sm btn-icon"
                              title="Edit"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() =>
                                askConfirm({
                                  title: 'Mobile Stock Se Hataein?',
                                  message: `Kya aap ${item.brand} ${item.modelName} ko stock se delete karna chahte hain?`,
                                  onConfirm: () => deleteStockItem(item.id),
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

        {/* ------------------------------------------------------------- */}
        {/* ADD / EDIT STOCK MODAL */}
        {/* ------------------------------------------------------------- */}
        {modalOpen && (
          <div className="modal-backdrop">
            <div className="modal-dialog">
              <div className="modal-header">
                <div className="modal-title">
                  <Smartphone size={18} color="var(--primary)" />
                  <span>{editingId ? 'Mobile Details Edit Karein' : 'Naya Mobile Stock Me Add Karein'}</span>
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
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Mobile Brand <span className="req">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        required
                      >
                        <option value="Samsung">Samsung</option>
                        <option value="Infinix">Infinix</option>
                        <option value="Vivo">Vivo</option>
                        <option value="Tecno">Tecno</option>
                        <option value="Apple">Apple / iPhone</option>
                        <option value="Xiaomi / Redmi">Xiaomi / Redmi</option>
                        <option value="Oppo">Oppo</option>
                        <option value="Realme">Realme</option>
                        <option value="Other">Other Brand</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Model Ka Naam <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Galaxy A15 / Hot 40 Pro"
                        value={formData.modelName}
                        onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">RAM & Storage (ROM)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 6GB / 128GB"
                        value={formData.ramRom}
                        onChange={(e) => setFormData({ ...formData, ramRom: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Color (Rang)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Black / Blue / Gold"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">IMEI Number (Optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="15-digit IMEI number"
                        value={formData.imei}
                        onChange={(e) => setFormData({ ...formData, imei: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Stock Quantity (Tadad) <span className="req">*</span>
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="form-input"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      background: 'var(--surface-alt)',
                      padding: 14,
                      borderRadius: 'var(--radius-sm)',
                      marginTop: 6,
                    }}
                  >
                    <h5 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', marginBottom: 10 }}>
                      Price Settings (Qeemat)
                    </h5>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">
                          Kharidari Price (Buying) <span className="req">*</span>
                        </label>
                        <input
                          type="number"
                          className="form-input"
                          placeholder="e.g. 40000"
                          value={formData.purchasePrice}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData({
                              ...formData,
                              purchasePrice: val,
                              cashPrice: val ? String(Math.round(Number(val) * 1.08)) : '',
                              installmentBasePrice: val ? String(Math.round(Number(val) * 1.15)) : '',
                            });
                          }}
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Cash Selling Price</label>
                        <input
                          type="number"
                          className="form-input"
                          placeholder="e.g. 44000"
                          value={formData.cashPrice}
                          onChange={(e) => setFormData({ ...formData, cashPrice: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Installment Base Price</label>
                        <input
                          type="number"
                          className="form-input"
                          placeholder="e.g. 46000"
                          value={formData.installmentBasePrice}
                          onChange={(e) =>
                            setFormData({ ...formData, installmentBasePrice: e.target.value })
                          }
                        />
                      </div>
                    </div>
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
                    <span>{editingId ? 'Update Stock' : 'Stock Me Save Karein'}</span>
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
