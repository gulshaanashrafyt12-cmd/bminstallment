# Brother Mobiles Shop Layyah - Installment Management System & WhatsApp AI Voice Engine 📱🎙️

A production-grade, full-stack Installment Management and Recovery System built for mobile retail shops with Next.js 15, WhatsApp Multi-Device Baileys Integration, and ElevenLabs AI Natural Human Voice Synthesis.

---

## 🌟 Key Features

1. **Multi-Role Portals**:
   - **Admin / Owner Dashboard**: Complete financial oversight, stock tracking, monthly profit/recovery analytics.
   - **Partner Portal**: Capital investment tracking, 50-50 profit-sharing calculations, and withdrawal logs.
   - **Recovery Reseller Portal**: Assigned defaulter lists, recovery commission tracking, and visit logs.
   - **Customer Portal**: Installment schedule overview, balance tracking, and downloadable payment receipts.

2. **WhatsApp Multi-Device Bot & ElevenLabs AI Voice Studio**:
   - **Live Baileys WebSocket connection** via QR Code scanner.
   - **Natural Urdu AI Voice Synthesis** powered by ElevenLabs (`api.ai33.pro`).
   - **Urdu Number-to-Words Engine**: Spoken prices and dates in natural conversational Roman Urdu (e.g. `3800` $\rightarrow$ *"theen hazaar aath sau roopay"*).
   - **Male / Female Voice & Script Auto-Switching** (`baat kar raha hoon` $\leftrightarrow$ `baat kar rahi hoon`).
   - **Real Push-To-Talk (PTT) Voice Notes**: Delivered with waveforms and mic presence without "Forwarded" or "Audio file" tags.

3. **Installment Calculation Engine**:
   - Flexible markup calculator (1 to 12 months plans).
   - Automated penalty calculation for late installments.
   - Dynamic schedule generator with receipt number generation.

---

## 🚀 Quick Start (Local Setup)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Both Frontend & WhatsApp Bot (1 Command)
```bash
npm run dev:all
```
* **Next.js Web App**: `http://localhost:3000`
* **WhatsApp Bot & AI Voice Server**: `http://localhost:3001`

### 3. Production Mode (1-Click Windows Launcher)
Double-click `START_SOFTWARE.bat` or run:
```bash
npm run build
npm run start:all
```

---

## 🌐 Deploying to GitHub & Cloud

### 1. Initialize & Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit: Brother Mobiles Installment Software & AI Voice Bot"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO_NAME>.git
git push -u origin main
```

### 2. Deploy to Railway / Render / VPS:
- **Frontend (Next.js)**: Set Build Command to `npm run build` and Start Command to `npm run start`.
- **Backend (WhatsApp Bot)**: Run `node server/whatsapp-bot.js` with persistent volume mounted for `/server/wa_auth_session`.

---

© 2026 Brother Mobiles Shop Layyah. All rights reserved.
