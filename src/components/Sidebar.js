'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard,
  Users,
  Smartphone,
  Banknote,
  BarChart3,
  UserCheck,
  Handshake,
  MessageSquare,
  Settings,
  ShieldCheck,
  LogOut,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const { plans, customers, settings, currentUser, logoutUser } = useApp();

  const dueCount = plans.reduce((acc, plan) => {
    const activeDue = (plan.schedule || []).filter(
      (s) => s.status === 'overdue' || (s.status === 'unpaid' && s.dueDate <= Date.now() + 5 * 86400000)
    ).length;
    return acc + activeDue;
  }, 0);

  // Filter navigation items by role
  let navItems = [];

  if (currentUser.role === 'partner') {
    navItems = [
      { section: 'Partner Portal' },
      { name: 'My Partner Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'My Profit & Share (50-50)', href: '/partners', icon: Handshake },
      { name: 'Shop Reports & Ledger', href: '/reports', icon: BarChart3 },
    ];
  } else if (currentUser.role === 'agent') {
    navItems = [
      { section: 'Reseller Portal' },
      { name: 'Reseller Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'My Commission & Sales', href: '/agents', icon: UserCheck },
      { name: 'My Referred Customers', href: '/customers', icon: Users },
    ];
  } else if (currentUser.role === 'customer') {
    navItems = [
      { section: 'Grahak Portal' },
      { name: 'My Mobile & Installments', href: '/', icon: Smartphone },
      { name: 'My Payment History', href: '/payments', icon: Banknote },
    ];
  } else {
    // Admin / Owner (Full Access)
    navItems = [
      { section: 'Khaas Menu' },
      {
        name: 'Dashboard (Main)',
        href: '/',
        icon: LayoutDashboard,
      },
      {
        name: 'Customers & Khata',
        href: '/customers',
        icon: Users,
        badge: customers.length,
      },
      {
        name: 'Mobile Stock',
        href: '/stock',
        icon: Smartphone,
      },
      {
        name: 'Payments (Qistain)',
        href: '/payments',
        icon: Banknote,
        badge: dueCount > 0 ? dueCount : null,
        badgeType: 'danger',
      },
      { section: 'Hisab Kitab & Team' },
      {
        name: 'Reports & Ledger',
        href: '/reports',
        icon: BarChart3,
      },
      {
        name: 'Partners (Hissa-dar)',
        href: '/partners',
        icon: Handshake,
      },
      {
        name: 'Salesmen / Agents',
        href: '/agents',
        icon: UserCheck,
      },
      { section: 'Rabta & Settings' },
      {
        name: 'WhatsApp Hub',
        href: '/whatsapp',
        icon: MessageSquare,
      },
      {
        name: 'Shop Settings',
        href: '/settings',
        icon: Settings,
      },
    ];
  }

  return (
    <aside className={`app-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-badge">
          <Smartphone size={22} strokeWidth={2.2} />
        </div>
        <div className="brand-info">
          <h2>{settings.shopName || 'Brother Mobiles Shop Layyah'}</h2>
          <p>
            {currentUser.role === 'admin'
              ? 'Owner Management'
              : currentUser.role === 'partner'
              ? 'Partner Portal'
              : currentUser.role === 'agent'
              ? 'Reseller Portal'
              : 'Grahak Portal'}
          </p>
        </div>
      </div>

      <nav className="sidebar-content">
        {navItems.map((item, idx) => {
          if (item.section) {
            return (
              <div key={idx} className="nav-section-title">
                {item.section}
              </div>
            );
          }

          const IconComponent = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <div className="link-left">
                <IconComponent size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.name}</span>
              </div>
              {item.badge !== undefined && item.badge !== null && (
                <span
                  className="nav-count-badge"
                  style={
                    item.badgeType === 'danger'
                      ? { background: 'var(--danger)', color: '#fff' }
                      : {}
                  }
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="system-status-card mb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} color="var(--success)" />
            <span style={{ fontWeight: 600, fontSize: 12 }}>
              {currentUser.role.toUpperCase()} Active
            </span>
          </div>
          <Link href="/login" className="btn btn-secondary btn-sm" style={{ fontSize: 11, padding: '3px 8px' }}>
            Switch
          </Link>
        </div>
      </div>
    </aside>
  );
}
