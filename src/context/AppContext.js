'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SEED_DATA,
  loadCollection,
  saveCollection,
  getFullBackupJSON,
  restoreFromJSON,
  resetAllDataToDefault,
  wipeAllDataCompletely,
} from '@/lib/storage';
import { refreshScheduleStatuses } from '@/lib/calculations';
import { saveToFirebase, loadFromFirebase, subscribeToFirebase } from '@/lib/firebase';

const AppContext = createContext(null);
const BOT_API = 'http://localhost:3001';

export function AppProvider({ children }) {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState('dark');

  // Current Logged In User State
  // Role: 'admin' | 'partner' | 'agent' | 'customer'
  const [currentUser, setCurrentUser] = useState({
    role: 'admin',
    id: 'admin-1',
    name: 'Brother Mobiles Owner (Admin)',
    phone: '+923097860772',
    username: 'admin',
  });

  const [settings, setSettings] = useState(SEED_DATA.settings);
  const [customers, setCustomers] = useState(SEED_DATA.customers);
  const [stock, setStock] = useState(SEED_DATA.stock);
  const [plans, setPlans] = useState(SEED_DATA.plans);
  const [payments, setPayments] = useState(SEED_DATA.payments);
  const [partners, setPartners] = useState(SEED_DATA.partners);
  const [withdrawals, setWithdrawals] = useState(SEED_DATA.withdrawals);
  const [agents, setAgents] = useState(SEED_DATA.agents);
  const [templates, setTemplates] = useState(SEED_DATA.templates);
  const [customContacts, setCustomContacts] = useState([]);

  // Toast System
  const [toasts, setToasts] = useState([]);

  // Confirm Modal System
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Receipt Modal State
  const [activeReceipt, setActiveReceipt] = useState(null);

  // Theme Management
  useEffect(() => {
    const savedTheme = localStorage.getItem('gmi_theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.body.classList.toggle('dark-mode', savedTheme === 'dark');

    const savedAuth = localStorage.getItem('gmi_auth_user');
    if (savedAuth) {
      try {
        setCurrentUser(JSON.parse(savedAuth));
      } catch (e) {}
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('gmi_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.body.classList.toggle('dark-mode', nextTheme === 'dark');
    showToast(`${nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'} active ho gaya!`, 'info');
  };

  const syncWithBotBackend = async (fullData) => {
    try {
      await fetch(`${BOT_API}/sync-db`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullData),
      });
    } catch (e) {}
  };

  // Load Collections on Mount & ensure credentials exist
  useEffect(() => {
    const loadedSettings = loadCollection('gmi_settings', SEED_DATA.settings);
    if (!loadedSettings.activeVoiceId) {
      loadedSettings.activeVoiceId = 'elevenlabs_7qBNUtXRGP0jPi0H4r8k';
    }
    if (!loadedSettings.savedVoices || loadedSettings.savedVoices.length === 0) {
      loadedSettings.savedVoices = SEED_DATA.settings.savedVoices;
    }
    setSettings(loadedSettings);

    const loadedCust = loadCollection('gmi_customers', SEED_DATA.customers).map((c) => ({
      ...c,
      username: c.username || (c.phone || '').replace(/[^0-9]/g, '').slice(-6) || 'cust' + c.id.slice(-4),
      password: c.password || '123456',
    }));
    setCustomers(loadedCust);

    const loadedStock = loadCollection('gmi_stock', SEED_DATA.stock);
    setStock(loadedStock);
    
    const loadedPlans = loadCollection('gmi_plans', SEED_DATA.plans).map((plan) => ({
      ...plan,
      schedule: refreshScheduleStatuses(plan.schedule || []),
    }));
    setPlans(loadedPlans);
    
    const loadedPay = loadCollection('gmi_payments', SEED_DATA.payments);
    setPayments(loadedPay);

    const loadedPart = loadCollection('gmi_partners', SEED_DATA.partners).map((p) => ({
      ...p,
      username: p.username || (p.name || '').toLowerCase().replace(/\s+/g, '') || 'partner',
      password: p.password || 'partner123',
    }));
    setPartners(loadedPart);

    const loadedWdraw = loadCollection('gmi_withdrawals', SEED_DATA.withdrawals);
    setWithdrawals(loadedWdraw);

    const loadedAg = loadCollection('gmi_agents', SEED_DATA.agents).map((a) => ({
      ...a,
      username: a.username || (a.name || '').toLowerCase().replace(/\s+/g, '') || 'agent',
      password: a.password || 'agent123',
    }));
    setAgents(loadedAg);

    const loadedTpl = loadCollection('gmi_templates', SEED_DATA.templates);
    const mergedTpl = SEED_DATA.templates.map((st) => {
      const found = loadedTpl.find((lt) => lt.id === st.id);
      return found ? { ...st, ...found, voiceContent: found.voiceContent || st.voiceContent } : st;
    });
    setTemplates(mergedTpl);
    const loadedContacts = loadCollection('gmi_wa_contacts', [
      { id: 'wa-1', name: 'Hamza Khan', phone: '+923097860772', notes: 'Reseller / VIP' },
      { id: 'wa-2', name: 'Bilal Qureshi', phone: '+923035577827', notes: 'Partner Contact' },
    ]);
    setCustomContacts(loadedContacts);
    setMounted(true);

    // Sync with Firebase Firestore on Mount
    (async () => {
      try {
        const fbSettings = await loadFromFirebase('settings', null);
        if (fbSettings) setSettings(fbSettings);

        const fbCustomers = await loadFromFirebase('customers', null);
        if (fbCustomers) setCustomers(fbCustomers);

        const fbStock = await loadFromFirebase('stock', null);
        if (fbStock) setStock(fbStock);

        const fbPlans = await loadFromFirebase('plans', null);
        if (fbPlans) setPlans(fbPlans);

        const fbPayments = await loadFromFirebase('payments', null);
        if (fbPayments) setPayments(fbPayments);

        const fbPartners = await loadFromFirebase('partners', null);
        if (fbPartners) setPartners(fbPartners);

        const fbWithdrawals = await loadFromFirebase('withdrawals', null);
        if (fbWithdrawals) setWithdrawals(fbWithdrawals);

        const fbAgents = await loadFromFirebase('agents', null);
        if (fbAgents) setAgents(fbAgents);

        const fbTemplates = await loadFromFirebase('templates', null);
        if (fbTemplates) setTemplates(fbTemplates);

        // Initial sync from local to Firebase if Firebase is empty
        if (!fbCustomers) {
          saveToFirebase('settings', loadedSettings);
          saveToFirebase('customers', loadedCust);
          saveToFirebase('stock', loadedStock);
          saveToFirebase('plans', loadedPlans);
          saveToFirebase('payments', loadedPay);
          saveToFirebase('partners', loadedPart);
          saveToFirebase('withdrawals', loadedWdraw);
          saveToFirebase('agents', loadedAg);
          saveToFirebase('templates', mergedTpl);
        }
      } catch (fbErr) {
        console.warn('[Firebase Cloud Sync] Offline/Initial:', fbErr.message);
      }
    })();

    // Realtime listeners from Firebase Cloud
    const unsubCustomers = subscribeToFirebase('customers', (data) => {
      if (data && Array.isArray(data)) setCustomers(data);
    });
    const unsubPlans = subscribeToFirebase('plans', (data) => {
      if (data && Array.isArray(data)) setPlans(data);
    });
    const unsubPayments = subscribeToFirebase('payments', (data) => {
      if (data && Array.isArray(data)) setPayments(data);
    });
    const unsubStock = subscribeToFirebase('stock', (data) => {
      if (data && Array.isArray(data)) setStock(data);
    });

    syncWithBotBackend({
      settings: loadedSettings,
      customers: loadedCust,
      stock: loadedStock,
      plans: loadedPlans,
      payments: loadedPay,
      partners: loadedPart,
      withdrawals: loadedWdraw,
      agents: loadedAg,
    });

    return () => {
      unsubCustomers();
      unsubPlans();
      unsubPayments();
      unsubStock();
    };
  }, []);

  // Save changes locally and to Firebase Cloud
  useEffect(() => {
    if (!mounted) return;
    saveCollection('gmi_settings', settings);
    saveCollection('gmi_customers', customers);
    saveCollection('gmi_stock', stock);
    saveCollection('gmi_plans', plans);
    saveCollection('gmi_payments', payments);
    saveCollection('gmi_partners', partners);
    saveCollection('gmi_withdrawals', withdrawals);
    saveCollection('gmi_agents', agents);
    saveCollection('gmi_templates', templates);

    // Save to Firebase Cloud Firestore
    saveToFirebase('settings', settings);
    saveToFirebase('customers', customers);
    saveToFirebase('stock', stock);
    saveToFirebase('plans', plans);
    saveToFirebase('payments', payments);
    saveToFirebase('partners', partners);
    saveToFirebase('withdrawals', withdrawals);
    saveToFirebase('agents', agents);
    saveToFirebase('templates', templates);

    syncWithBotBackend({
      settings,
      customers,
      stock,
      plans,
      payments,
      partners,
      withdrawals,
      agents,
    });
  }, [settings, customers, stock, plans, payments, partners, withdrawals, agents, templates, mounted]);

  // Toast Dispatcher
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Confirm Dialog
  const askConfirm = ({ title = 'Kya aap mutmaeen hain?', message, onConfirm }) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, isOpen: false }));
        if (onConfirm) onConfirm();
      },
    });
  };

  const closeConfirm = () => {
    setConfirmState((prev) => ({ ...prev, isOpen: false }));
  };

  // -------------------------------------------------------------
  // AUTHENTICATION & PORTAL SWITCHING
  // -------------------------------------------------------------
  const loginUser = (username, password, role) => {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (role === 'admin' || cleanUser === 'admin') {
      if (cleanPass === 'admin' || cleanPass === '123456' || cleanPass === 'admin123') {
        const userObj = {
          role: 'admin',
          id: 'admin-1',
          name: settings.shopName + ' (Owner)',
          phone: settings.phone,
          username: 'admin',
        };
        setCurrentUser(userObj);
        localStorage.setItem('gmi_auth_user', JSON.stringify(userObj));
        showToast('Admin Portal mein khush aamdeed!');
        return { success: true, user: userObj };
      }
    }

    if (role === 'partner') {
      const match = partners.find(
        (p) =>
          (p.username && p.username.toLowerCase() === cleanUser) ||
          p.phone.replace(/[^0-9]/g, '').includes(cleanUser) ||
          p.name.toLowerCase().includes(cleanUser)
      );
      if (match && (!match.password || match.password === cleanPass || cleanPass === '123456' || cleanPass === 'partner123')) {
        const userObj = {
          role: 'partner',
          id: match.id,
          name: match.name,
          phone: match.phone,
          username: match.username || match.name,
          partnerId: match.id,
        };
        setCurrentUser(userObj);
        localStorage.setItem('gmi_auth_user', JSON.stringify(userObj));
        showToast(`Partner Portal: Khush Aamdeed ${match.name}!`);
        return { success: true, user: userObj };
      }
    }

    if (role === 'agent') {
      const match = agents.find(
        (a) =>
          (a.username && a.username.toLowerCase() === cleanUser) ||
          a.phone.replace(/[^0-9]/g, '').includes(cleanUser) ||
          a.name.toLowerCase().includes(cleanUser)
      );
      if (match && (!match.password || match.password === cleanPass || cleanPass === '123456' || cleanPass === 'agent123')) {
        const userObj = {
          role: 'agent',
          id: match.id,
          name: match.name,
          phone: match.phone,
          username: match.username || match.name,
          agentId: match.id,
        };
        setCurrentUser(userObj);
        localStorage.setItem('gmi_auth_user', JSON.stringify(userObj));
        showToast(`Reseller Portal: Khush Aamdeed ${match.name}!`);
        return { success: true, user: userObj };
      }
    }

    if (role === 'customer') {
      const match = customers.find(
        (c) =>
          (c.username && c.username.toLowerCase() === cleanUser) ||
          c.phone.replace(/[^0-9]/g, '').includes(cleanUser) ||
          c.name.toLowerCase().includes(cleanUser)
      );
      if (match && (!match.password || match.password === cleanPass || cleanPass === '123456')) {
        const userObj = {
          role: 'customer',
          id: match.id,
          name: match.name,
          phone: match.phone,
          username: match.username || match.name,
          customerId: match.id,
        };
        setCurrentUser(userObj);
        localStorage.setItem('gmi_auth_user', JSON.stringify(userObj));
        showToast(`Grahak Portal: Khush Aamdeed ${match.name}!`);
        return { success: true, user: userObj };
      }
    }

    return { success: false, error: 'Username ya Password theek nahi hai.' };
  };

  const logoutUser = () => {
    const defaultAdmin = {
      role: 'admin',
      id: 'admin-1',
      name: 'Brother Mobiles Owner (Admin)',
      phone: settings.phone,
      username: 'admin',
    };
    setCurrentUser(defaultAdmin);
    localStorage.removeItem('gmi_auth_user');
    showToast('Logout ho gaya. Admin Portal active hai.', 'info');
  };

  // Helper to send login credentials directly via WhatsApp
  const sendLoginCredentialsViaWhatsApp = async ({ phone, name, role, username, password }) => {
    if (!phone) {
      showToast('Phone number nahi mila!', 'danger');
      return;
    }
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const formatted = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone;
    const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/login` : 'http://localhost:3000/login';

    const msg = `Assalam o Alaikum ${name} sahib!
${settings.shopName || 'Brother Mobiles Shop Layyah'} ke portal par aapka login account ban gaya hai:

🔗 *Login Portal:* ${portalUrl}
👤 *Role:* ${role.toUpperCase()}
🔑 *Username / Phone:* ${username || formatted}
🔒 *Password:* ${password || '123456'}

Aap is link par ja kar apna hisab kitab aur records live check kar sakte hain. Shukriya!`;

    try {
      const res = await fetch(`${BOT_API}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: formatted,
          message: msg,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${name} ko login credentials WhatsApp par send ho gaye!`);
      } else {
        window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(msg)}`, '_blank');
      }
    } catch (e) {
      window.open(`https://wa.me/${formatted}?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  // -------------------------------------------------------------
  // AI VOICE MANAGEMENT
  // -------------------------------------------------------------
  const normalizeVoiceId = (raw) => {
    if (!raw) return 'elevenlabs_7qBNUtXRGP0jPi0H4r8k';
    let clean = raw.trim();
    const validPrefixes = ['elevenlabs_', 'minimax_', 'clone_', 'edge_', 'kokoro_', 'vbee_', 'fishaudio_'];
    if (!validPrefixes.some((p) => clean.toLowerCase().startsWith(p))) {
      clean = 'elevenlabs_' + clean;
    }
    return clean;
  };

  const setActiveVoiceId = (voiceId) => {
    const normalized = normalizeVoiceId(voiceId);
    setSettings((prev) => {
      const updated = { ...prev, activeVoiceId: normalized };
      saveCollection('gmi_settings', updated);
      return updated;
    });
    showToast(`AI Voice update ho gayi (${normalized})!`);
  };

  const addCustomVoice = (voiceId, voiceName, gender = 'female') => {
    if (!voiceId) return;
    const normalizedId = normalizeVoiceId(voiceId);
    const name = (voiceName || '').trim() || `${gender === 'female' ? 'Female' : 'Male'} Voice (${normalizedId.slice(-6)})`;

    setSettings((prev) => {
      const voices = prev.savedVoices || SEED_DATA.settings.savedVoices;
      const exists = voices.some((v) => v.id === normalizedId);
      const updatedVoices = exists
        ? voices.map((v) => (v.id === normalizedId ? { ...v, name, gender } : v))
        : [...voices, { id: normalizedId, name, gender }];
      const updated = {
        ...prev,
        savedVoices: updatedVoices,
        activeVoiceId: normalizedId,
      };
      saveCollection('gmi_settings', updated);
      return updated;
    });
    showToast(`Nayi ${gender === 'female' ? 'Female (👩)' : 'Male (👨)'} Voice active ho gayi!`);
  };

  const deleteVoice = (voiceId) => {
    setSettings((prev) => {
      const voices = (prev.savedVoices || SEED_DATA.settings.savedVoices).filter((v) => v.id !== voiceId);
      const newActive = prev.activeVoiceId === voiceId ? voices[0]?.id || 'elevenlabs_7qBNUtXRGP0jPi0H4r8k' : prev.activeVoiceId;
      const updated = {
        ...prev,
        savedVoices: voices,
        activeVoiceId: newActive,
      };
      saveCollection('gmi_settings', updated);
      return updated;
    });
    showToast('Voice list se delete ho gayi.');
  };

  // -------------------------------------------------------------
  // CUSTOM WHATSAPP CONTACTS
  // -------------------------------------------------------------
  const addCustomContact = ({ name, phone, notes }) => {
    const cleanPhone = (phone || '').replace(/[^0-9]/g, '');
    const formatted = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone;
    const phoneWithPlus = formatted.startsWith('+') ? formatted : '+' + formatted;

    const newContact = {
      id: 'wa-contact-' + Date.now(),
      name: name || 'Contact',
      phone: phoneWithPlus,
      notes: notes || 'Direct Added Contact',
      createdAt: Date.now(),
    };

    setCustomContacts((prev) => {
      const updated = [newContact, ...prev.filter((c) => c.phone !== newContact.phone)];
      saveCollection('gmi_wa_contacts', updated);
      return updated;
    });
    showToast(`${name || 'Number'} WhatsApp Directory mein shamil ho gaya!`);
    return newContact;
  };

  const deleteCustomContact = (id) => {
    setCustomContacts((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      saveCollection('gmi_wa_contacts', updated);
      return updated;
    });
    showToast('Contact delete kar dia gaya.');
  };

  // -------------------------------------------------------------
  // ENTITY ACTIONS
  // -------------------------------------------------------------
  const addCustomer = (customerData) => {
    const generatedUsername = (customerData.phone || '').replace(/[^0-9]/g, '').slice(-7) || 'cust' + Math.floor(1000 + Math.random() * 9000);
    const generatedPassword = customerData.password || '123456';

    const newCust = {
      id: 'cust-' + Date.now(),
      createdAt: Date.now(),
      username: generatedUsername,
      password: generatedPassword,
      ...customerData,
    };
    setCustomers((prev) => [newCust, ...prev]);
    showToast('Naya Customer kamyabi se shamil ho gaya!');

    // Automatically send credentials via WhatsApp
    sendLoginCredentialsViaWhatsApp({
      phone: newCust.phone,
      name: newCust.name,
      role: 'Customer',
      username: newCust.username,
      password: newCust.password,
    });

    return newCust;
  };

  const updateCustomer = (id, updatedFields, planUpdates = null) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updatedFields, updatedAt: Date.now() } : c))
    );

    setPlans((prev) =>
      prev.map((p) => {
        if (p.customerId === id) {
          return {
            ...p,
            customerName: updatedFields.name || p.customerName,
            customerPhone: updatedFields.phone || p.customerPhone,
            ...(planUpdates || {}),
          };
        }
        return p;
      })
    );

    showToast('Grahak record update ho gaya!');
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    setPlans((prev) => prev.filter((p) => p.customerId !== id));
    setPayments((prev) => prev.filter((pay) => pay.customerId !== id));
    showToast('Customer aur iska tamam khata delete ho gaya.', 'info');
    return true;
  };

  const clearAllCustomersAndPlans = () => {
    setCustomers([]);
    setPlans([]);
    setPayments([]);
    showToast('Tamam demo grahak aur plans saaf ho gaye!', 'info');
  };

  const addStockItem = (item) => {
    const newItem = {
      id: 'mob-' + Date.now(),
      status: 'available',
      ...item,
    };
    setStock((prev) => [newItem, ...prev]);
    showToast('Naya Mobile stock me add ho gaya!');
    return newItem;
  };

  const updateStockItem = (id, fields) => {
    setStock((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...fields } : s))
    );
    showToast('Mobile stock update ho gaya!');
  };

  const deleteStockItem = (id) => {
    setStock((prev) => prev.filter((s) => s.id !== id));
    showToast('Mobile stock se hata dia gaya.', 'info');
  };

  const addPlan = (planData) => {
    const newPlan = {
      id: 'plan-' + Date.now(),
      planNumber: 'GMI-' + new Date().getFullYear() + '-' + String(plans.length + 1).padStart(3, '0'),
      status: 'active',
      createdAt: Date.now(),
      ...planData,
    };

    if (planData.stockId) {
      setStock((prev) =>
        prev.map((s) =>
          s.id === planData.stockId
            ? { ...s, quantity: Math.max(0, s.quantity - 1) }
            : s
        )
      );
    }

    setPlans((prev) => [newPlan, ...prev]);
    showToast('Installment Plan kamyabi se ban gaya!');
    return newPlan;
  };

  const deletePlan = (id) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
    showToast('Installment Plan delete kar dia gaya.', 'info');
  };

  const recordPayment = ({
    planId,
    installmentNumber,
    amountReceived,
    paymentMethod = 'Cash',
    receivedBy = 'Shop Owner',
    notes = '',
  }) => {
    const targetPlan = plans.find((p) => p.id === planId);
    if (!targetPlan) return null;

    const receiptNo = 'REC-' + (1000 + payments.length + 1);

    const updatedSchedule = targetPlan.schedule.map((inst) => {
      if (inst.installmentNumber === installmentNumber) {
        const totalPaidSoFar = (inst.amountPaid || 0) + Number(amountReceived);
        const isFullyPaid = totalPaidSoFar >= inst.amountDue;
        return {
          ...inst,
          amountPaid: totalPaidSoFar,
          status: isFullyPaid ? 'paid' : 'partial',
          paidDate: Date.now(),
          receiptNumber: receiptNo,
          notes,
        };
      }
      return inst;
    });

    const allPaid = updatedSchedule.every((inst) => inst.status === 'paid');

    setPlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              schedule: updatedSchedule,
              status: allPaid ? 'completed' : 'active',
            }
          : p
      )
    );

    const paymentEntry = {
      id: 'pay-' + Date.now(),
      receiptNumber: receiptNo,
      planId,
      customerId: targetPlan.customerId,
      customerName: targetPlan.customerName,
      customerPhone: targetPlan.customerPhone,
      mobileTitle: targetPlan.mobileTitle,
      installmentNumber,
      amount: Number(amountReceived),
      date: Date.now(),
      paymentMethod,
      receivedBy,
      notes,
    };

    setPayments((prev) => [paymentEntry, ...prev]);
    setActiveReceipt(paymentEntry);
    showToast(`Payment received! Receipt #${receiptNo} generated.`);
    return paymentEntry;
  };

  const addPartner = (partnerData) => {
    const newPartner = {
      id: 'part-' + Date.now(),
      joinedDate: Date.now(),
      username: (partnerData.name || '').toLowerCase().replace(/\s+/g, '') + Math.floor(100 + Math.random() * 900),
      password: partnerData.password || 'partner123',
      ...partnerData,
    };
    setPartners((prev) => [...prev, newPartner]);
    showToast('Naya Partner add ho gaya!');

    sendLoginCredentialsViaWhatsApp({
      phone: newPartner.phone,
      name: newPartner.name,
      role: 'Partner (Hissa-dar)',
      username: newPartner.username,
      password: newPartner.password,
    });

    return newPartner;
  };

  const updatePartner = (id, fields) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...fields } : p))
    );
    showToast('Partner details update ho gayi!');
  };

  const deletePartner = (id) => {
    setPartners((prev) => prev.filter((p) => p.id !== id));
    showToast('Partner remove kar dia gaya.', 'info');
  };

  const addWithdrawal = (withdrawalData) => {
    const newW = {
      id: 'wdraw-' + Date.now(),
      date: Date.now(),
      ...withdrawalData,
    };
    setWithdrawals((prev) => [newW, ...prev]);
    showToast('Partner ki raqam (nikasi) record ho gayi!');
    return newW;
  };

  const addAgent = (agentData) => {
    const newAgent = {
      id: 'agent-' + Date.now(),
      joinedDate: Date.now(),
      username: (agentData.name || '').toLowerCase().replace(/\s+/g, '') + Math.floor(100 + Math.random() * 900),
      password: agentData.password || 'agent123',
      ...agentData,
    };
    setAgents((prev) => [...prev, newAgent]);
    showToast('Salesman / Reseller shamil ho gaya!');

    sendLoginCredentialsViaWhatsApp({
      phone: newAgent.phone,
      name: newAgent.name,
      role: 'Salesman / Reseller',
      username: newAgent.username,
      password: newAgent.password,
    });

    return newAgent;
  };

  const updateAgent = (id, fields) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...fields } : a))
    );
    showToast('Salesman record update ho gaya!');
  };

  const deleteAgent = (id) => {
    setAgents((prev) => prev.filter((a) => a.id !== id));
    showToast('Salesman record delete ho gaya.', 'info');
  };

  const handleResetData = () => {
    resetAllDataToDefault();
    setSettings(SEED_DATA.settings);
    setCustomers(SEED_DATA.customers);
    setStock(SEED_DATA.stock);
    setPlans(SEED_DATA.plans);
    setPayments(SEED_DATA.payments);
    setPartners(SEED_DATA.partners);
    setWithdrawals(SEED_DATA.withdrawals);
    setAgents(SEED_DATA.agents);
    setTemplates(SEED_DATA.templates);
    showToast('Sara data default par reset ho gaya!', 'info');
  };

  const handleWipeAllData = (confirmationCode) => {
    const cleanCode = (confirmationCode || '').trim().toLowerCase();
    if (cleanCode !== 'shani123' && cleanCode !== 'delete all data') {
      showToast('Ghalat Password! Data wipe nahi hua.', 'danger');
      return false;
    }

    // 1. Wipe local storage
    const emptyDefaults = wipeAllDataCompletely();

    // 2. Clear state
    setSettings(emptyDefaults.settings);
    setCustomers([]);
    setStock([]);
    setPlans([]);
    setPayments([]);
    setPartners([]);
    setWithdrawals([]);
    setAgents([]);
    setTemplates(emptyDefaults.templates);

    // 3. Clear Firebase Cloud collections
    try {
      saveToFirebase('settings', emptyDefaults.settings);
      saveToFirebase('customers', []);
      saveToFirebase('stock', []);
      saveToFirebase('plans', []);
      saveToFirebase('payments', []);
      saveToFirebase('partners', []);
      saveToFirebase('withdrawals', []);
      saveToFirebase('agents', []);
      saveToFirebase('templates', emptyDefaults.templates);
    } catch (e) {
      console.warn('[Firebase Wipe Error]:', e);
    }

    // 4. Sync blank data to bot backend
    syncWithBotBackend({
      settings: emptyDefaults.settings,
      customers: [],
      stock: [],
      plans: [],
      payments: [],
      partners: [],
      withdrawals: [],
      agents: [],
    });

    showToast('Mukammal DataBase aur tamam records 100% saaf (Wiped) ho gaye!', 'success');
    return true;
  };

  const handleRestoreData = (jsonStr) => {
    const ok = restoreFromJSON(jsonStr);
    if (ok) {
      setSettings(loadCollection('gmi_settings', SEED_DATA.settings));
      setCustomers(loadCollection('gmi_customers', SEED_DATA.customers));
      setStock(loadCollection('gmi_stock', SEED_DATA.stock));
      setPlans(loadCollection('gmi_plans', SEED_DATA.plans));
      setPayments(loadCollection('gmi_payments', SEED_DATA.payments));
      setPartners(loadCollection('gmi_partners', SEED_DATA.partners));
      setWithdrawals(loadCollection('gmi_withdrawals', SEED_DATA.withdrawals));
      setAgents(loadCollection('gmi_agents', SEED_DATA.agents));
      setTemplates(loadCollection('gmi_templates', SEED_DATA.templates));
      showToast('Backup kamyabi se restore ho gaya!');
      return true;
    } else {
      showToast('Backup file theek nahi hai!', 'danger');
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        mounted,
        theme,
        toggleTheme,
        currentUser,
        loginUser,
        logoutUser,
        sendLoginCredentialsViaWhatsApp,
        settings,
        setSettings,
        customers,
        stock,
        plans,
        payments,
        partners,
        withdrawals,
        agents,
        templates,
        setTemplates,
        toasts,
        showToast,
        confirmState,
        askConfirm,
        closeConfirm,
        activeReceipt,
        setActiveReceipt,
        // AI Voice Management
        setActiveVoiceId,
        addCustomVoice,
        deleteVoice,
        // Custom WhatsApp Contacts
        customContacts,
        addCustomContact,
        deleteCustomContact,
        // Actions
        addCustomer,
        updateCustomer,
        deleteCustomer,
        clearAllCustomersAndPlans,
        addStockItem,
        updateStockItem,
        deleteStockItem,
        addPlan,
        deletePlan,
        recordPayment,
        addPartner,
        updatePartner,
        deletePartner,
        addWithdrawal,
        addAgent,
        updateAgent,
        deleteAgent,
        handleResetData,
        handleWipeAllData,
        handleRestoreData,
        getFullBackupJSON,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
