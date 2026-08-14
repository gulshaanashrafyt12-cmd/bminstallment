'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import ImeiScannerModal from '@/components/ImeiScannerModal';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate, calculateMonthlyInstallment } from '@/lib/calculations';
import {
  Users,
  UserPlus,
  Search,
  Phone,
  CreditCard,
  Trash2,
  Edit,
  Eye,
  CheckCircle,
  Smartphone,
  ShieldCheck,
  Calendar,
  DollarSign,
  ArrowRight,
  ArrowLeft,
  Save,
  X,
  Camera,
  Layers,
  Sparkles,
  RefreshCw,
  FileText,
  BadgeAlert,
  Eraser,
  UserCheck,
  Percent,
  Send,
} from 'lucide-react';

export default function CustomersPage() {
  const {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    clearAllCustomersAndPlans,
    stock,
    plans,
    addPlan,
    partners,
    agents,
    addAgent,
    sendLoginCredentialsViaWhatsApp,
    settings,
    setSettings,
    askConfirm,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState(null); // Drawer view

  // Edit Customer Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState(null);

  // Live vs Demo Khata Mode
  const isLiveKhata = settings.khataMode === 'live';

  // Live Camera Scanner State
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activeScannerField, setActiveScannerField] = useState('IMEI 1');
  const [scannerMode, setScannerMode] = useState('add'); // 'add' | 'edit'

  // Quick New Agent Input Toggle inside modal
  const [showNewAgentInput, setShowNewAgentInput] = useState(false);
  const [quickAgentName, setQuickAgentName] = useState('');
  const [quickAgentPhone, setQuickAgentPhone] = useState('');
  const [quickAgentCommission, setQuickAgentCommission] = useState(2);

  // Add Form State
  const initialForm = {
    name: '',
    fatherName: '',
    phone: '+923',
    cnic: '',
    address: '',
    permanentAddress: '',
    occupation: '',
    monthlyIncome: '',

    assignMobileNow: true,
    stockId: '',
    customBrand: '',
    mobileTitle: '',
    ramRom: '',
    color: '',
    imei1: '',
    imei2: '',
    boxSerial: '',

    mobilePrice: 45000,
    downPayment: 15000,
    months: 6,
    markupPercent: 20,
    partnerId: partners[0]?.id || 'part-1',
    agentId: 'direct',

    guarantorName: '',
    guarantorPhone: '+923',
    guarantorCnic: '',
    guarantorAddress: '',
    guarantorRelation: 'Bhai / Dost',
    guarantor2Name: '',
    guarantor2Phone: '',
  };

  const [formData, setFormData] = useState(initialForm);

  const financedPrincipal = Math.max(0, Number(formData.mobilePrice || 0) - Number(formData.downPayment || 0));
  const totalMarkup = Math.round(financedPrincipal * (Number(formData.markupPercent || 0) / 100) * (Number(formData.months || 6) / 12));
  const totalPayable = financedPrincipal + totalMarkup;
  const monthlyQist = calculateMonthlyInstallment(formData.mobilePrice, formData.downPayment, formData.months, formData.markupPercent);

  const selectedAgent = agents.find((a) => a.id === formData.agentId);
  const agentCommissionAmount = selectedAgent
    ? Math.round(Number(formData.mobilePrice || 0) * (Number(selectedAgent.commissionPercent || 2) / 100))
    : 0;

  const openAddModal = () => {
    setFormData({
      ...initialForm,
      partnerId: partners[0]?.id || '',
      agentId: agents[0]?.id || 'direct',
    });
    setShowNewAgentInput(false);
    setCurrentStep(1);
    setIsModalOpen(true);
  };

  // Open Edit Modal with pre-filled customer & plan data
  const handleOpenEdit = (cust) => {
    const custPlan = plans.find((p) => p.customerId === cust.id);

    setEditFormData({
      id: cust.id,
      name: cust.name || '',
      fatherName: cust.fatherName || '',
      phone: cust.phone || '',
      cnic: cust.cnic || '',
      address: cust.address || '',
      permanentAddress: cust.permanentAddress || cust.address || '',
      occupation: cust.occupation || '',
      monthlyIncome: cust.monthlyIncome || '',
      referredByAgentId: cust.referredByAgentId || 'direct',

      // Plan fields
      planId: custPlan?.id || null,
      mobileTitle: custPlan?.mobileTitle || '',
      ramRom: custPlan?.ramRom || '',
      color: custPlan?.color || '',
      imei1: custPlan?.imei || '',
      imei2: custPlan?.imei2 || '',
      boxSerial: custPlan?.boxSerial || '',

      // Guarantor fields
      guarantorName: cust.guarantorName || '',
      guarantorPhone: cust.guarantorPhone || '',
      guarantorCnic: cust.guarantorCnic || '',
      guarantorAddress: cust.guarantorAddress || '',
      guarantorRelation: cust.guarantorRelation || 'Bhai / Dost',
      guarantor2Name: cust.guarantor2Name || '',
      guarantor2Phone: cust.guarantor2Phone || '',
    });

    setIsEditModalOpen(true);
  };

  const handleStockSelect = (stockId) => {
    if (!stockId) {
      setFormData((prev) => ({
        ...prev,
        stockId: '',
        mobileTitle: '',
        mobilePrice: 45000,
        ramRom: '',
        color: '',
        imei1: '',
      }));
      return;
    }
    const item = stock.find((s) => s.id === stockId);
    if (item) {
      setFormData((prev) => ({
        ...prev,
        stockId: item.id,
        mobileTitle: `${item.brand} ${item.modelName}`,
        mobilePrice: item.installmentBasePrice || item.cashPrice || 45000,
        ramRom: item.ramRom || '',
        color: item.color || '',
        imei1: item.imei || '',
      }));
    }
  };

  const handleQuickAddAgent = () => {
    if (!quickAgentName.trim()) {
      showToast('Agent ka naam likhein!', 'warning');
      return;
    }
    const newAg = addAgent({
      name: quickAgentName.trim(),
      phone: quickAgentPhone.trim() || '+923000000000',
      commissionPercent: Number(quickAgentCommission) || 2,
    });
    setFormData((prev) => ({ ...prev, agentId: newAg.id }));
    setShowNewAgentInput(false);
    setQuickAgentName('');
    setQuickAgentPhone('');
    showToast(`Agent ${newAg.name} select ho gaya!`);
  };

  const handleScanSuccess = (scannedCode) => {
    if (scannerMode === 'edit') {
      if (activeScannerField === 'IMEI 1') {
        setEditFormData((prev) => ({ ...prev, imei1: scannedCode }));
        showToast(`IMEI 1 Scan Ho Gaya: ${scannedCode}`);
      } else {
        setEditFormData((prev) => ({ ...prev, imei2: scannedCode }));
        showToast(`IMEI 2 Scan Ho Gaya: ${scannedCode}`);
      }
    } else {
      if (activeScannerField === 'IMEI 1') {
        setFormData((prev) => ({ ...prev, imei1: scannedCode }));
        showToast(`IMEI 1 Scan Ho Gaya: ${scannedCode}`);
      } else {
        setFormData((prev) => ({ ...prev, imei2: scannedCode }));
        showToast(`IMEI 2 Scan Ho Gaya: ${scannedCode}`);
      }
    }
  };

  // Submit Add Customer
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast('Grahak ka naam aur phone number zaroori hai!', 'danger');
      return;
    }

    const newCust = addCustomer({
      name: formData.name.trim(),
      fatherName: formData.fatherName.trim(),
      phone: formData.phone.trim(),
      cnic: formData.cnic.trim(),
      address: formData.address.trim(),
      permanentAddress: formData.permanentAddress.trim() || formData.address.trim(),
      occupation: formData.occupation.trim(),
      monthlyIncome: formData.monthlyIncome,
      referredByAgentId: formData.agentId !== 'direct' ? formData.agentId : null,
      referredByAgentName: selectedAgent ? selectedAgent.name : 'Direct Shop Customer',
      guarantorName: formData.guarantorName.trim(),
      guarantorPhone: formData.guarantorPhone.trim(),
      guarantorCnic: formData.guarantorCnic.trim(),
      guarantorAddress: formData.guarantorAddress.trim(),
      guarantorRelation: formData.guarantorRelation.trim(),
      guarantor2Name: formData.guarantor2Name.trim(),
      guarantor2Phone: formData.guarantor2Phone.trim(),
    });

    if (formData.assignMobileNow && (formData.mobileTitle || formData.stockId)) {
      const schedule = [];
      const mCount = Number(formData.months) || 6;
      const startDate = Date.now();

      for (let i = 1; i <= mCount; i++) {
        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + i);
        schedule.push({
          installmentNumber: i,
          dueDate: dueDate.getTime(),
          amountDue: monthlyQist,
          amountPaid: 0,
          paidDate: null,
          status: 'unpaid',
          receiptNumber: null,
        });
      }

      addPlan({
        customerId: newCust.id,
        customerName: newCust.name,
        customerPhone: newCust.phone,
        stockId: formData.stockId || null,
        mobileTitle: formData.mobileTitle || 'Smartphone',
        ramRom: formData.ramRom,
        color: formData.color,
        imei: formData.imei1 || '',
        imei2: formData.imei2 || '',
        boxSerial: formData.boxSerial || '',
        mobilePrice: Number(formData.mobilePrice),
        downPayment: Number(formData.downPayment),
        financedPrincipal,
        markupPercent: Number(formData.markupPercent),
        totalMarkup,
        totalPayable,
        monthlyInstallment: monthlyQist,
        months: mCount,
        partnerId: formData.partnerId,
        agentId: formData.agentId !== 'direct' ? formData.agentId : null,
        agentName: selectedAgent ? selectedAgent.name : 'Direct',
        agentCommissionAmount,
        startDate,
        schedule,
      });

      showToast(`Grahak ${newCust.name} aur Mobile Installment Plan kamyabi se ban gaya!`);
    }

    setIsModalOpen(false);
  };

  // Submit Edit Customer
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editFormData || !editFormData.name.trim() || !editFormData.phone.trim()) {
      showToast('Naam aur phone number zaroori hai!', 'danger');
      return;
    }

    const updatedAgent = agents.find((a) => a.id === editFormData.referredByAgentId);

    updateCustomer(
      editFormData.id,
      {
        name: editFormData.name.trim(),
        fatherName: editFormData.fatherName.trim(),
        phone: editFormData.phone.trim(),
        cnic: editFormData.cnic.trim(),
        address: editFormData.address.trim(),
        permanentAddress: editFormData.permanentAddress.trim(),
        occupation: editFormData.occupation.trim(),
        monthlyIncome: editFormData.monthlyIncome,
        referredByAgentId: editFormData.referredByAgentId !== 'direct' ? editFormData.referredByAgentId : null,
        referredByAgentName: updatedAgent ? updatedAgent.name : 'Direct Shop Customer',
        guarantorName: editFormData.guarantorName.trim(),
        guarantorPhone: editFormData.guarantorPhone.trim(),
        guarantorCnic: editFormData.guarantorCnic.trim(),
        guarantorAddress: editFormData.guarantorAddress.trim(),
        guarantorRelation: editFormData.guarantorRelation.trim(),
        guarantor2Name: editFormData.guarantor2Name.trim(),
        guarantor2Phone: editFormData.guarantor2Phone.trim(),
      },
      {
        mobileTitle: editFormData.mobileTitle.trim(),
        ramRom: editFormData.ramRom.trim(),
        color: editFormData.color.trim(),
        imei: editFormData.imei1.trim(),
        imei2: editFormData.imei2.trim(),
        boxSerial: editFormData.boxSerial.trim(),
        agentId: editFormData.referredByAgentId !== 'direct' ? editFormData.referredByAgentId : null,
        agentName: updatedAgent ? updatedAgent.name : 'Direct',
      }
    );

    setIsEditModalOpen(false);
  };

  const toggleKhataMode = () => {
    const nextMode = isLiveKhata ? 'demo' : 'live';
    setSettings((prev) => ({ ...prev, khataMode: nextMode }));
    showToast(
      nextMode === 'live'
        ? '🟢 Real Live Khata Active! (Aapka Asal Dukan Ka Khata)'
        : '🧪 Demo Mode Active!',
      'info'
    );
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.cnic && c.cnic.includes(searchQuery)) ||
      (c.referredByAgentName && c.referredByAgentName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <>
      <Header
        title="Customers & Installment Khata"
        subtitle="Grahak, Record Edit, Reseller Selection, Dual IMEI Scanner, aur Schedule."
      />

      <main className="app-content">
        {/* Khata Mode & Actions Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            background: 'var(--surface)',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 20px',
            marginBottom: 20,
            boxShadow: 'var(--shadow-xs)',
            flexWrap: 'wrap',
          }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 'var(--radius-sm)',
                background: isLiveKhata ? 'var(--success-light)' : 'var(--primary-light)',
                color: isLiveKhata ? 'var(--success)' : 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isLiveKhata ? <Sparkles size={22} /> : <Layers size={22} />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 style={{ fontSize: 15, fontWeight: 800 }}>
                  {isLiveKhata ? '🟢 Asal Live Dukaan Khata (Real Mode)' : '🧪 Demo / Testing Mode'}
                </h3>
                <span className={`badge ${isLiveKhata ? 'badge-green' : 'badge-blue'}`}>
                  {isLiveKhata ? 'REAL WORK' : 'TESTING'}
                </span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {isLiveKhata
                  ? 'Aapka asal dukan ka record chal raha hai.'
                  : 'Yeh testing data hai. Asal kaam shuru karne ke liye Live Khata switch karein.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {customers.length > 0 && (
              <button
                onClick={() =>
                  askConfirm({
                    title: 'Tamam Khata Saaf (Clear) Karein?',
                    message: 'Kya aap tamam customers aur plans ko hata kar bilkul saaf (khali) khata shuru karna chahte hain?',
                    onConfirm: clearAllCustomersAndPlans,
                  })
                }
                className="btn btn-secondary btn-sm text-danger"
                title="Tamam Data Saaf Karein"
              >
                <Eraser size={14} />
                <span>Saaf Khata Shuru Karein</span>
              </button>
            )}

            <button onClick={toggleKhataMode} className="btn btn-secondary btn-sm">
              <RefreshCw size={13} />
              <span>{isLiveKhata ? 'Demo Mode' : 'Switch To Live Real Khata'}</span>
            </button>

            <button onClick={openAddModal} className="btn btn-primary btn-sm">
              <UserPlus size={15} />
              <span>+ Naya Grahak & Phone Khata</span>
            </button>
          </div>
        </div>

        {/* Customer Search & List Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Users size={18} color="var(--primary)" />
              <span>Kul Grahak List ({customers.length})</span>
            </div>

            <div className="input-with-icon" style={{ maxWidth: 320, width: '100%' }}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Grahak, Agent, ya Phone likhein..."
                className="form-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="card-body">
            {filteredCustomers.length === 0 ? (
              <div className="empty-state">
                <Users size={40} />
                <h3>Koi Grahak Nahi Hai</h3>
                <p>Naya customer shamil karne ke liye upar "+ Naya Grahak & Phone Khata" button dabayein.</p>
                <button onClick={openAddModal} className="btn btn-primary btn-sm">
                  <UserPlus size={14} />
                  <span>Naya Customer Shamil Karein</span>
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Grahak (Customer)</th>
                      <th>Sales Agent / Reseller</th>
                      <th>Deliver Shuda Phone & Dual IMEI</th>
                      <th>Zamanat-dar (Guarantor)</th>
                      <th>Installment Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((cust) => {
                      const custPlans = plans.filter((p) => p.customerId === cust.id);
                      const activePlan = custPlans[0];
                      const matchedAgent = agents.find((a) => a.id === cust.referredByAgentId || a.id === activePlan?.agentId);

                      return (
                        <tr key={cust.id}>
                          <td>
                            <div className="font-bold" style={{ fontSize: 13.5 }}>
                              {cust.name}
                            </div>
                            <div
                              className="flex items-center gap-1"
                              style={{ fontSize: 12, color: 'var(--whatsapp)', marginTop: 2 }}
                            >
                              <Phone size={12} />
                              <span>{cust.phone}</span>
                            </div>
                          </td>

                          {/* Agent Badge */}
                          <td>
                            {matchedAgent ? (
                              <div>
                                <span className="badge badge-blue flex items-center gap-1">
                                  <UserCheck size={12} />
                                  <span>{matchedAgent.name}</span>
                                </span>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                                  Comm: {matchedAgent.commissionPercent}% ({formatPKR(activePlan?.agentCommissionAmount || 0)})
                                </div>
                              </div>
                            ) : (
                              <span className="badge badge-gray">Direct Shop (Khud Aya)</span>
                            )}
                          </td>

                          <td>
                            {activePlan ? (
                              <div>
                                <div className="font-bold" style={{ fontSize: 12.5, color: 'var(--primary)' }}>
                                  {activePlan.mobileTitle}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                  IMEI 1: {activePlan.imei || 'N/A'}
                                </div>
                                {activePlan.imei2 && (
                                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                    IMEI 2: {activePlan.imei2}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="badge badge-gray">No Active Phone</span>
                            )}
                          </td>

                          <td>
                            {cust.guarantorName ? (
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 600 }}>{cust.guarantorName}</div>
                                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                  {cust.guarantorPhone || 'No phone'}
                                </div>
                              </div>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>N/A</span>
                            )}
                          </td>

                          <td>
                            {activePlan ? (
                              <span className="badge badge-green flex items-center gap-1">
                                <CheckCircle size={12} />
                                <span>{activePlan.monthlyInstallment} Rs / Mo</span>
                              </span>
                            ) : (
                              <span className="badge badge-yellow">Profile Only</span>
                            )}
                          </td>

                          <td>
                            <div className="flex items-center gap-2">
                              {/* View Profile */}
                              <button
                                onClick={() => setSelectedCustomer(cust)}
                                className="btn btn-secondary btn-icon btn-sm"
                                title="Mukammal Profile Dekhein"
                              >
                                <Eye size={14} />
                              </button>

                              {/* Edit Customer Button */}
                              <button
                                onClick={() => handleOpenEdit(cust)}
                                className="btn btn-primary btn-icon btn-sm"
                                title="Grahak Record Edit Karein"
                              >
                                <Edit size={14} />
                              </button>

                              {/* Send WhatsApp Login */}
                              <button
                                onClick={() =>
                                  sendLoginCredentialsViaWhatsApp({
                                    phone: cust.phone,
                                    name: cust.name,
                                    role: 'Customer',
                                    username: cust.username || cust.phone,
                                    password: cust.password || '123456',
                                  })
                                }
                                className="btn btn-whatsapp btn-icon btn-sm"
                                title="WhatsApp Par Login Bhein"
                              >
                                <Send size={13} />
                              </button>

                              {/* Delete Customer */}
                              <button
                                onClick={() =>
                                  askConfirm({
                                    title: 'Customer Delete Karein?',
                                    message: `Kya aap ${cust.name} aur iske tamam installment plans ko delete karna chahte hain?`,
                                    onConfirm: () => deleteCustomer(cust.id),
                                  })
                                }
                                className="btn btn-secondary btn-icon btn-sm text-danger"
                                title="Delete Karein"
                              >
                                <Trash2 size={14} />
                              </button>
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

      {/* =========================================================
          EDIT CUSTOMER & PHONE RECORD MODAL
          ========================================================= */}
      {isEditModalOpen && editFormData && (
        <div className="modal-backdrop" onClick={() => setIsEditModalOpen(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 720 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title">
                <Edit size={18} color="var(--primary)" />
                <span>Grahak Record Edit Karein: {editFormData.name}</span>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="btn btn-secondary btn-icon btn-sm"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="modal-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
                <h4 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10, color: 'var(--primary)' }}>
                  1. Grahak Ki Maloomat (Customer Info):
                </h4>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      Grahak Ka Naam <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={editFormData.name}
                      onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Walad / Cast (Father Name):</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.fatherName}
                      onChange={(e) => setEditFormData({ ...editFormData, fatherName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      WhatsApp / Phone Number <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">CNIC Number:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.cnic}
                      onChange={(e) => setEditFormData({ ...editFormData, cnic: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Mojooda Pata (Current Address):</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.address}
                      onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Mustaqil Pata (Permanent Address):</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.permanentAddress}
                      onChange={(e) => setEditFormData({ ...editFormData, permanentAddress: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row mb-3">
                  <div className="form-group mb-0">
                    <label className="form-label">Karobar / Mulazmat (Occupation):</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.occupation}
                      onChange={(e) => setEditFormData({ ...editFormData, occupation: e.target.value })}
                    />
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label">Sales Agent / Reseller (Kis Ne Bejha):</label>
                    <select
                      className="form-select font-bold"
                      value={editFormData.referredByAgentId}
                      onChange={(e) => setEditFormData({ ...editFormData, referredByAgentId: e.target.value })}
                    >
                      <option value="direct">Direct Shop (Khud Aya)</option>
                      {agents.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          👤 {ag.name} ({ag.commissionPercent || 2}% Comm)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Delivered Phone & Dual IMEI Section */}
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    border: '1.5px dashed var(--border-strong)',
                    borderRadius: 'var(--radius-md)',
                    padding: 16,
                    marginBottom: 16,
                  }}
                >
                  <div className="font-bold text-primary mb-2" style={{ fontSize: 13.5 }}>
                    📱 2. Deliver Shuda Phone & Dual IMEI Record:
                  </div>

                  <div className="form-row mb-2">
                    <div className="form-group mb-0">
                      <label className="form-label">Phone Model:</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editFormData.mobileTitle}
                        onChange={(e) => setEditFormData({ ...editFormData, mobileTitle: e.target.value })}
                      />
                    </div>

                    <div className="form-group mb-0">
                      <label className="form-label">RAM / Memory & Color:</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editFormData.ramRom}
                        onChange={(e) => setEditFormData({ ...editFormData, ramRom: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group mb-0">
                      <label className="form-label">IMEI 1 (Primary):</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="form-input"
                          style={{ fontFamily: 'monospace', fontWeight: 600 }}
                          value={editFormData.imei1}
                          onChange={(e) => setEditFormData({ ...editFormData, imei1: e.target.value })}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScannerField('IMEI 1');
                            setScannerMode('edit');
                            setScannerOpen(true);
                          }}
                          className="btn btn-primary btn-sm flex-shrink-0"
                        >
                          <Camera size={13} />
                          <span>Scan</span>
                        </button>
                      </div>
                    </div>

                    <div className="form-group mb-0">
                      <label className="form-label">IMEI 2 (Secondary):</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="form-input"
                          style={{ fontFamily: 'monospace', fontWeight: 600 }}
                          value={editFormData.imei2}
                          onChange={(e) => setEditFormData({ ...editFormData, imei2: e.target.value })}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScannerField('IMEI 2');
                            setScannerMode('edit');
                            setScannerOpen(true);
                          }}
                          className="btn btn-secondary btn-sm flex-shrink-0"
                        >
                          <Camera size={13} />
                          <span>Scan</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Guarantor Section */}
                <h4 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10, color: 'var(--primary)' }}>
                  3. Zamanat-dar (Guarantor) Ki Maloomat:
                </h4>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Zamanat-dar Ka Naam:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.guarantorName}
                      onChange={(e) => setEditFormData({ ...editFormData, guarantorName: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Zamanat-dar Phone:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.guarantorPhone}
                      onChange={(e) => setEditFormData({ ...editFormData, guarantorPhone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group mb-0">
                    <label className="form-label">Zamanat-dar CNIC:</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.guarantorCnic}
                      onChange={(e) => setEditFormData({ ...editFormData, guarantorCnic: e.target.value })}
                    />
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label">Rishta (Relationship):</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editFormData.guarantorRelation}
                      onChange={(e) => setEditFormData({ ...editFormData, guarantorRelation: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn btn-secondary btn-sm"
                >
                  <span>Cancel / Band Karein</span>
                </button>
                <button type="submit" className="btn btn-success btn-sm">
                  <Save size={14} />
                  <span>Update & Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4-Step Add Customer Onboarding Wizard */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 740 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title">
                <UserPlus size={20} color="var(--primary)" />
                <span>Naya Grahak & Mobile Delivery Form</span>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="btn btn-secondary btn-icon btn-sm"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '16px 24px 0 24px' }}>
              <div className="stepper-header">
                <div className={`step-node ${currentStep >= 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}>
                  <div className="step-bubble">1</div>
                  <span className="step-title">Grahak Info</span>
                </div>
                <div className={`step-node ${currentStep >= 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}>
                  <div className="step-bubble">2</div>
                  <span className="step-title">Phone & Dual IMEI</span>
                </div>
                <div className={`step-node ${currentStep >= 3 ? 'active' : ''} ${currentStep > 3 ? 'completed' : ''}`}>
                  <div className="step-bubble">3</div>
                  <span className="step-title">Qist & Agent</span>
                </div>
                <div className={`step-node ${currentStep >= 4 ? 'active' : ''}`}>
                  <div className="step-bubble">4</div>
                  <span className="step-title">Zamanat-dar</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {currentStep === 1 && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--primary)' }}>
                      Step 1: Grahak (Customer) Ki Bunyadi Maloomat
                    </h4>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">
                          Grahak Ka Poora Naam <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Muhammad Tariq"
                          className="form-input"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Walad / Cast (Father Name)</label>
                        <input
                          type="text"
                          placeholder="e.g. Mehmood Akhtar"
                          className="form-input"
                          value={formData.fatherName}
                          onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">
                          WhatsApp / Mobile Number <span className="req">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="+923001234567"
                          className="form-input"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">CNIC Number (Shanakhti Card)</label>
                        <input
                          type="text"
                          placeholder="42101-1234567-1"
                          className="form-input"
                          value={formData.cnic}
                          onChange={(e) => setFormData({ ...formData, cnic: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Mojooda Ghar Ka Pata (Current Address)</label>
                      <input
                        type="text"
                        placeholder="House #, Street, Area, City"
                        className="form-input"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Karobar / Mulazmat (Occupation)</label>
                        <input
                          type="text"
                          placeholder="e.g. Govt Job, Dukandar, Driver"
                          className="form-input"
                          value={formData.occupation}
                          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Mahana Andan (Monthly Income)</label>
                        <input
                          type="number"
                          placeholder="Rs. 50,000"
                          className="form-input"
                          value={formData.monthlyIncome}
                          onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--primary)' }}>
                      Step 2: Phone Delivery & Dual IMEI Scanner (Barcode)
                    </h4>

                    <div className="form-group">
                      <label className="form-label">Mobile Stock Se Chunein (Ya Naya Likhin):</label>
                      <select
                        className="form-select"
                        value={formData.stockId}
                        onChange={(e) => handleStockSelect(e.target.value)}
                      >
                        <option value="">-- Direct Naya Phone Likhein --</option>
                        {stock.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.brand} {item.modelName} ({item.ramRom || 'Std'}) - Available: {item.quantity} - Rs. {formatPKR(item.installmentBasePrice || item.cashPrice)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Phone Model & Brand:</label>
                        <input
                          type="text"
                          placeholder="e.g. Samsung Galaxy A15"
                          className="form-input"
                          value={formData.mobileTitle}
                          onChange={(e) => setFormData({ ...formData, mobileTitle: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">RAM / Memory & Color:</label>
                        <input
                          type="text"
                          placeholder="8GB/256GB - Blue"
                          className="form-input"
                          value={formData.ramRom}
                          onChange={(e) => setFormData({ ...formData, ramRom: e.target.value })}
                        />
                      </div>
                    </div>

                    <div
                      style={{
                        background: 'var(--surface-alt)',
                        border: '1.5px dashed var(--border-strong)',
                        borderRadius: 'var(--radius-md)',
                        padding: 16,
                        marginTop: 10,
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-bold text-primary" style={{ fontSize: 13.5 }}>
                          📱 Dual IMEI Numbers (Box Barcode)
                        </div>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Phone box ka barcode camera se direct scan karein
                        </span>
                      </div>

                      <div className="form-group mb-2">
                        <label className="form-label">IMEI 1 (Primary):</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. 864201049281720"
                            className="form-input"
                            style={{ fontFamily: 'monospace', fontWeight: 600 }}
                            value={formData.imei1}
                            onChange={(e) => setFormData({ ...formData, imei1: e.target.value })}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setActiveScannerField('IMEI 1');
                              setScannerMode('add');
                              setScannerOpen(true);
                            }}
                            className="btn btn-primary btn-sm flex-shrink-0"
                            title="Camera Se Scan Karein"
                          >
                            <Camera size={14} />
                            <span>Scan IMEI 1</span>
                          </button>
                        </div>
                      </div>

                      <div className="form-group mb-2">
                        <label className="form-label">IMEI 2 (Secondary):</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="e.g. 864201049281721"
                            className="form-input"
                            style={{ fontFamily: 'monospace', fontWeight: 600 }}
                            value={formData.imei2}
                            onChange={(e) => setFormData({ ...formData, imei2: e.target.value })}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setActiveScannerField('IMEI 2');
                              setScannerMode('add');
                              setScannerOpen(true);
                            }}
                            className="btn btn-secondary btn-sm flex-shrink-0"
                            title="Camera Se Scan Karein"
                          >
                            <Camera size={14} />
                            <span>Scan IMEI 2</span>
                          </button>
                        </div>
                      </div>

                      <div className="form-group mb-0">
                        <label className="form-label">Dabba Serial No / Remarks:</label>
                        <input
                          type="text"
                          placeholder="Box Serial # or specific remarks"
                          className="form-input"
                          value={formData.boxSerial}
                          onChange={(e) => setFormData({ ...formData, boxSerial: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--primary)' }}>
                      Step 3: Qist Ka Hisab & Reseller / Sales Agent (Kahan Se Aya)
                    </h4>

                    <div
                      style={{
                        background: 'var(--surface-alt)',
                        border: '1.5px solid var(--primary-light)',
                        borderRadius: 'var(--radius-md)',
                        padding: 16,
                        marginBottom: 16,
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <label className="form-label mb-0 flex items-center gap-2">
                          <UserCheck size={16} color="var(--primary)" />
                          <span className="font-bold text-primary">Sales Agent / Reseller (Kis Ne Bejha):</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowNewAgentInput(!showNewAgentInput)}
                          className="btn btn-secondary btn-sm"
                          style={{ fontSize: 11.5 }}
                        >
                          {showNewAgentInput ? 'Cancel' : '+ Naya Reseller Likhein'}
                        </button>
                      </div>

                      {!showNewAgentInput ? (
                        <div className="form-group mb-0">
                          <select
                            className="form-select font-bold"
                            value={formData.agentId}
                            onChange={(e) => setFormData({ ...formData, agentId: e.target.value })}
                          >
                            <option value="direct">Direct Shop Customer (Khud Dukaan Par Aya - Koi Agent Nahi)</option>
                            {agents.map((ag) => (
                              <option key={ag.id} value={ag.id}>
                                👤 {ag.name} ({ag.phone}) — Commission: {ag.commissionPercent || 2}%
                              </option>
                            ))}
                          </select>

                          {selectedAgent && (
                            <div
                              className="flex items-center justify-between mt-2"
                              style={{
                                background: 'var(--surface)',
                                padding: '8px 12px',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: 12,
                              }}
                            >
                              <span>
                                Agent Commission ({selectedAgent.commissionPercent}%):
                              </span>
                              <strong style={{ color: 'var(--primary)' }}>
                                {formatPKR(agentCommissionAmount)}
                              </strong>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          style={{
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            padding: 12,
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          <div className="form-row mb-2">
                            <div className="form-group mb-0">
                              <label className="form-label" style={{ fontSize: 11.5 }}>Reseller Ka Naam:</label>
                              <input
                                type="text"
                                placeholder="e.g. Asad Bhai Mobile Shop"
                                className="form-input form-input-sm"
                                value={quickAgentName}
                                onChange={(e) => setQuickAgentName(e.target.value)}
                              />
                            </div>
                            <div className="form-group mb-0">
                              <label className="form-label" style={{ fontSize: 11.5 }}>Phone Number:</label>
                              <input
                                type="text"
                                placeholder="+923..."
                                className="form-input form-input-sm"
                                value={quickAgentPhone}
                                onChange={(e) => setQuickAgentPhone(e.target.value)}
                              />
                            </div>
                            <div className="form-group mb-0">
                              <label className="form-label" style={{ fontSize: 11.5 }}>Commission (%):</label>
                              <input
                                type="number"
                                placeholder="2%"
                                className="form-input form-input-sm"
                                value={quickAgentCommission}
                                onChange={(e) => setQuickAgentCommission(e.target.value)}
                              />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleQuickAddAgent}
                            className="btn btn-primary btn-sm w-full"
                          >
                            <span>Save & Select Reseller</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Kul Qimat (Mobile Total Price Rs.):</label>
                        <input
                          type="number"
                          className="form-input font-bold"
                          value={formData.mobilePrice}
                          onChange={(e) => setFormData({ ...formData, mobilePrice: Number(e.target.value) })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Advance / Down Payment (Rs.):</label>
                        <input
                          type="number"
                          className="form-input font-bold"
                          value={formData.downPayment}
                          onChange={(e) => setFormData({ ...formData, downPayment: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Muddath (1 Se 12 Mahinay):</label>
                        <select
                          className="form-select font-bold"
                          value={formData.months}
                          onChange={(e) => setFormData({ ...formData, months: Number(e.target.value) })}
                        >
                          <option value="1">1 Mahina (30 Din)</option>
                          <option value="2">2 Mahinay</option>
                          <option value="3">3 Mahinay</option>
                          <option value="4">4 Mahinay</option>
                          <option value="5">5 Mahinay</option>
                          <option value="6">6 Mahinay (Standard)</option>
                          <option value="7">7 Mahinay</option>
                          <option value="8">8 Mahinay</option>
                          <option value="9">9 Mahinay</option>
                          <option value="10">10 Mahinay</option>
                          <option value="11">11 Mahinay</option>
                          <option value="12">12 Mahinay (1 Saal)</option>
                          <option value="18">18 Mahinay (1.5 Saal)</option>
                          <option value="24">24 Mahinay (2 Saal)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Munafa / Markup (% Salana):</label>
                        <input
                          type="number"
                          className="form-input font-bold"
                          placeholder="e.g. 40%"
                          value={formData.markupPercent}
                          onChange={(e) => setFormData({ ...formData, markupPercent: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    {/* Transparent Calculation Breakdown Card */}
                    <div
                      style={{
                        background: 'var(--surface-alt)',
                        border: '2px solid var(--primary)',
                        borderRadius: 'var(--radius-md)',
                        padding: 16,
                        marginTop: 12,
                      }}
                    >
                      <div className="font-bold text-primary mb-3" style={{ fontSize: 13.5, borderBottom: '1px solid var(--border)', paddingBottom: 6 }}>
                        📊 Mukammal Qist & Markup Calculation Breakdown:
                      </div>

                      <div className="flex justify-between items-center mb-2">
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Mobile Total Price:</span>
                        <strong style={{ fontSize: 13.5 }}>{formatPKR(formData.mobilePrice)}</strong>
                      </div>

                      <div className="flex justify-between items-center mb-2">
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Minus Advance (Down Payment):</span>
                        <strong style={{ fontSize: 13.5, color: 'var(--danger)' }}>- {formatPKR(formData.downPayment)}</strong>
                      </div>

                      <div className="flex justify-between items-center mb-2" style={{ background: 'var(--surface)', padding: '6px 10px', borderRadius: 'var(--radius-sm)' }}>
                        <span style={{ fontSize: 12.5, fontWeight: 600 }}>Baqi Asal Raqam (Financed Principal):</span>
                        <strong style={{ fontSize: 14 }}>{formatPKR(financedPrincipal)}</strong>
                      </div>

                      <div className="flex justify-between items-center mb-2" style={{ background: 'var(--surface)', padding: '6px 10px', borderRadius: 'var(--radius-sm)' }}>
                        <div>
                          <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--success)' }}>
                            Kul Markup ({formData.markupPercent}% for {formData.months} Months):
                          </span>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            Formula: ({formatPKR(financedPrincipal)} × {formData.markupPercent}% × {formData.months}/12)
                          </div>
                        </div>
                        <strong style={{ fontSize: 14, color: 'var(--success)' }}>+ {formatPKR(totalMarkup)}</strong>
                      </div>

                      <div className="flex justify-between items-center mb-2">
                        <span style={{ fontSize: 13, color: 'var(--text-main)', fontWeight: 700 }}>Kul Adaigi (Total Payable):</span>
                        <strong style={{ fontSize: 15.5, color: 'var(--text-main)' }}>{formatPKR(totalPayable)}</strong>
                      </div>

                      <div
                        className="flex justify-between items-center"
                        style={{
                          borderTop: '1.5px dashed var(--border-strong)',
                          paddingTop: 10,
                          marginTop: 8,
                        }}
                      >
                        <div>
                          <span className="font-bold" style={{ fontSize: 13.5, color: 'var(--primary)' }}>
                            Mahana Qist ({formData.months} Mahinay):
                          </span>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {formatPKR(totalPayable)} ÷ {formData.months} Mahinay
                          </div>
                        </div>
                        <span
                          className="badge badge-green"
                          style={{ fontSize: 17, fontWeight: 800, padding: '6px 16px' }}
                        >
                          {formatPKR(monthlyQist)} / Mo
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14, color: 'var(--primary)' }}>
                      Step 4: Zamanat-dar (Guarantor) Ki Maloomat
                    </h4>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Zamanat-dar Ka Naam:</label>
                        <input
                          type="text"
                          placeholder="e.g. Kamran Ali"
                          className="form-input"
                          value={formData.guarantorName}
                          onChange={(e) => setFormData({ ...formData, guarantorName: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Zamanat-dar Phone:</label>
                        <input
                          type="text"
                          placeholder="+923001234567"
                          className="form-input"
                          value={formData.guarantorPhone}
                          onChange={(e) => setFormData({ ...formData, guarantorPhone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Zamanat-dar CNIC:</label>
                        <input
                          type="text"
                          placeholder="42101-9988776-3"
                          className="form-input"
                          value={formData.guarantorCnic}
                          onChange={(e) => setFormData({ ...formData, guarantorCnic: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Grahak Se Rishta (Relation):</label>
                        <input
                          type="text"
                          placeholder="Bhai, Dost, Walid, Ristedar"
                          className="form-input"
                          value={formData.guarantorRelation}
                          onChange={(e) => setFormData({ ...formData, guarantorRelation: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Zamanat-dar Ka Pata (Address):</label>
                      <input
                        type="text"
                        placeholder="House #, Street, Area"
                        className="form-input"
                        value={formData.guarantorAddress}
                        onChange={(e) => setFormData({ ...formData, guarantorAddress: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev - 1)}
                    className="btn btn-secondary btn-sm"
                  >
                    <ArrowLeft size={14} />
                    <span>Peechay</span>
                  </button>
                )}

                {currentStep < 4 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    className="btn btn-primary btn-sm"
                  >
                    <span>Agay Barhein</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button type="submit" className="btn btn-success btn-sm">
                    <Save size={14} />
                    <span>Save & Generate Installment Plan</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Camera Scanner Modal */}
      <ImeiScannerModal
        isOpen={scannerOpen}
        targetField={activeScannerField}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* Customer Profile Drawer */}
      {selectedCustomer && (
        <div className="modal-backdrop" onClick={() => setSelectedCustomer(null)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 520 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div className="modal-title">
                <Users size={18} color="var(--primary)" />
                <span>Grahak Profile: {selectedCustomer.name}</span>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="btn btn-secondary btn-icon btn-sm"
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              <div className="receipt-box" style={{ padding: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, textAlign: 'center', marginBottom: 12 }}>
                  {selectedCustomer.name}
                </h3>
                <div className="receipt-row">
                  <span>Phone:</span>
                  <strong>{selectedCustomer.phone}</strong>
                </div>
                <div className="receipt-row">
                  <span>CNIC:</span>
                  <strong>{selectedCustomer.cnic || 'N/A'}</strong>
                </div>
                <div className="receipt-row">
                  <span>Sales Agent / Reseller:</span>
                  <strong>{selectedCustomer.referredByAgentName || 'Direct Shop'}</strong>
                </div>
                <div className="receipt-row">
                  <span>Address:</span>
                  <span>{selectedCustomer.address || 'N/A'}</span>
                </div>
                <div className="receipt-row">
                  <span>Guarantor:</span>
                  <strong>{selectedCustomer.guarantorName || 'N/A'}</strong>
                </div>
                <div className="receipt-row">
                  <span>Guarantor Phone:</span>
                  <strong>{selectedCustomer.guarantorPhone || 'N/A'}</strong>
                </div>

                <div
                  style={{
                    background: 'var(--surface-alt)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    marginTop: 10,
                    fontSize: 12,
                  }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span>Portal Login:</span>
                    <strong>{selectedCustomer.username || selectedCustomer.phone}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Password:</span>
                    <strong>{selectedCustomer.password || '123456'}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                onClick={() =>
                  sendLoginCredentialsViaWhatsApp({
                    phone: selectedCustomer.phone,
                    name: selectedCustomer.name,
                    role: 'Customer',
                    username: selectedCustomer.username || selectedCustomer.phone,
                    password: selectedCustomer.password || '123456',
                  })
                }
                className="btn btn-whatsapp btn-sm"
              >
                <Send size={13} />
                <span>WhatsApp Par Login Credentials Bhein</span>
              </button>
              <button onClick={() => setSelectedCustomer(null)} className="btn btn-secondary btn-sm">
                <span>Band Karein</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
