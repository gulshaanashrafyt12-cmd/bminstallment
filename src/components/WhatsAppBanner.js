'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquare, QrCode, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function WhatsAppBanner() {
  const { settings } = useApp();

  return (
    <div className="whatsapp-top-banner">
      <div className="wa-banner-left">
        <span className="pulse-dot" />
        <MessageSquare size={16} />
        <span>
          <strong>WhatsApp Hub Ready:</strong> Customer ko payment alerts, due qist reminders aur automated receipt direct bhejein!
        </span>
      </div>

      <Link href="/whatsapp" className="wa-banner-action-btn">
        <QrCode size={13} />
        <span>Connect & Messages</span>
        <ArrowRight size={12} />
      </Link>
    </div>
  );
}
