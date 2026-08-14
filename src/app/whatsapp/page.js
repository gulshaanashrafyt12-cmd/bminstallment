'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import {
  formatPKR,
  formatDate,
  getCleanMobileName,
  formatPriceForVoice,
  formatDateForVoice,
  adaptVoiceTextForGender,
} from '@/lib/calculations';
import {
  MessageSquare,
  Send,
  Radio,
  QrCode,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  FileText,
  Clock,
  Sparkles,
  Layers,
  Settings,
  Bot,
  Zap,
  Power,
  ShieldCheck,
  Smartphone,
  Mic,
  Volume2,
  Play,
  Edit,
  Save,
  Check,
  Plus,
  Trash2,
  CheckSquare,
  UserPlus,
  Users,
  PhoneCall,
  X,
  UserCheck,
} from 'lucide-react';

const BOT_API = 'http://localhost:3001';

export default function WhatsAppHubPage() {
  const {
    templates,
    setTemplates,
    settings,
    setSettings,
    plans,
    customers,
    showToast,
    setActiveVoiceId,
    addCustomVoice,
    deleteVoice,
  } = useApp();

  const [botStatus, setBotStatus] = useState('initializing'); // 'initializing' | 'qr_ready' | 'connected' | 'disconnected'
  const [qrCodeUrl, setQrCodeUrl] = useState(null);
  const [connectedNumber, setConnectedNumber] = useState(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || 'tpl-due-soon');
  const [templateEditMode, setTemplateEditMode] = useState('voice'); // 'voice' | 'text'
  const [targetGroup, setTargetGroup] = useState('overdue');
  const [isSending, setIsSending] = useState(false);

  // ElevenLabs Voice Studio State
  const [testVoiceAudioUrl, setTestVoiceAudioUrl] = useState(null);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);

  // Add Custom Voice Form State
  const [isAddingVoice, setIsAddingVoice] = useState(false);
  const [newVoiceId, setNewVoiceId] = useState('');
  const [newVoiceName, setNewVoiceName] = useState('');
  const [newVoiceGender, setNewVoiceGender] = useState('female'); // 'female' | 'male'

  // Manual Number Adder in Reminders Table State
  const [isAddingManualNumber, setIsAddingManualNumber] = useState(false);
  const [manualForm, setManualForm] = useState({
    name: '',
    phone: '',
    mobileTitle: 'Vivo Y28',
    amountDue: '3800',
  });
  const [manualRecipients, setManualRecipients] = useState([]);

  // Load manual recipients from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gmi_wa_manual_recipients');
      if (saved) {
        setManualRecipients(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const saveManualRecipients = (newList) => {
    setManualRecipients(newList);
    try {
      localStorage.setItem('gmi_wa_manual_recipients', JSON.stringify(newList));
    } catch (e) {}
  };

  const handleAddManualRecipientSubmit = (e) => {
    e.preventDefault();
    if (!manualForm.phone.trim()) {
      showToast('Phone number zaroori hai!', 'danger');
      return;
    }
    const cleanPhone = manualForm.phone.replace(/[^0-9]/g, '');
    const formattedPhone = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone;
    const phoneWithPlus = formattedPhone.startsWith('+') ? formattedPhone : '+' + formattedPhone;

    const newEntry = {
      id: 'manual-' + Date.now(),
      customer: {
        id: 'cust-man-' + Date.now(),
        name: manualForm.name.trim() || 'Customer',
        phone: phoneWithPlus,
      },
      plan: {
        id: 'plan-man-' + Date.now(),
        mobileTitle: manualForm.mobileTitle.trim() || 'Vivo Y28',
      },
      installment: {
        id: 'inst-man-' + Date.now(),
        installmentNumber: 1,
        amountDue: Number(manualForm.amountDue) || 3800,
        dueDate: Date.now(),
        status: 'overdue',
      },
      isManual: true,
    };

    const updated = [newEntry, ...manualRecipients];
    saveManualRecipients(updated);
    setManualForm({ name: '', phone: '', mobileTitle: 'Vivo Y28', amountDue: '3800' });
    setIsAddingManualNumber(false);
    showToast(`${newEntry.customer.name} reminder table mein shamil ho gaya!`);
  };

  const handleDeleteManualRecipient = (id) => {
    const updated = manualRecipients.filter((m) => m.id !== id);
    saveManualRecipients(updated);
    showToast('Number table se hata dia gaya.');
  };

  const activeTpl = templates.find((t) => t.id === selectedTemplateId) || templates[0];
  const activeVoice = settings?.activeVoiceId || 'elevenlabs_7qBNUtXRGP0jPi0H4r8k';
  const savedVoices = settings?.savedVoices || [
    { id: 'elevenlabs_7qBNUtXRGP0jPi0H4r8k', name: 'Urdu Natural Male (Bhai Voice - Default)', gender: 'male', isDefault: true },
    { id: 'elevenlabs_hpp4J3VqNfWAUOO0d1Us', name: 'Urdu Polite Male (Warm Voice)', gender: 'male' },
    { id: 'elevenlabs_TX3LPaxmHKxFdv7VOQHJ', name: 'Urdu Professional Announcer', gender: 'male' },
    { id: 'elevenlabs_21m00Tcm4TlvDq8ikWAM', name: 'Urdu Female Natural (Baji / Assistant Voice)', gender: 'female' },
    { id: 'elevenlabs_EXAVITQu4vr4xnSDxMaL', name: 'Urdu Female Polite (Customer Care)', gender: 'female' },
  ];

  const activeVoiceObj = savedVoices.find((v) => v.id === activeVoice) || savedVoices[0];
  const isFemaleVoice = activeVoiceObj?.gender === 'female';

  // Poll Bot Status
  const fetchStatus = async () => {
    try {
      const res = await fetch(`${BOT_API}/status`);
      if (res.ok) {
        const data = await res.json();
        setBotStatus(data.status);
        setQrCodeUrl(data.qrDataUrl);
        setConnectedNumber(data.connectedNumber);
      } else {
        setBotStatus('disconnected');
      }
    } catch (e) {
      setBotStatus('disconnected');
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${BOT_API}/logout`, { method: 'POST' });
      showToast('WhatsApp disconnect kar dia gaya hai.', 'info');
      fetchStatus();
    } catch (e) {
      showToast('Error during logout', 'danger');
    }
  };

  const parseMessage = (content, customer, plan, installment, isForVoice = false) => {
    if (!content) return '';
    const cleanMobile = getCleanMobileName(plan?.mobileTitle || 'Vivo Y28');
    const amountStr = isForVoice
      ? formatPriceForVoice(installment?.amountDue || 3800)
      : formatPKR(installment?.amountDue || 3800);
    const dateStr = isForVoice
      ? formatDateForVoice(installment?.dueDate || Date.now())
      : formatDate(installment?.dueDate || Date.now());
    const shopName = settings?.shopName || 'Brother Mobiles Shop Layyah';

    let parsed = content
      .replace(/{customer_name}/g, customer?.name || 'Customer')
      .replace(/{amount}/g, amountStr)
      .replace(/{due_date}/g, dateStr)
      .replace(/{shop_name}/g, shopName)
      .replace(/{shop_phone}/g, settings?.phone || '+923097860772')
      .replace(/{mobile_name}/g, cleanMobile)
      .replace(/{receipt_no}/g, installment?.receiptNumber || 'REC-1002')
      .replace(/{remaining_balance}/g, isForVoice ? '24000 roopay' : formatPKR(24000));

    if (isForVoice) {
      parsed = adaptVoiceTextForGender(parsed, isFemaleVoice ? 'female' : 'male');
    }
    return parsed;
  };

  // Test ElevenLabs AI Voice Note Synthesis with currently selected/active voice
  const handleGenerateTestVoice = async (textToSpeak, specificVoiceId) => {
    let rawText = textToSpeak || parseMessage(activeTpl?.voiceContent || activeTpl?.content, customers[0], plans[0], plans[0]?.schedule[0], true);
    if (!rawText.trim()) return;

    rawText = adaptVoiceTextForGender(rawText, isFemaleVoice ? 'female' : 'male');

    setIsGeneratingVoice(true);
    showToast(`${isFemaleVoice ? '👩 Female' : '👨 Male'} Voice Note generate ho rahi hai...`, 'info');

    try {
      const res = await fetch(`${BOT_API}/generate-voice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: rawText.trim(),
          voiceId: specificVoiceId || activeVoice,
        }),
      });
      const data = await res.json();
      if (data.success && data.audioUrl) {
        setTestVoiceAudioUrl(data.audioUrl);
        showToast('Natural Urdu Voice Note tayyar hai! Neechay suniye.');
      } else {
        showToast('Voice Error: ' + (data.error || 'Failed'), 'danger');
      }
    } catch (e) {
      showToast('Error: ' + e.message, 'danger');
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  const handleAddNewVoiceSubmit = (e) => {
    e.preventDefault();
    if (!newVoiceId.trim()) return;
    addCustomVoice(newVoiceId.trim(), newVoiceName.trim(), newVoiceGender);
    setNewVoiceId('');
    setNewVoiceName('');
    setIsAddingVoice(false);
  };

  // Quick converter button for script
  const handleConvertScriptGender = (targetGender) => {
    const currentText = activeTpl?.voiceContent || '';
    const converted = adaptVoiceTextForGender(currentText, targetGender);
    setTemplates((prev) =>
      prev.map((t) => (t.id === selectedTemplateId ? { ...t, voiceContent: converted } : t))
    );
    showToast(`Script ko ${targetGender === 'female' ? 'Female (Rahi Hoon)' : 'Male (Raha Hoon)'} lehjay mein tabdeel kar dia gaya!`);
  };

  // Send Single Direct Automated Reminder
  const handleAutoSend = async (customer, plan, installment, withVoice = true) => {
    if (botStatus !== 'connected') {
      showToast('Pehle apna WhatsApp QR Code se connect karein!', 'warning');
      return;
    }

    const msg = parseMessage(activeTpl?.content, customer, plan, installment, false);
    const spoken = parseMessage(activeTpl?.voiceContent || activeTpl?.content, customer, plan, installment, true);

    setIsSending(true);
    showToast(`${customer.name} ko message ${withVoice ? `+ ${isFemaleVoice ? 'Female' : 'Male'} Voice Note` : ''} send ho raha hai...`, 'info');

    try {
      const res = await fetch(`${BOT_API}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: customer.phone,
          message: msg,
          sendVoice: withVoice,
          voiceText: spoken,
          voiceId: activeVoice,
        }),
      });
      const result = await res.json();
      if (result.success) {
        showToast(`✅ ${customer.name} ko WhatsApp reminder ${withVoice ? '+ Voice Note' : ''} send ho gaya!`);
      } else {
        showToast(`Error: ${result.error}`, 'danger');
      }
    } catch (e) {
      showToast('Error sending message: ' + e.message, 'danger');
    } finally {
      setIsSending(false);
    }
  };

  // Automated Send to ALL filtered customers
  const handleAutoSendAll = async () => {
    if (botStatus !== 'connected') {
      showToast('Pehle apna WhatsApp QR Code se connect karein!', 'warning');
      return;
    }

    if (recipients.length === 0) return;
    setIsSending(true);
    showToast(`Tamam ${recipients.length} customers ko automated messages aur Voice Notes send ho rahe hain...`, 'info');

    for (let i = 0; i < recipients.length; i++) {
      const r = recipients[i];
      const msg = parseMessage(activeTpl?.content, r.customer, r.plan, r.installment, false);
      const spoken = parseMessage(activeTpl?.voiceContent || activeTpl?.content, r.customer, r.plan, r.installment, true);

      try {
        await fetch(`${BOT_API}/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: r.customer.phone,
            message: msg,
            sendVoice: true,
            voiceText: spoken,
            voiceId: activeVoice,
          }),
        });
      } catch (e) {
        console.error('Error in batch send:', e);
      }
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    setIsSending(false);
    showToast('Tamam customers ko WhatsApp reminders aur AI Voice Notes deliver ho gaye! ✅');
  };

  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEnd = new Date().setHours(23, 59, 59, 999);

  const getTargetRecipients = () => {
    const list = [...manualRecipients]; // Include all custom added numbers

    plans.forEach((plan) => {
      const cust = customers.find((c) => c.id === plan.customerId);
      if (!cust) return;

      (plan.schedule || []).forEach((item) => {
        if (targetGroup === 'overdue') {
          if (item.status === 'overdue' || (item.dueDate < now && item.status !== 'paid')) {
            list.push({ customer: cust, plan, installment: item });
          }
        } else if (targetGroup === 'dueToday') {
          if (item.dueDate >= todayStart && item.dueDate <= todayEnd && item.status !== 'paid') {
            list.push({ customer: cust, plan, installment: item });
          }
        } else {
          if (item.status !== 'paid') {
            list.push({ customer: cust, plan, installment: item });
          }
        }
      });
    });
    return list;
  };

  const recipients = getTargetRecipients();

  return (
    <>
      <Header
        title="WhatsApp Hub & AI Voice Studio"
        subtitle="Multi-Device connection, Male/Female voice switcher, natural Urdu voice templates, aur auto-sender."
      />

      <main className="app-content">
        {/* Connection Bar & Voice Manager */}
        <div className="card mb-3">
          <div className="card-header">
            <div className="card-title">
              <Bot size={20} color="var(--whatsapp)" />
              <span>WhatsApp Multi-Device Connection & AI Voice Control</span>
            </div>
            {botStatus === 'connected' ? (
              <span className="badge badge-green flex items-center gap-1">
                <Radio size={12} color="var(--success)" className="animate-pulse" />
                <span>ONLINE: +{connectedNumber || 'Linked'}</span>
              </span>
            ) : (
              <span className="badge badge-yellow flex items-center gap-1">
                <RefreshCw size={12} className="animate-spin" />
                <span>QR Code Ready For Scan</span>
              </span>
            )}
          </div>

          <div className="card-body">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: 24,
                alignItems: 'start',
              }}
            >
              {/* QR Code / Connection Box */}
              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1.5px dashed var(--border-strong)',
                  borderRadius: 'var(--radius-md)',
                  padding: 20,
                  textAlign: 'center',
                }}
              >
                {botStatus === 'connected' ? (
                  <div>
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        background: 'var(--whatsapp-light)',
                        color: 'var(--whatsapp)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 12px',
                      }}
                    >
                      <CheckCircle size={36} />
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 800 }}>WhatsApp Linked & Active!</h3>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                      Dukaan Number: <strong>+{connectedNumber}</strong>
                    </p>

                    <button onClick={handleLogout} className="btn btn-danger btn-sm mt-3">
                      <Power size={13} />
                      <span>Disconnect / Logout</span>
                    </button>
                  </div>
                ) : qrCodeUrl ? (
                  <div>
                    <img
                      src={qrCodeUrl}
                      alt="WhatsApp QR Code"
                      style={{
                        width: 190,
                        height: 190,
                        margin: '0 auto',
                        borderRadius: 'var(--radius-sm)',
                        display: 'block',
                        background: '#fff',
                        padding: 8,
                      }}
                    />
                    <h4 style={{ fontSize: 13.5, fontWeight: 700, marginTop: 12 }}>
                      WhatsApp Se Scan Karein
                    </h4>
                    <p style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      WhatsApp kholein → Linked Devices → Link a Device par scan karein.
                    </p>
                  </div>
                ) : (
                  <div>
                    <RefreshCw size={32} className="animate-spin text-muted" style={{ margin: '0 auto 10px' }} />
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Connecting WhatsApp engine...</p>
                  </div>
                )}
              </div>

              {/* DYNAMIC VOICE ID MANAGER CARD */}
              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1.5px solid var(--primary-light)',
                  borderRadius: 'var(--radius-md)',
                  padding: 18,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-primary flex items-center gap-1.5" style={{ fontSize: 14 }}>
                    <Mic size={18} />
                    <span>🎙️ AI Voice ID & Gender Switcher</span>
                  </div>
                  <span className={`badge ${isFemaleVoice ? 'badge-purple' : 'badge-green'} font-bold`}>
                    {isFemaleVoice ? '👩 FEMALE VOICE' : '👨 MALE VOICE'}
                  </span>
                </div>

                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Male ya Female voice chunein. Template script automatically <strong>{isFemaleVoice ? '"baat kar rahi hoon"' : '"baat kar raha hoon"'}</strong> ke mutabiq adapt ho jayega.
                </p>

                {/* Voice Selection Dropdown */}
                <div className="form-group mb-2">
                  <label className="form-label" style={{ fontSize: 12 }}>
                    Chuni Hui Active Voice:
                  </label>
                  <select
                    className="form-select font-bold"
                    value={activeVoice}
                    onChange={(e) => setActiveVoiceId(e.target.value)}
                  >
                    {savedVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.gender === 'female' ? '👩 [Female] ' : '👨 [Male] '} {v.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* List of Saved Voices */}
                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 10px',
                    marginBottom: 12,
                    maxHeight: 140,
                    overflowY: 'auto',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                    SAVED VOICES (MALE / FEMALE):
                  </div>
                  {savedVoices.map((v) => {
                    const isCurrent = v.id === activeVoice;
                    return (
                      <div
                        key={v.id}
                        onClick={() => setActiveVoiceId(v.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '5px 8px',
                          borderRadius: 4,
                          marginBottom: 4,
                          cursor: 'pointer',
                          background: isCurrent ? 'var(--primary-light)' : 'transparent',
                          border: isCurrent ? '1px solid var(--primary)' : '1px solid transparent',
                        }}
                      >
                        <div style={{ fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>{v.gender === 'female' ? '👩' : '👨'}</span>
                          <span style={{ fontWeight: isCurrent ? 800 : 500 }}>
                            {v.name}
                          </span>
                          {isCurrent && (
                            <span className={`badge ${v.gender === 'female' ? 'badge-purple' : 'badge-green'}`} style={{ fontSize: 9 }}>
                              ACTIVE
                            </span>
                          )}
                        </div>

                        {!v.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteVoice(v.id);
                            }}
                            className="btn btn-secondary btn-icon btn-sm"
                            title="Delete this voice"
                            style={{ width: 22, height: 22 }}
                          >
                            <Trash2 size={11} color="var(--danger)" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add New Custom Voice Toggle */}
                {!isAddingVoice ? (
                  <button
                    type="button"
                    onClick={() => setIsAddingVoice(true)}
                    className="btn btn-secondary btn-sm mb-3 flex items-center gap-1"
                    style={{ fontSize: 11.5 }}
                  >
                    <Plus size={13} />
                    <span>+ Nayi Voice ID Add Karein (Male / Female)</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddNewVoiceSubmit}
                    style={{
                      background: 'var(--surface)',
                      border: '1.5px dashed var(--primary)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 10,
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--primary)', marginBottom: 6 }}>
                      Nayi ElevenLabs Voice ID Dalein:
                    </div>

                    <div className="flex gap-4 mb-2">
                      <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: 11.5 }}>
                        <input
                          type="radio"
                          name="voiceGender"
                          checked={newVoiceGender === 'female'}
                          onChange={() => setNewVoiceGender('female')}
                        />
                        <span>👩 Female Voice (Aurat)</span>
                      </label>

                      <label className="flex items-center gap-1 cursor-pointer" style={{ fontSize: 11.5 }}>
                        <input
                          type="radio"
                          name="voiceGender"
                          checked={newVoiceGender === 'male'}
                          onChange={() => setNewVoiceGender('male')}
                        />
                        <span>👨 Male Voice (Mard)</span>
                      </label>
                    </div>

                    <div className="form-group mb-2">
                      <input
                        type="text"
                        required
                        placeholder="Voice ID (e.g. 21m00Tcm4TlvDq8ikWAM)"
                        className="form-input form-input-sm"
                        value={newVoiceId}
                        onChange={(e) => setNewVoiceId(e.target.value)}
                      />
                    </div>
                    <div className="form-group mb-2">
                      <input
                        type="text"
                        placeholder="Voice Ka Naam (e.g. Urdu Female Baji Voice)"
                        className="form-input form-input-sm"
                        value={newVoiceName}
                        onChange={(e) => setNewVoiceName(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                        <Check size={13} />
                        <span>Save & Activate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsAddingVoice(false)}
                        className="btn btn-secondary btn-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Test Voice Note Button */}
                <button
                  onClick={() => handleGenerateTestVoice()}
                  disabled={isGeneratingVoice}
                  className="btn btn-primary btn-sm w-full font-bold"
                >
                  {isGeneratingVoice ? (
                    <>
                      <RefreshCw size={13} className="animate-spin" />
                      <span>Generating Audio with {isFemaleVoice ? 'Female (👩)' : 'Male (👨)'} Voice...</span>
                    </>
                  ) : (
                    <>
                      <Volume2 size={14} />
                      <span>🎙️ {isFemaleVoice ? 'Female (👩)' : 'Male (👨)'} Voice Ki Awaz Suniye</span>
                    </>
                  )}
                </button>

                {testVoiceAudioUrl && (
                  <div
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      padding: 10,
                      borderRadius: 'var(--radius-sm)',
                      marginTop: 12,
                    }}
                  >
                    <div className="font-bold mb-1" style={{ fontSize: 11.5, color: 'var(--success)' }}>
                      🔊 Generated {isFemaleVoice ? 'Female (👩)' : 'Male (👨)'} AI Voice Note:
                    </div>
                    <audio controls src={testVoiceAudioUrl} style={{ width: '100%', height: 32 }} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customizable Templates & Automated Dispatcher */}
        <div className="form-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))' }}>
          {/* Natural Voice & Text Template Editor */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Edit size={18} color="var(--primary)" />
                <span>Template & Natural Voice Script Editor</span>
              </div>
            </div>

            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Scenario / Template Chunein:</label>
                <select
                  className="form-select font-bold"
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Mode Switcher: Voice Script vs Text */}
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setTemplateEditMode('voice')}
                  className={`btn btn-sm ${templateEditMode === 'voice' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                >
                  <Mic size={13} />
                  <span>🎙️ AI Voice Note Script (Awaz)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTemplateEditMode('text')}
                  className={`btn btn-sm ${templateEditMode === 'text' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                >
                  <MessageSquare size={13} />
                  <span>💬 WhatsApp Text Message</span>
                </button>
              </div>

              {/* Quick Gender Grammar Adaptor Buttons */}
              {templateEditMode === 'voice' && (
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '6px 10px',
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)' }}>
                    Awaz Lehja (Gender Grammar):
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleConvertScriptGender('male')}
                      className={`btn btn-sm ${!isFemaleVoice ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ fontSize: 11, padding: '3px 8px' }}
                      title="Convert to 'baat kar raha hoon'"
                    >
                      👨 Mardana (Raha Hoon)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConvertScriptGender('female')}
                      className={`btn btn-sm ${isFemaleVoice ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ fontSize: 11, padding: '3px 8px' }}
                      title="Convert to 'baat kar rahi hoon'"
                    >
                      👩 Zenana (Rahi Hoon)
                    </button>
                  </div>
                </div>
              )}

              {templateEditMode === 'voice' ? (
                <div className="form-group">
                  <label className="form-label text-primary font-bold">
                    Natural Urdu Voice Script (Jo AI Bol Kar Sunayega):
                  </label>
                  <textarea
                    className="form-textarea"
                    rows={6}
                    style={{ lineHeight: 1.6, fontSize: 13 }}
                    value={activeTpl?.voiceContent || ''}
                    onChange={(e) => {
                      const newVoice = e.target.value;
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.id === selectedTemplateId ? { ...t, voiceContent: newVoice } : t
                        )
                      );
                    }}
                  />
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 6 }}>
                    💡 <em>Tip: Agar Female awaz select hai to AI automatically <strong>"baat kar rahi hoon"</strong> bolega.</em>
                  </div>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">
                    WhatsApp Text Message (Likhit Paigham):
                  </label>
                  <textarea
                    className="form-textarea"
                    rows={6}
                    value={activeTpl?.content || ''}
                    onChange={(e) => {
                      const newContent = e.target.value;
                      setTemplates((prev) =>
                        prev.map((t) =>
                          t.id === selectedTemplateId ? { ...t, content: newContent } : t
                        )
                      );
                    }}
                  />
                </div>
              )}

              <div
                style={{
                  background: 'var(--surface-alt)',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 11.5,
                  color: 'var(--text-muted)',
                  marginTop: 6,
                  lineHeight: 1.6,
                }}
              >
                <strong>Variables:</strong> <code>{'{customer_name}'}</code>, <code>{'{amount}'}</code>,{' '}
                <code>{'{due_date}'}</code>, <code>{'{mobile_name}'}</code>, <code>{'{shop_name}'}</code>
              </div>

              <div className="mt-3 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => handleGenerateTestVoice(activeTpl?.voiceContent)}
                  disabled={isGeneratingVoice}
                  className="btn btn-secondary btn-sm"
                >
                  <Volume2 size={13} />
                  <span>Is Script Ko Suniye</span>
                </button>

                <span className="badge badge-green flex items-center gap-1">
                  <Check size={12} />
                  <span>Auto Saved In System</span>
                </span>
              </div>
            </div>
          </div>

          {/* 🌟 AUTOMATED REMINDERS & VOICE NOTES WITH DIRECT NUMBER ADDER */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Send size={18} color="var(--whatsapp)" />
                <span>Automated Reminders & Voice Notes</span>
              </div>
              <div className="flex gap-1 flex-wrap items-center">
                <button
                  onClick={() => setTargetGroup('overdue')}
                  className={`btn btn-sm ${targetGroup === 'overdue' ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ fontSize: 11.5 }}
                >
                  Overdue ({plans.reduce((acc, p) => acc + (p.schedule || []).filter((s) => s.status === 'overdue').length, 0)})
                </button>
                <button
                  onClick={() => setTargetGroup('dueToday')}
                  className={`btn btn-sm ${targetGroup === 'dueToday' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: 11.5 }}
                >
                  Due Today
                </button>
                <button
                  onClick={() => setTargetGroup('all')}
                  className={`btn btn-sm ${targetGroup === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: 11.5 }}
                >
                  All Active
                </button>

                {/* PROMINENT BUTTON: + NAYA NUMBER ADD KAREIN */}
                <button
                  type="button"
                  onClick={() => setIsAddingManualNumber(!isAddingManualNumber)}
                  className="btn btn-whatsapp btn-sm font-bold flex items-center gap-1"
                  style={{ fontSize: 11.5, background: '#10b981', borderColor: '#10b981', color: '#fff' }}
                  title="List mein naya banda / number shamil karein"
                >
                  <Plus size={13} />
                  <span>+ Naya Number Add Karein</span>
                </button>
              </div>
            </div>

            <div className="card-body">
              {/* INLINE FORM TO ADD NEW PERSON/NUMBER DIRECTLY TO THIS TABLE */}
              {isAddingManualNumber && (
                <form
                  onSubmit={handleAddManualRecipientSubmit}
                  style={{
                    background: 'var(--surface-alt)',
                    border: '2px dashed #10b981',
                    borderRadius: 'var(--radius-sm)',
                    padding: 12,
                    marginBottom: 14,
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold flex items-center gap-1" style={{ fontSize: 12.5, color: '#10b981' }}>
                      <UserPlus size={15} />
                      <span>Table Mein Naya Number / Grahak Add Karein:</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddingManualNumber(false)}
                      className="btn btn-secondary btn-icon btn-sm"
                      style={{ width: 22, height: 22 }}
                    >
                      <X size={12} />
                    </button>
                  </div>

                  <div className="form-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
                    <div>
                      <label style={{ fontSize: 10.5, fontWeight: 700, display: 'block', marginBottom: 2 }}>
                        Naam (Name):
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Ali Raza"
                        className="form-input form-input-sm"
                        value={manualForm.name}
                        onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 10.5, fontWeight: 700, display: 'block', marginBottom: 2 }}>
                        WhatsApp Number *:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="03001234567"
                        className="form-input form-input-sm font-bold"
                        value={manualForm.phone}
                        onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 10.5, fontWeight: 700, display: 'block', marginBottom: 2 }}>
                        Mobile Name:
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Vivo Y28"
                        className="form-input form-input-sm"
                        value={manualForm.mobileTitle}
                        onChange={(e) => setManualForm({ ...manualForm, mobileTitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 10.5, fontWeight: 700, display: 'block', marginBottom: 2 }}>
                        Due Raqam (PKR):
                      </label>
                      <input
                        type="number"
                        placeholder="3800"
                        className="form-input form-input-sm font-bold"
                        value={manualForm.amountDue}
                        onChange={(e) => setManualForm({ ...manualForm, amountDue: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 mt-2">
                    <button type="submit" className="btn btn-whatsapp btn-sm font-bold" style={{ fontSize: 11.5 }}>
                      <Check size={12} />
                      <span>Shamil Karein (Add To List)</span>
                    </button>
                  </div>
                </form>
              )}

              {recipients.length > 0 && botStatus === 'connected' && (
                <div className="mb-2" style={{ textAlign: 'right' }}>
                  <button
                    onClick={handleAutoSendAll}
                    disabled={isSending}
                    className="btn btn-whatsapp btn-sm font-bold"
                  >
                    <Zap size={14} />
                    <span>Sab Ko Text + 🎙️ Voice Note Bhein ({recipients.length})</span>
                  </button>
                </div>
              )}

              {recipients.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 10px' }}>
                  <CheckCircle size={32} color="var(--success)" />
                  <h4>Koi Pending Customer Nahi Mila</h4>
                  <p>Aapke chune hue filter ke mutabiq tamam accounts clear hain.</p>
                  <button
                    type="button"
                    onClick={() => setIsAddingManualNumber(true)}
                    className="btn btn-whatsapp btn-sm mt-2 font-bold"
                  >
                    <Plus size={13} />
                    <span>+ Naya Number Shamil Karein</span>
                  </button>
                </div>
              ) : (
                <div className="table-responsive" style={{ maxHeight: 380, overflowY: 'auto' }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Mobile</th>
                        <th>Due Raqam</th>
                        <th style={{ textAlign: 'right' }}>
                          <div className="flex items-center justify-end gap-1">
                            <span>ACTION</span>
                            <button
                              type="button"
                              onClick={() => setIsAddingManualNumber(true)}
                              className="btn btn-secondary btn-icon btn-sm"
                              style={{ width: 22, height: 22, color: '#10b981' }}
                              title="Naya Number Add Karein"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recipients.map((r, i) => (
                        <tr key={i}>
                          <td>
                            <div className="flex items-center gap-1.5">
                              <strong>{r.customer.name}</strong>
                              {r.isManual && (
                                <span className="badge badge-green" style={{ fontSize: 9 }}>
                                  CUSTOM
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {r.customer.phone}
                            </div>
                          </td>
                          <td style={{ fontSize: 12 }}>{r.plan.mobileTitle}</td>
                          <td>
                            <span className="badge badge-red">
                              {formatPKR(r.installment.amountDue)}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => handleAutoSend(r.customer, r.plan, r.installment, false)}
                                disabled={isSending}
                                className="btn btn-secondary btn-icon btn-sm"
                                title="Sirf Text Reminder"
                              >
                                <Send size={12} />
                              </button>
                              <button
                                onClick={() => handleAutoSend(r.customer, r.plan, r.installment, true)}
                                disabled={isSending}
                                className="btn btn-whatsapp btn-sm font-bold"
                                title="Text + AI Voice Note"
                              >
                                <Mic size={12} />
                                <span>Voice + Text</span>
                              </button>

                              {r.isManual && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteManualRecipient(r.id)}
                                  className="btn btn-secondary btn-icon btn-sm"
                                  title="Is number ko list se delete karein"
                                  style={{ width: 28, height: 28 }}
                                >
                                  <Trash2 size={12} color="var(--danger)" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
