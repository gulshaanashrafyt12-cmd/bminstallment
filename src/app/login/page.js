'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  ShieldCheck,
  Lock,
  User,
  Users,
  Handshake,
  UserCheck,
  Smartphone,
  ArrowRight,
  Sparkles,
  KeyRound,
  CheckCircle,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { loginUser, currentUser, partners, agents, customers, settings, showToast } = useApp();

  const [selectedRole, setSelectedRole] = useState('admin'); // 'admin' | 'partner' | 'agent' | 'customer'
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
    if (role === 'admin') {
      setUsername('admin');
      setPassword('123456');
    } else if (role === 'partner') {
      setUsername(partners[1]?.username || partners[0]?.username || 'asif');
      setPassword('partner123');
    } else if (role === 'agent') {
      setUsername(agents[0]?.username || 'hamza');
      setPassword('agent123');
    } else if (role === 'customer') {
      setUsername(customers[0]?.username || 'tariq');
      setPassword('123456');
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const res = loginUser(username, password, selectedRole);
    if (res.success) {
      router.push('/');
    } else {
      setErrorMsg(res.error || 'Login nahi ho saka.');
    }
  };

  const handleQuickDemoLogin = (role, userObj) => {
    let uName = userObj?.username || userObj?.name || 'admin';
    let pass = userObj?.password || '123456';
    if (role === 'admin') {
      uName = 'admin';
      pass = '123456';
    }
    loginUser(uName, pass, role);
    router.push('/');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #1e293b 0%, #090d16 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 520,
          width: '100%',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%)',
            padding: '28px 24px',
            textAlign: 'center',
            color: '#fff',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.15)',
              margin: '0 auto 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
            }}
          >
            <Smartphone size={30} color="#fff" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>
            {settings.shopName || 'Brother Mobiles Shop Layyah'}
          </h2>
          <p style={{ fontSize: 13, color: '#cbd5e1', marginTop: 2 }}>
            Multi-User Portal (Owner, Partner, Reseller & Grahak)
          </p>
        </div>

        <div className="card-body" style={{ padding: 24 }}>
          {/* Role Selection Tabs */}
          <div style={{ marginBottom: 20 }}>
            <label className="form-label text-center" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Apna Role / Portal Chunein:
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 8,
                marginTop: 6,
              }}
            >
              <button
                type="button"
                onClick={() => handleRoleSelect('admin')}
                className={`btn btn-sm ${selectedRole === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '10px 12px' }}
              >
                <ShieldCheck size={16} />
                <span>👑 Shop Owner</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('partner')}
                className={`btn btn-sm ${selectedRole === 'partner' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '10px 12px' }}
              >
                <Handshake size={16} />
                <span>🤝 Partner</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('agent')}
                className={`btn btn-sm ${selectedRole === 'agent' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '10px 12px' }}
              >
                <UserCheck size={16} />
                <span>💼 Reseller / Agent</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('customer')}
                className={`btn btn-sm ${selectedRole === 'customer' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', padding: '10px 12px' }}
              >
                <Users size={16} />
                <span>👤 Grahak (Customer)</span>
              </button>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">
                {selectedRole === 'customer' ? 'Phone Number / Username:' : 'Username ya Phone Number:'}
              </label>
              <div className="input-with-icon">
                <User size={16} />
                <input
                  type="text"
                  required
                  placeholder="Username / Phone"
                  className="form-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password / PIN Code:</label>
              <div className="input-with-icon">
                <Lock size={16} />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {errorMsg && (
              <div
                style={{
                  padding: '8px 12px',
                  background: 'var(--danger-light)',
                  border: '1px solid var(--danger-border)',
                  color: 'var(--danger)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 12,
                  marginBottom: 14,
                }}
              >
                {errorMsg}
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full btn-lg font-bold">
              <span>Portal Mein Login Karein</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Quick Demo Switchers */}
          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px dashed var(--border)',
            }}
          >
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                color: 'var(--text-muted)',
                marginBottom: 8,
                textAlign: 'center',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              ⚡ 1-Click Quick Testing Logins:
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('admin', null)}
                className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'space-between' }}
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} color="var(--primary)" />
                  <span>Shop Owner (Full Admin Dashboard)</span>
                </div>
                <span className="badge badge-blue">Owner</span>
              </button>

              {partners[1] && (
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('partner', partners[1])}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between' }}
                >
                  <div className="flex items-center gap-2">
                    <Handshake size={14} color="var(--success)" />
                    <span>Partner: {partners[1].name} (50% Profit View)</span>
                  </div>
                  <span className="badge badge-green">Partner</span>
                </button>
              )}

              {agents[0] && (
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('agent', agents[0])}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between' }}
                >
                  <div className="flex items-center gap-2">
                    <UserCheck size={14} color="var(--warning)" />
                    <span>Reseller: {agents[0].name} (Commission View)</span>
                  </div>
                  <span className="badge badge-yellow">Reseller</span>
                </button>
              )}

              {customers[0] && (
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin('customer', customers[0])}
                  className="btn btn-secondary btn-sm"
                  style={{ justifyContent: 'space-between' }}
                >
                  <div className="flex items-center gap-2">
                    <Users size={14} color="var(--info)" />
                    <span>Customer: {customers[0].name} (Qist Ledger)</span>
                  </div>
                  <span className="badge badge-gray">Customer</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
