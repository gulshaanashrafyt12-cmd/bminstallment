'use client';

import React, { useState } from 'react';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import Sidebar from '@/components/Sidebar';
import WhatsAppBanner from '@/components/WhatsAppBanner';
import ToastContainer from '@/components/ToastContainer';
import ConfirmModal from '@/components/ConfirmModal';
import ReceiptModal from '@/components/ReceiptModal';

export default function RootLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <html lang="en">
      <head>
        <title>Brother Mobiles Shop Layyah Installments</title>
        <meta
          name="description"
          content="Brother Mobiles Shop Layyah - Complete Mobile Installment, Stock, Customer, Partner and WhatsApp Management Solution"
        />
      </head>
      <body>
        <AppProvider>
          <div className="app-container">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="app-main">
              <WhatsAppBanner />
              {children}
            </div>
          </div>
          <ToastContainer />
          <ConfirmModal />
          <ReceiptModal />
        </AppProvider>
      </body>
    </html>
  );
}
