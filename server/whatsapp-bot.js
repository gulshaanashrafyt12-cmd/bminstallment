/**
 * Brother Mobiles Shop Layyah - Real Multi-Device WhatsApp Engine with AI Voice Notes
 * Integrates Baileys Multi-Device Socket + ElevenLabs AI Voice Notes (ai33.pro)
 */

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  proto,
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const QRCode = require('qrcode');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const ffmpegPath = require('ffmpeg-static');

const PORT = 3001;
const AUTH_DIR = path.join(__dirname, 'wa_auth_session');
const DB_FILE = path.join(__dirname, 'system_db.json');

// Convert MP3 buffer to WhatsApp Native Push-To-Talk (PTT) OGG Opus with Waveform
function convertMp3ToOpusPtt(inputBuffer) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(ffmpegPath, [
      '-i', 'pipe:0',
      '-c:a', 'libopus',
      '-b:a', '32k',
      '-vbr', 'on',
      '-compression_level', '10',
      '-application', 'voip',
      '-f', 'ogg',
      'pipe:1',
    ]);

    const chunks = [];
    ffmpeg.stdout.on('data', (chunk) => chunks.push(chunk));
    ffmpeg.stderr.on('data', () => {});

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve(Buffer.concat(chunks));
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });

    ffmpeg.on('error', (err) => reject(err));
    ffmpeg.stdin.write(inputBuffer);
    ffmpeg.stdin.end();
  });
}

// ElevenLabs AI Voice Configuration
const AI33_KEY = 'sk_umv31k7mn4hj89e3dynjcd40mo8b5olax77c16oszl49jwyw';
const DEFAULT_VOICE_ID = 'elevenlabs_7qBNUtXRGP0jPi0H4r8k'; // User's preferred voice

let sock = null;
let currentQR = null;
let qrDataUrl = null;
let connectionStatus = 'initializing'; // 'initializing' | 'qr_ready' | 'connected' | 'disconnected'
let connectedNumber = null;

// Track which chats have the AI Bot active (chatopen / chatclose)
const activeBotSessions = new Set();

// -------------------------------------------------------------
// SYSTEM DB HELPER
// -------------------------------------------------------------
function getSystemData() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading system_db.json:', e);
  }
  return {
    customers: [],
    stock: [],
    plans: [],
    payments: [],
    partners: [],
    agents: [],
  };
}

function saveSystemData(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving system_db.json:', e);
  }
}

// -------------------------------------------------------------
// ELEVENLABS NATURAL HUMAN VOICE SPEECH-ENHANCEMENT LAYER
// -------------------------------------------------------------
const URDU_ONES = ['', 'aik', 'do', 'theen', 'chaar', 'paanch', 'chhay', 'saath', 'aath', 'nau', 'das', 'gyarah', 'baarah', 'terah', 'chaudah', 'pandrah', 'solah', 'satrah', 'athaarah', 'unnees'];
const URDU_TENS = {
  20: 'bees', 21: 'ikkees', 22: 'baees', 23: 'teyees', 24: 'chaubees', 25: 'pachhees', 26: 'chhabbees', 27: 'sattaees', 28: 'atthaees', 29: 'untees',
  30: 'thees', 31: 'ikthees', 32: 'batthees', 33: 'tenthees', 34: 'chauthees', 35: 'painthees', 36: 'chhatthees', 37: 'sainthees', 38: 'arthees', 39: 'untaalees',
  40: 'chalees', 41: 'iktaalees', 42: 'bayaalees', 43: 'tentaalees', 44: 'chawalees', 45: 'paintaalees', 46: 'chhiyalees', 47: 'saintaalees', 48: 'artaalees', 49: 'unchnaas',
  50: 'pachaas', 51: 'ikyaawan', 52: 'baawan', 53: 'tirepan', 54: 'chawwan', 55: 'pachpan', 56: 'chhappan', 57: 'sattawan', 58: 'atthaawan', 59: 'unsath',
  60: 'saath', 61: 'iksath', 62: 'baasath', 63: 'tirasath', 64: 'chaunsath', 65: 'painsath', 66: 'chheyasath', 67: 'sadsath', 68: 'ardsath', 69: 'unhattar',
  70: 'sattar', 71: 'ikhattar', 72: 'bahattar', 73: 'tihattar', 74: 'chauhattar', 75: 'pachhattar', 76: 'chhihattar', 77: 'sathattar', 78: 'athattar', 79: 'unaasee',
  80: 'assee', 81: 'ikyaasee', 82: 'bayaasee', 83: 'tiraasee', 84: 'chauraasee', 85: 'pachaasee', 86: 'chhiyaasee', 87: 'sattaasee', 88: 'atthaasee', 89: 'nawasee',
  90: 'nabbay', 91: 'ikyaanway', 92: 'baanway', 93: 'tiraanway', 94: 'chauraanway', 95: 'pachaanway', 96: 'chhiyaanway', 97: 'sattaanway', 98: 'atthaanway', 99: 'ninaanway'
};

function numberToUrduWords(n) {
  n = Math.round(Number(n));
  if (isNaN(n) || n === 0) return 'zero';
  if (n < 0) return 'minus ' + numberToUrduWords(Math.abs(n));

  let res = '';
  if (n >= 10000000) {
    const cr = Math.floor(n / 10000000);
    res += numberToUrduWords(cr) + ' karor ';
    n %= 10000000;
  }
  if (n >= 100000) {
    const lk = Math.floor(n / 100000);
    res += numberToUrduWords(lk) + ' laakh ';
    n %= 100000;
  }
  if (n >= 1000) {
    const th = Math.floor(n / 1000);
    res += numberToUrduWords(th) + ' hazaar ';
    n %= 1000;
  }
  if (n >= 100) {
    const h = Math.floor(n / 100);
    res += (URDU_ONES[h] || h) + ' sau ';
    n %= 100;
  }
  if (n > 0) {
    if (n < 20) {
      res += URDU_ONES[n] + ' ';
    } else if (URDU_TENS[n]) {
      res += URDU_TENS[n] + ' ';
    } else {
      res += n + ' ';
    }
  }
  return res.trim().replace(/\s+/g, ' ');
}

function enhanceTextForSpeech(rawText) {
  if (!rawText) return '';
  let text = String(rawText);

  // 1. Remove markdown symbols
  text = text.replace(/[*_~`#]/g, '');

  // 2. Remove specifications inside brackets e.g. (8GB / 128GB)
  text = text.replace(/\s*\([^)]*\)/g, '');

  // 3. Convert currency representations e.g. Rs. 3800, Rs 5000, 1000 PKR to Urdu words
  text = text.replace(/(?:Rs\.?|PKR)\s*([0-9,]+)/gi, (_, num) => {
    const cleanNum = Number(num.replace(/,/g, ''));
    return `${numberToUrduWords(cleanNum)} roopay`;
  });

  text = text.replace(/([0-9,]+)\s*(?:Rs\.?|PKR|roopay|rupees)/gi, (_, num) => {
    const cleanNum = Number(num.replace(/,/g, ''));
    return `${numberToUrduWords(cleanNum)} roopay`;
  });

  // 4. Convert standalone numbers e.g. 1000, 3800, 24000
  text = text.replace(/\b([0-9]+)\b/g, (_, num) => {
    if (num === '2026') return 'do hazaar chhabbees';
    if (num === '2025') return 'do hazaar pachees';
    if (num.length > 5) return num; // phone number
    const cleanNum = Number(num);
    return numberToUrduWords(cleanNum);
  });

  // 5. Acronyms & Spoken flow
  text = text
    .replace(/\bAI\b/g, 'A I')
    .replace(/\bSMS\b/g, 'S M S')
    .replace(/\bOTP\b/g, 'O T P')
    .replace(/\bVIP\b/g, 'V I P');

  return text.trim().replace(/\s+/g, ' ');
}

function normalizeVoiceId(rawVoiceId) {
  if (!rawVoiceId || typeof rawVoiceId !== 'string') return DEFAULT_VOICE_ID;
  let clean = rawVoiceId.trim();
  const validPrefixes = ['elevenlabs_', 'minimax_', 'clone_', 'edge_', 'kokoro_', 'vbee_', 'fishaudio_'];
  const hasPrefix = validPrefixes.some((p) => clean.toLowerCase().startsWith(p));
  if (!hasPrefix) {
    clean = 'elevenlabs_' + clean;
  }
  return clean;
}

async function generateAiVoiceAudio(rawText, rawVoiceId = DEFAULT_VOICE_ID) {
  const text = enhanceTextForSpeech(rawText);
  const voiceId = normalizeVoiceId(rawVoiceId);
  try {
    console.log(`[ElevenLabs AI Voice] Speaking: "${text}" with Voice: "${voiceId}"`);

    const ttsRes = await fetch('https://api.ai33.pro/v3/text-to-speech', {
      method: 'POST',
      headers: {
        'xi-api-key': AI33_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        voice_id: voiceId,
        text: text,
      }),
    });

    const ttsData = await ttsRes.json();
    if (!ttsData || !ttsData.task_id) {
      console.warn(`[ElevenLabs AI Voice] Failed with voice ${voiceId}: ${ttsData?.message}. Retrying with default voice.`);
      if (voiceId !== DEFAULT_VOICE_ID) {
        return generateAiVoiceAudio(text, DEFAULT_VOICE_ID);
      }
      throw new Error(ttsData?.message || 'Failed to initialize TTS task');
    }

    const taskId = ttsData.task_id;

    // Poll task status (max 15 seconds)
    for (let i = 0; i < 15; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const checkRes = await fetch(`https://api.ai33.pro/v1/task/${taskId}`, {
        headers: { 'xi-api-key': AI33_KEY },
      });
      const checkData = await checkRes.json();

      if (checkData.status === 'done' && checkData.metadata?.audio_url) {
        console.log(`[ElevenLabs AI Voice] Audio ready with voice "${voiceId}":`, checkData.metadata.audio_url);
        return checkData.metadata.audio_url;
      }
      if (checkData.status === 'failed') {
        throw new Error(checkData.error_message || 'TTS generation failed');
      }
    }

    throw new Error('TTS generation timed out.');
  } catch (err) {
    console.error('[ElevenLabs AI Voice] Error:', err.message);
    return null;
  }
}

// -------------------------------------------------------------
// NATURAL URDU ACCOUNTANT & BOT ACTION ENGINE
// -------------------------------------------------------------
function processBotMessage(senderJid, incomingText) {
  const text = (incomingText || '').trim();
  const lower = text.toLowerCase();
  const db = getSystemData();

  if (lower === 'chatopen' || lower === '#chatopen' || lower === 'bot on' || lower === 'start bot') {
    return {
      action: 'OPEN',
      reply: `🤖 *Brother Mobiles Shop Layyah AI Controller Active!*
Assalam o Alaikum! Bot ab connected hai. Main aapke system ke tamam hisab kitab aur actions ko control kar sakta hoon:

📌 *Aap yeh pooch saktay hain:*
• *"Kitny user han total"* → Customers ki list
• *"Kitny pasy wasool krny hen"* → Baqi market balance
• *"Remaining installment kitni rehti hen"* → Pending qistain
• *"Stock list"* → Mobiles inventory
• *"Defaulters"* → Overdue accounts

⚡ *Direct Kaam Karwane Ke Liye:*
• \`Add Customer: Ali Khan, 03001234567, Layyah\`
• \`Delete Customer: Ali Khan\`
• \`Qist Wasool: Tariq Mehmood, 6050\`
• \`Add Stock: Vivo Y28, 48000, 3\`

Band karne ke liye *chatclose* likhein.`,
    };
  }

  if (lower === 'chatclose' || lower === '#chatclose' || lower === 'bot off' || lower === 'stop bot') {
    return {
      action: 'CLOSE',
      reply: `🔒 *AI Bot Deactivated (Chat Closed)*
Bot band kar dia gaya hai. Ab koi auto-message nahi aayega. Dobara activate karne ke liye *chatopen* likhein.`,
    };
  }

  // Action: Add Customer
  if (
    lower.startsWith('add customer') ||
    lower.startsWith('new customer') ||
    lower.startsWith('naya customer') ||
    lower.startsWith('customer add')
  ) {
    const cleanStr = text.replace(/^(add customer|new customer|naya customer|customer add)[:\s-]*/i, '').trim();
    const parts = cleanStr.split(/[,;\n]+/).map((p) => p.trim());

    const name = parts[0] || 'Naya Grahak';
    const phone = parts[1] || '+923000000000';
    const address = parts[2] || 'Karachi';
    const cnic = parts[3] || 'N/A';

    const newCust = {
      id: 'cust-' + Date.now(),
      name,
      phone,
      address,
      cnic,
      guarantorName: 'Zamanat-dar',
      guarantorPhone: '',
      createdAt: Date.now(),
    };

    db.customers = db.customers || [];
    db.customers.push(newCust);
    saveSystemData(db);

    return {
      reply: `✅ *Customer Kamyabi Se Shamil Ho Gaya!*

👤 Naam: *${name}*
📞 Phone: *${phone}*
📍 Address: *${address}*
🪪 ID: *${newCust.id}*

Software ke database mein save ho chuka hai.`,
    };
  }

  // Action: Delete Customer
  if (
    lower.startsWith('delete customer') ||
    lower.startsWith('remove customer') ||
    lower.startsWith('customer delete') ||
    lower.startsWith('customer hatao')
  ) {
    const targetName = text.replace(/^(delete customer|remove customer|customer delete|customer hatao)[:\s-]*/i, '').trim().toLowerCase();
    
    const index = (db.customers || []).findIndex(
      (c) => c.name.toLowerCase().includes(targetName) || (c.phone || '').includes(targetName)
    );

    if (index === -1) {
      return { reply: `❌ *Error:* Customer "${targetName}" nahi mila.` };
    }

    const removed = db.customers.splice(index, 1)[0];
    saveSystemData(db);

    return {
      reply: `🗑️ *Customer Delete Ho Gaya:*
Customer *${removed.name}* (${removed.phone}) ko system se delete kar dia gaya hai.`,
    };
  }

  // Action: Qist Wasool / Payment
  if (
    lower.startsWith('qist wasool') ||
    lower.startsWith('wasool qist') ||
    lower.startsWith('payment receive') ||
    lower.startsWith('installment receive')
  ) {
    const cleanStr = text.replace(/^(qist wasool|wasool qist|payment receive|installment receive)[:\s-]*/i, '').trim();
    const parts = cleanStr.split(/[,;\n]+/).map((p) => p.trim());

    const custName = parts[0] || '';
    const amount = Number((parts[1] || '0').replace(/[^0-9]/g, ''));

    const plan = (db.plans || []).find((p) =>
      p.customerName.toLowerCase().includes(custName.toLowerCase()) ||
      p.customerPhone.includes(custName)
    );

    if (!plan) {
      return { reply: `❌ *Error:* Customer "${custName}" ka koi active installment plan nahi mila.` };
    }

    const unpaidInst = (plan.schedule || []).find((s) => s.status !== 'paid');
    if (!unpaidInst) {
      return { reply: `ℹ️ *${plan.customerName}* ki tamam qistain pehle se ADA hain!` };
    }

    const recNo = 'REC-BOT-' + Math.floor(1000 + Math.random() * 9000);
    unpaidInst.status = 'paid';
    unpaidInst.amountPaid = amount || unpaidInst.amountDue;
    unpaidInst.paidDate = Date.now();
    unpaidInst.receiptNumber = recNo;

    db.payments = db.payments || [];
    db.payments.unshift({
      id: 'pay-' + Date.now(),
      receiptNumber: recNo,
      planId: plan.id,
      customerName: plan.customerName,
      customerPhone: plan.customerPhone,
      mobileTitle: plan.mobileTitle,
      amount: unpaidInst.amountPaid,
      date: Date.now(),
      paymentMethod: 'WhatsApp Bot / Cash',
      receivedBy: 'AI Bot',
    });

    saveSystemData(db);

    return {
      reply: `💵 *Qist Kamyabi Se Jama Ho Gayi!*

👤 Customer: *${plan.customerName}*
📱 Mobile: *${plan.mobileTitle}*
🔢 Qist: *Qist #${unpaidInst.installmentNumber}*
💰 Raqam: *Rs. ${unpaidInst.amountPaid.toLocaleString('en-PK')}*
🧾 Raseed No: *${recNo}*

Software ke ledger mein payment record ho chuki hai.`,
    };
  }

  // Action: Add Stock
  if (
    lower.startsWith('add stock') ||
    lower.startsWith('new stock') ||
    lower.startsWith('naya mobile') ||
    lower.startsWith('stock add')
  ) {
    const cleanStr = text.replace(/^(add stock|new stock|naya mobile|stock add)[:\s-]*/i, '').trim();
    const parts = cleanStr.split(/[,;\n]+/).map((p) => p.trim());

    const modelName = parts[0] || 'Smartphone';
    const price = Number((parts[1] || '40000').replace(/[^0-9]/g, '')) || 40000;
    const qty = Number((parts[2] || '1').replace(/[^0-9]/g, '')) || 1;

    const newMob = {
      id: 'mob-' + Date.now(),
      brand: modelName.split(' ')[0] || 'Mobile',
      modelName,
      purchasePrice: price,
      installmentBasePrice: Math.round(price * 1.15),
      quantity: qty,
      status: 'available',
    };

    db.stock = db.stock || [];
    db.stock.unshift(newMob);
    saveSystemData(db);

    return {
      reply: `📱 *Naya Mobile Stock Mein Shamil!*

Model: *${modelName}*
Kharidari Price: *Rs. ${price.toLocaleString('en-PK')}*
Installment Base: *Rs. ${newMob.installmentBasePrice.toLocaleString('en-PK')}*
Tadad: *${qty} Units*

Stock inventory update ho chuki hai.`,
    };
  }

  // Query: "kitny user han total"
  if (lower.includes('user') || lower.includes('customer') || lower.includes('grahak') || lower.includes('kitny log')) {
    const custList = (db.customers || []).map((c, i) => `${i + 1}. *${c.name}* (${c.phone}) - ${c.address || 'Karachi'}`);
    return {
      reply: `👥 *Total Customers (${db.customers?.length || 0}):*

${custList.join('\n')}

_Kisi customer ki qist maloom karni ho toh uska naam likhein._`,
    };
  }

  // Query: "kitny pasy abhi wasool krny hen"
  if (lower.includes('wasool krny') || lower.includes('pasy') || lower.includes('paise') || lower.includes('lena baqi') || lower.includes('market balance') || lower.includes('receivable')) {
    let totalReceivable = 0;
    let totalPaid = 0;

    (db.plans || []).forEach((p) => {
      (p.schedule || []).forEach((inst) => {
        if (inst.status === 'paid') {
          totalPaid += inst.amountPaid || inst.amountDue;
        } else {
          totalReceivable += inst.amountDue - (inst.amountPaid || 0);
        }
      });
    });

    return {
      reply: `💰 *Market Ka Baqi Hisab (Receivables):*

• Kul Baqi Wasool Karne Wali Raqam: *Rs. ${totalReceivable.toLocaleString('en-PK')}*
• Ab Tak Wasool Shuda Raqam: *Rs. ${totalPaid.toLocaleString('en-PK')}*
• Active Plans Ki Tadad: *${(db.plans || []).filter((p) => p.status === 'active').length} Plans*`,
    };
  }

  // Query: "remaining installment kitni rehti hen"
  if (lower.includes('remaining installment') || lower.includes('qist kitni rehti') || lower.includes('qistain') || lower.includes('installment') || lower.includes('kist')) {
    let unpaidCount = 0;
    let unpaidTotal = 0;
    const planBreakdown = [];

    (db.plans || []).forEach((p) => {
      const pending = (p.schedule || []).filter((s) => s.status !== 'paid');
      if (pending.length > 0) {
        const sum = pending.reduce((acc, s) => acc + (s.amountDue - (s.amountPaid || 0)), 0);
        unpaidCount += pending.length;
        unpaidTotal += sum;
        planBreakdown.push(`• *${p.customerName}* (${p.mobileTitle}): ${pending.length} Qistain baqi (Rs. ${sum.toLocaleString('en-PK')})`);
      }
    });

    return {
      reply: `📋 *Remaining (Baqi) Installments Detail:*

Total Pending Qistain: *${unpaidCount} installments*
Kul Baqi Raqam: *Rs. ${unpaidTotal.toLocaleString('en-PK')}*

*Customer-wise Breakdown:*
${planBreakdown.join('\n')}`,
    };
  }

  // Default response
  return {
    reply: `Assalam o Alaikum! Main Brother Mobiles Shop Layyah ka AI Assistant hoon.

Aap mujh se dukan ka hisab kitab pooch sakte hain ya direct kaam karwa sakte hain. Chat band karne ke liye *chatclose* likhein.`,
  };
}

// -------------------------------------------------------------
// BAILEYS SOCKET LIFECYCLE
// -------------------------------------------------------------
async function startWhatsAppBot() {
  try {
    if (!fs.existsSync(AUTH_DIR)) {
      fs.mkdirSync(AUTH_DIR, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
      version,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      auth: state,
      browser: ['Brother Mobiles Layyah', 'Chrome', '124.0.0'],
      syncFullHistory: false,
      generateHighQualityLinkPreview: true,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        currentQR = qr;
        connectionStatus = 'qr_ready';
        try {
          qrDataUrl = await QRCode.toDataURL(qr, {
            errorCorrectionLevel: 'H',
            margin: 2,
            scale: 8,
          });
        } catch (e) {
          qrDataUrl = null;
        }
      }

      if (connection === 'close') {
        const shouldReconnect =
          lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
        connectionStatus = 'disconnected';
        currentQR = null;
        qrDataUrl = null;

        if (shouldReconnect) {
          setTimeout(startWhatsAppBot, 3000);
        } else {
          try {
            fs.rmSync(AUTH_DIR, { recursive: true, force: true });
          } catch (e) {}
          setTimeout(startWhatsAppBot, 1500);
        }
      } else if (connection === 'open') {
        connectionStatus = 'connected';
        currentQR = null;
        qrDataUrl = null;
        connectedNumber = sock.user?.id?.split(':')[0] || 'Active';
        console.log(`[WhatsApp Bot] Connected as ${connectedNumber}`);
      }
    });

    // Inbound Messages Listener
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;

      for (const msg of messages) {
        if (!msg.message || msg.key.fromMe) continue;

        const senderJid = msg.key.remoteJid;
        const text =
          msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          '';

        const cleanText = text.trim();
        const lower = cleanText.toLowerCase();

        const isSessionOpen = activeBotSessions.has(senderJid);
        const isOpenTrigger = lower === 'chatopen' || lower === '#chatopen' || lower === 'bot on' || lower === 'start bot';

        if (!isSessionOpen && !isOpenTrigger) {
          continue;
        }

        const processed = processBotMessage(senderJid, cleanText);

        if (processed.action === 'OPEN') {
          activeBotSessions.add(senderJid);
        } else if (processed.action === 'CLOSE') {
          activeBotSessions.delete(senderJid);
        }

        if (processed.reply) {
          await sock.sendMessage(senderJid, { text: processed.reply }, { quoted: msg });
        }
      }
    });
  } catch (err) {
    console.error('Fatal Baileys start error:', err);
  }
}

// -------------------------------------------------------------
// HTTP SERVER (STATUS, SYNC-DB, SEND WITH AI VOICE NOTE)
// -------------------------------------------------------------
const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: connectionStatus,
        qrDataUrl: qrDataUrl,
        connectedNumber: connectedNumber,
        activeChatsCount: activeBotSessions.size,
        aiVoiceEnabled: true,
      })
    );
    return;
  }

  if (url.pathname === '/sync-db' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        const fullData = JSON.parse(body);
        fs.writeFileSync(DB_FILE, JSON.stringify(fullData, null, 2), 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // Generate Voice endpoint (preview / standalone test)
  if (url.pathname === '/generate-voice' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', async () => {
      try {
        const { text, voiceId } = JSON.parse(body);
        if (!text) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Text is required' }));
          return;
        }

        const audioUrl = await generateAiVoiceAudio(text, voiceId);
        if (audioUrl) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, audioUrl }));
        } else {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Failed to generate voice note' }));
        }
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // /send endpoint with Text + AI Voice Note (PTT)
  if (url.pathname === '/send' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', async () => {
      try {
        const { phone, message, sendVoice = false, voiceText, voiceId } = JSON.parse(body);
        if (!phone || !message) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Phone and message are required' }));
          return;
        }

        if (connectionStatus !== 'connected' || !sock) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'WhatsApp is not connected.' }));
          return;
        }

        const rawPhone = String(phone).replace(/[^0-9]/g, '');
        const cleanPhone = rawPhone.startsWith('0') ? '92' + rawPhone.slice(1) : rawPhone;
        const jid = `${cleanPhone}@s.whatsapp.net`;

        // 1. Simulate "Typing..." presence and send Text message
        try {
          await sock.sendPresenceUpdate('composing', jid);
        } catch (e) {}

        await new Promise((r) => setTimeout(r, 600));
        await sock.sendMessage(jid, { text: message });

        let voiceSent = false;
        let audioUrl = null;

        // 2. If voice is requested, simulate "Recording audio..." and send as Real Native Push-To-Talk (PTT) Voice Message
        if (sendVoice) {
          try {
            // Recipient's phone will show: "recording audio..."
            await sock.sendPresenceUpdate('recording', jid);
          } catch (e) {}

          const textToSpeak = voiceText || message.replace(/[*_~`]/g, '');
          audioUrl = await generateAiVoiceAudio(textToSpeak, voiceId || DEFAULT_VOICE_ID);

          if (audioUrl) {
            try {
              // Fetch audio buffer from CDN
              const audioRes = await fetch(audioUrl);
              const arrayBuf = await audioRes.arrayBuffer();
              const audioBuffer = Buffer.from(arrayBuf);

              // Convert MP3 to WhatsApp Native PTT Opus (OGG) with Waveform
              let finalBuffer = audioBuffer;
              let finalMimetype = 'audio/ogg; codecs=opus';
              let isPtt = true;

              try {
                finalBuffer = await convertMp3ToOpusPtt(audioBuffer);
              } catch (convErr) {
                console.warn('[WhatsApp Bot] ffmpeg conversion warning, using direct stream:', convErr.message);
                finalMimetype = 'audio/mpeg';
                isPtt = false;
              }

              // Realistic pause like a real person recording live
              await new Promise((r) => setTimeout(r, 1000));

              // Send as Real Push-To-Talk Voice Note with microphone & waveform!
              await sock.sendMessage(jid, {
                audio: finalBuffer,
                mimetype: finalMimetype,
                ptt: isPtt,
              });

              try {
                await sock.sendPresenceUpdate('paused', jid);
              } catch (e) {}

              voiceSent = true;
              console.log(`[WhatsApp Bot] Native Recorded Voice Note (PTT) delivered to ${cleanPhone}`);
            } catch (vErr) {
              console.error('[WhatsApp Bot] Error dispatching voice note:', vErr);
            }
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            success: true,
            deliveredTo: cleanPhone,
            voiceSent,
            audioUrl,
          })
        );
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  if (url.pathname === '/logout' && req.method === 'POST') {
    try {
      if (sock) {
        await sock.logout();
      }
      fs.rmSync(AUTH_DIR, { recursive: true, force: true });
      connectionStatus = 'disconnected';
      currentQR = null;
      qrDataUrl = null;
      connectedNumber = null;
      setTimeout(startWhatsAppBot, 1000);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`[WhatsApp Bot + ElevenLabs AI Voice Engine] Live on http://localhost:${PORT}`);
  startWhatsAppBot();
});
