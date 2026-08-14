'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Menu,
  Plus,
  UserPlus,
  Clock,
  Moon,
  Sun,
  ShieldCheck,
  Handshake,
  UserCheck,
  Users,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function Header({ title, subtitle, onToggleSidebar }) {
  const { settings, theme, toggleTheme, currentUser, logoutUser } = useApp();
  const [timeStr, setTimeStr] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleDateString('en-PK', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
          ' | ' +
          now.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getRoleBadge = () => {
    if (currentUser.role === 'partner') {
      return (
        <span className="badge badge-green flex items-center gap-1">
          <Handshake size={12} />
          <span>Partner: {currentUser.name}</span>
        </span>
      );
    }
    if (currentUser.role === 'agent') {
      return (
        <span className="badge badge-yellow flex items-center gap-1">
          <UserCheck size={12} />
          <span>Reseller: {currentUser.name}</span>
        </span>
      );
    }
    if (currentUser.role === 'customer') {
      return (
        <span className="badge badge-blue flex items-center gap-1">
          <Users size={12} />
          <span>Grahak: {currentUser.name}</span>
        </span>
      );
    }
    return (
      <span className="badge badge-blue flex items-center gap-1">
        <ShieldCheck size={12} />
        <span>👑 Admin / Owner</span>
      </span>
    );
  };

  return (
    <header className="app-header">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="btn btn-secondary btn-icon md-hide"
          style={{ display: 'none' }}
          aria-label="Toggle Sidebar"
        >
          <Menu size={18} />
        </button>
        <div className="header-title-group">
          <div className="flex items-center gap-2">
            <h1>{title || 'Dashboard'}</h1>
            {getRoleBadge()}
          </div>
          <p>{subtitle || settings.shopName || 'Mobile Installment Management'}</p>
        </div>
      </div>

      <div className="header-actions">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="btn btn-secondary btn-icon"
          title={theme === 'dark' ? 'Light Mode Karein' : 'Dark Mode Karein'}
          aria-label="Toggle Dark Mode"
        >
          {theme === 'dark' ? <Sun size={17} color="#fbbf24" /> : <Moon size={17} />}
        </button>

        {/* Time Clock */}
        <div
          className="flex items-center gap-2"
          style={{
            background: 'var(--surface-alt)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--text-muted)',
          }}
        >
          <Clock size={14} />
          <span>{timeStr}</span>
        </div>

        {/* User Account / Switch Portal Button */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="btn btn-secondary btn-sm flex items-center gap-2"
            style={{ fontWeight: 700 }}
          >
            <span>{currentUser.name}</span>
            <ChevronDown size={14} />
          </button>

          {userMenuOpen && (
            <div
              style={{
                position: 'absolute',
                top: '110%',
                right: 0,
                width: 220,
                background: 'var(--surface)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 100,
                padding: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Logged in as:</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{currentUser.name}</div>
                <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600 }}>
                  Role: {currentUser.role.toUpperCase()}
                </div>
              </div>

              <Link
                href="/login"
                onClick={() => setUserMenuOpen(false)}
                className="btn btn-secondary btn-sm w-full"
                style={{ justifyContent: 'flex-start' }}
              >
                <span>🔄 Switch Portal / Login</span>
              </Link>

              {currentUser.role !== 'admin' && (
                <button
                  onClick={() => {
                    logoutUser();
                    setUserMenuOpen(false);
                  }}
                  className="btn btn-danger btn-sm w-full"
                  style={{ justifyContent: 'flex-start' }}
                >
                  <LogOut size={13} />
                  <span>Admin Return</span>
                </button>
              )}
            </div>
          )}
        </div>

        {currentUser.role === 'admin' && (
          <Link href="/customers" className="btn btn-primary btn-sm">
            <UserPlus size={14} />
            <span>+ Naya Grahak & Khata</span>
          </Link>
        )}
      </div>
    </header>
  );
}
