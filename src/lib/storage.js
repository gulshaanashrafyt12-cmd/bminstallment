// =========================================================
//  DATA STORAGE & PERSISTENCE LAYER (IndexedDB / LocalStorage)
// =========================================================

const STORAGE_KEYS = {
  SETTINGS: 'gmi_settings',
  CUSTOMERS: 'gmi_customers',
  STOCK: 'gmi_stock',
  PLANS: 'gmi_plans',
  PAYMENTS: 'gmi_payments',
  PARTNERS: 'gmi_partners',
  WITHDRAWALS: 'gmi_withdrawals',
  AGENTS: 'gmi_agents',
  TEMPLATES: 'gmi_templates',
};

// // Initial Seed Data with requested phone numbers
export const SEED_DATA = {
  settings: {
    shopName: 'Brother Mobiles Shop Layyah Installments',
    phone: '+923097860772',
    address: 'Shop # 12, Main Mobile Market, Layyah',
    currency: 'PKR',
    defaultMarkupRate: 20, // 20% annual markup
    defaultPenaltyRate: 500, // Rs. 500 per late month
    waConnected: true,
    partnerSplitMode: '50-50',
    activeVoiceId: 'elevenlabs_7qBNUtXRGP0jPi0H4r8k',
    savedVoices: [
      { id: 'elevenlabs_7qBNUtXRGP0jPi0H4r8k', name: 'Urdu Natural Male (Bhai Voice - Default)', gender: 'male', isDefault: true },
      { id: 'elevenlabs_hpp4J3VqNfWAUOO0d1Us', name: 'Urdu Polite Male (Warm Voice)', gender: 'male' },
      { id: 'elevenlabs_TX3LPaxmHKxFdv7VOQHJ', name: 'Urdu Professional Announcer', gender: 'male' },
      { id: 'elevenlabs_21m00Tcm4TlvDq8ikWAM', name: 'Urdu Female Natural (Baji / Assistant Voice)', gender: 'female' },
      { id: 'elevenlabs_EXAVITQu4vr4xnSDxMaL', name: 'Urdu Female Polite (Customer Care)', gender: 'female' },
    ],
  },
  partners: [
    {
      id: 'part-1',
      name: 'Owner (Admin)',
      phone: '+923097860772',
      cnic: '42101-1234567-1',
      investedAmount: 1500000,
      profitSharePercent: 50,
      joinedDate: Date.now() - 90 * 86400000,
    },
    {
      id: 'part-2',
      name: 'Partner',
      phone: '+923035577827',
      cnic: '42101-7654321-2',
      investedAmount: 1500000,
      profitSharePercent: 50,
      joinedDate: Date.now() - 90 * 86400000,
    },
  ],
  customers: [
    {
      id: 'cust-1',
      name: 'Tariq Mehmood',
      fatherName: 'Muhammad Mehmood',
      phone: '+923097860772',
      cnic: '32102-1234567-1',
      address: 'Ward # 4, Mohallah Eidgah, Layyah',
      occupation: 'Government Teacher',
      guarantorName: 'Zahid Hussain',
      guarantorPhone: '+923035577827',
      guarantorCnic: '32102-7654321-3',
      guarantorRelation: 'Colleague',
      agentId: 'agent-1',
      joinedDate: Date.now() - 60 * 86400000,
    },
    {
      id: 'cust-2',
      name: 'Rizwan Ashraf',
      fatherName: 'Muhammad Ashraf',
      phone: '+923035577827',
      cnic: '32102-9876543-2',
      address: 'Chowk Azam Road, Layyah',
      occupation: 'Shopkeeper / Businessman',
      guarantorName: 'Kamran Ali',
      guarantorPhone: '+923097860772',
      guarantorCnic: '32102-1122334-5',
      guarantorRelation: 'Brother',
      agentId: 'agent-2',
      joinedDate: Date.now() - 40 * 86400000,
    },
    {
      id: 'cust-3',
      name: 'Shahid Nadeem',
      fatherName: 'Nadeem Akhtar',
      phone: '+923001234567',
      cnic: '32102-5566778-9',
      address: 'Near DHQ Hospital, Layyah',
      occupation: 'Private Employee',
      guarantorName: 'Muhammad Imran',
      guarantorPhone: '+923019876543',
      guarantorCnic: '32102-9988112-4',
      guarantorRelation: 'Friend',
      agentId: 'agent-1',
      joinedDate: Date.now() - 20 * 86400000,
    },
  ],
  agents: [
    {
      id: 'agent-1',
      name: 'Hamza Khan',
      phone: '+923097860772',
      cnic: '32102-9988776-5',
      commissionPercent: 2,
      joinedDate: Date.now() - 60 * 86400000,
    },
    {
      id: 'agent-2',
      name: 'Bilal Qureshi',
      phone: '+923035577827',
      cnic: '32102-5544332-1',
      commissionPercent: 2.5,
      joinedDate: Date.now() - 45 * 86400000,
    },
  ],
  stock: [
    {
      id: 'mob-1',
      brand: 'Samsung',
      modelName: 'Galaxy A15',
      ramRom: '6GB / 128GB',
      color: 'Light Blue',
      imei: '864201049281720',
      purchasePrice: 42000,
      cashPrice: 46000,
      installmentBasePrice: 48000,
      quantity: 5,
      status: 'available',
    },
    {
      id: 'mob-2',
      brand: 'Infinix',
      modelName: 'Hot 40 Pro',
      ramRom: '8GB / 256GB',
      color: 'Horizon Gold',
      imei: '864201049281999',
      purchasePrice: 38000,
      cashPrice: 41000,
      installmentBasePrice: 43000,
      quantity: 8,
      status: 'available',
    },
    {
      id: 'mob-3',
      brand: 'Vivo',
      modelName: 'Y28',
      ramRom: '8GB / 128GB',
      color: 'Agate Green',
      imei: '864201049281888',
      purchasePrice: 48000,
      cashPrice: 52000,
      installmentBasePrice: 55000,
      quantity: 6,
      status: 'available',
    },
    {
      id: 'mob-4',
      brand: 'Tecno',
      modelName: 'Spark 20 Pro',
      ramRom: '8GB / 256GB',
      color: 'Moonlit Black',
      imei: '864201049281555',
      purchasePrice: 39000,
      cashPrice: 43000,
      installmentBasePrice: 45000,
      quantity: 4,
      status: 'available',
    },
    {
      id: 'mob-5',
      brand: 'Redmi',
      modelName: 'Note 13',
      ramRom: '8GB / 128GB',
      color: 'Midnight Black',
      imei: '864201049281444',
      purchasePrice: 52000,
      cashPrice: 56000,
      installmentBasePrice: 59000,
      quantity: 3,
      status: 'available',
    },
  ],
  plans: [
    {
      id: 'plan-1001',
      planNumber: 'GMI-2026-001',
      customerId: 'cust-1',
      customerName: 'Tariq Mehmood',
      customerPhone: '+923097860772',
      mobileId: 'mob-1',
      mobileTitle: 'Samsung Galaxy A15 (6GB / 128GB)',
      imei: '864201049281720',
      productActualPrice: 48000,
      downPayment: 10000,
      financedPrincipal: 38000,
      markupRate: 20,
      durationMonths: 8,
      markupAmount: 5067,
      totalPayable: 43067,
      monthlyInstallment: 5383,
      startDate: Date.now() - 45 * 86400000,
      resellerId: 'agent-1',
      resellerName: 'Hamza Khan',
      resellerCommission: 960,
      status: 'active',
      schedule: [
        {
          installmentNumber: 1,
          dueDate: Date.now() - 15 * 86400000,
          amountDue: 5383,
          amountPaid: 5383,
          status: 'paid',
          paidDate: Date.now() - 14 * 86400000,
          receiptNumber: 'REC-1001',
        },
        {
          installmentNumber: 2,
          dueDate: Date.now() + 15 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 3,
          dueDate: Date.now() + 45 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 4,
          dueDate: Date.now() + 75 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 5,
          dueDate: Date.now() + 105 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 6,
          dueDate: Date.now() + 135 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 7,
          dueDate: Date.now() + 165 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 8,
          dueDate: Date.now() + 195 * 86400000,
          amountDue: 5383,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
      ],
    },
    {
      id: 'plan-1002',
      planNumber: 'GMI-2026-002',
      customerId: 'cust-2',
      customerName: 'Rizwan Ashraf',
      customerPhone: '+923035577827',
      mobileId: 'mob-3',
      mobileTitle: 'Vivo Y28 (8GB / 128GB)',
      imei: '864201049281888',
      productActualPrice: 55000,
      downPayment: 15000,
      financedPrincipal: 40000,
      markupRate: 20,
      durationMonths: 12,
      markupAmount: 8000,
      totalPayable: 48000,
      monthlyInstallment: 4000,
      startDate: Date.now() - 35 * 86400000,
      resellerId: 'agent-2',
      resellerName: 'Bilal Qureshi',
      resellerCommission: 1375,
      status: 'active',
      schedule: [
        {
          installmentNumber: 1,
          dueDate: Date.now() - 5 * 86400000,
          amountDue: 4000,
          amountPaid: 0,
          status: 'overdue',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 2,
          dueDate: Date.now() + 25 * 86400000,
          amountDue: 4000,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
        {
          installmentNumber: 3,
          dueDate: Date.now() + 55 * 86400000,
          amountDue: 4000,
          amountPaid: 0,
          status: 'pending',
          paidDate: null,
          receiptNumber: null,
        },
      ],
    },
  ],
  payments: [
    {
      id: 'pay-1001',
      receiptNumber: 'REC-1001',
      planId: 'plan-1001',
      customerName: 'Tariq Mehmood',
      customerPhone: '+923097860772',
      mobileTitle: 'Samsung Galaxy A15 (6GB / 128GB)',
      installmentNumber: 1,
      amount: 5383,
      date: Date.now() - 14 * 86400000,
      paymentMethod: 'Cash',
      receivedBy: 'Shop Owner',
      notes: 'Paid on time',
    },
  ],
  withdrawals: [
    {
      id: 'wd-1',
      partnerId: 'part-1',
      partnerName: 'Owner',
      amount: 25000,
      date: Date.now() - 15 * 86400000,
      reason: 'Monthly Draw',
    },
  ],
  templates: [
    {
      id: 'tpl-due-soon',
      title: '1. Due Soon (Waqt Par Reminder - Shayestagi Se)',
      content: 'Assalam o Alaikum {customer_name} bhai! Aapki {shop_name} se mobile ({mobile_name}) ki mahana qist {amount} Rs. tareekh {due_date} ko due hai. Meherbani farma kar waqt par payment ada kar dein. Shukriya! - {shop_name}',
      voiceContent: 'Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah se baat kar raha hoon, umeed hai aap khairiyat se honge. Bhai aapke mobile {mobile_name} ki is maheenay ki qist {amount} roopay ki tareekh {due_date} ko ban rahi hai. To bas choti si yaad dahani karwani thi ke waqt par dukaan par aakar ya online transfer ke zariye qist jama karwa dein. Bohat shukriya!',
    },
    {
      id: 'tpl-overdue',
      title: '2. Late / Overdue Alert (Sanjeeda Takaza)',
      content: 'Moazzaz {customer_name} sahib, aapki mobile installment ki qist {amount} Rs. tareekh {due_date} se overdue hai. Baraye meherbani aaj hi shop par tashreef la kar khata clear karein. {shop_name} - {shop_phone}',
      voiceContent: 'Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah se rabta kar raha hoon. Bhai aapke mobile {mobile_name} ki qist {amount} roopay ki tareekh {due_date} guzar chuki hai aur abhi tak mosool nahi hui. Baraye meherbani aaj hi shop par aakar ya online payment bhej kar apna khata clear kar lein taake record theek rahay. Shukriya!',
    },
    {
      id: 'tpl-final-notice',
      title: '3. Final Notice (Defaulter & Zamanat-dar Alert)',
      content: 'FINAL NOTICE: Moazzaz {customer_name} sahib, aapki qist {amount} Rs. kafi dino se late hai. Aaj hi payment clear karein warna zamanat-dar se rabta kia jayega. {shop_name}',
      voiceContent: 'Assalam o Alaikum {customer_name} sahib! Brother Mobiles Shop Layyah office se zaroori paigham hai. Aapke mobile installment ki payment kafi dino se late chal rahi hai aur bar bar yaad dahani ke bawajood payment nahi aayi. Baraye meherbani aaj sham tak dukaan par aa kar payment clear karein warna hamari team ko aapke zamanat-dar se rabta karna paray ga. Shukriya.',
    },
    {
      id: 'tpl-payment-received',
      title: '4. Qist Wasool Shuda (Receipt & Dua)',
      content: 'Shukriya {customer_name} bhai! Aapki {amount} Rs. ki qist received ho chuki hai (Receipt #{receipt_no}). Baqi balance: {remaining_balance} Rs. {shop_name}.',
      voiceContent: 'Assalam o Alaikum {customer_name} bhai! Bohat shukriya, aapki {amount} roopay ki mahana qist humein mosool ho chuki hai aur aapka record update kar dia gaya hai. Allah ta\'ala aapke rizq aur karobar mein barkat farmaye. Brother Mobiles Shop Layyah par aetimad karne ka shukriya!',
    },
    {
      id: 'tpl-welcome-delivery',
      title: '5. Naya Mobile Delivery & Mubarakbaad',
      content: 'Mubarak ho {customer_name} bhai! Aapka naya mobile ({mobile_name}) deliver ho chuka hai. Pehli qist ki tareekh {due_date} hai. {shop_name}',
      voiceContent: 'Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah ki taraf se aapko naye mobile {mobile_name} ki bohat bohat mubarakbaad. Aapka installment plan start ho chuka hai aur agli qist ki tareekh {due_date} hai. Agar koi bhi sawal ho to hamari helpline par rabta karein. Bohat shukriya!',
    },
    {
      id: 'tpl-completion',
      title: '6. Mukammal Khata Clear (Plan Complete Mubarak)',
      content: 'Bohat Mubarak {customer_name} bhai! Aapke mobile ({mobile_name}) ka installment plan 100% clear ho chuka hai. {shop_name}',
      voiceContent: 'Assalam o Alaikum {customer_name} bhai! Brother Mobiles Shop Layyah ki taraf se mubarakbaad. Aapne apne mobile {mobile_name} ki tamam qistain waqt par ada kar ke khata mukammal clear kar lia hai. Agli dafa aapko mazeed asaan shrayat par mobile mil sakega. Bohat shukriya!',
    },
  ],
};

// Safe LocalStorage helpers
export function loadCollection(key, defaultData) {
  if (typeof window === 'undefined') return defaultData;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error loading key ${key}:`, err);
    return defaultData;
  }
}

export function saveCollection(key, data) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`Error saving key ${key}:`, err);
  }
}

export function getFullBackupJSON() {
  if (typeof window === 'undefined') return null;
  const backup = {};
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    backup[key] = loadCollection(key, SEED_DATA[name.toLowerCase()] || []);
  });
  return JSON.stringify(backup, null, 2);
}

export function restoreFromJSON(jsonString) {
  if (typeof window === 'undefined') return false;
  try {
    const data = JSON.parse(jsonString);
    Object.values(STORAGE_KEYS).forEach((key) => {
      if (data[key] !== undefined) {
        localStorage.setItem(key, JSON.stringify(data[key]));
      }
    });
    return true;
  } catch (err) {
    console.error('Failed to restore backup:', err);
    return false;
  }
}

export function resetAllDataToDefault() {
  if (typeof window === 'undefined') return;
  localStorage.clear();
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    const defaultVal = SEED_DATA[name.toLowerCase()];
    if (defaultVal) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
    }
  });
}

export function wipeAllDataCompletely() {
  if (typeof window === 'undefined') return;
  localStorage.clear();
  const emptyDefaults = {
    settings: {
      shopName: 'Brother Mobiles Shop Layyah',
      phone: '+923097860772',
      address: 'Shop # 12, Main Mobile Market, Layyah',
      annualMarkupRate: 20,
      lateFeeGraceDays: 5,
      defaultFinePerDay: 50,
      activeVoiceId: 'elevenlabs_7qBNUtXRGP0jPi0H4r8k',
      savedVoices: SEED_DATA.settings.savedVoices,
    },
    customers: [],
    stock: [],
    plans: [],
    payments: [],
    partners: [],
    withdrawals: [],
    agents: [],
    templates: SEED_DATA.templates,
  };
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    const defaultVal = emptyDefaults[name.toLowerCase()] || [];
    localStorage.setItem(key, JSON.stringify(defaultVal));
  });
  return emptyDefaults;
}

