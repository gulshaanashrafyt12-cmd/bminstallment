'use client';

import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { useApp } from '@/context/AppContext';
import { formatPKR, formatDate } from '@/lib/calculations';
import {
  Users,
  CreditCard,
  Banknote,
  AlertTriangle,
  Send,
  CheckCircle,
  Plus,
  ArrowUpRight,
  Clock,
  Smartphone,
  UserPlus,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Handshake,
  UserCheck,
  ShieldCheck,
  Calendar,
  Layers,
  Sparkles,
  Percent,
} from 'lucide-react';

export default function DashboardPage() {
  const { customers, stock, plans, payments, partners, withdrawals, agents, settings, currentUser, showToast } = useApp();

  const todayStart = new Date().setHours(0, 0, 0, 0);
  const todayEnd = new Date().setHours(23, 59, 59, 999);

  // -------------------------------------------------------------
  // ROLE 1: PARTNER DASHBOARD VIEW
  // -------------------------------------------------------------
  if (currentUser.role === 'partner') {
    const currentPartner = partners.find((p) => p.id === currentUser.partnerId) || partners[1] || partners[0];
    const partnerWithdrawals = withdrawals.filter((w) => w.partnerId === currentPartner?.id);
    const totalWithdrawn = partnerWithdrawals.reduce((sum, w) => sum + Number(w.amount), 0);

    // Calculate total markup/profit in system
    const totalSystemMarkup = plans.reduce((sum, p) => sum + (p.totalMarkup || 0), 0);
    const mySharePercent = currentPartner?.profitSharePercent || 50;
    const myEarnedProfit = Math.round(totalSystemMarkup * (mySharePercent / 100));
    const netPayable = myEarnedProfit - totalWithdrawn;

    return (
      <>
        <Header
          title={`Partner Portal: ${currentPartner?.name}`}
          subtitle={`Aapka 50-50 Profit Hisab & Investment Overview.`}
        />

        <main className="app-content">
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-blue">
                <Handshake size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Aapki Sarmayakari (Investment)</div>
                <div className="stat-value">{formatPKR(currentPartner?.investedAmount || 1500000)}</div>
                <div className="stat-sub">Hissa: {mySharePercent}% Share</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-green">
                <TrendingUp size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Kul Munafa Hissa (Earned Profit)</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>
                  {formatPKR(myEarnedProfit)}
                </div>
                <div className="stat-sub">Total {plans.length} Installment Plans Se</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-yellow">
                <Banknote size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Wasool Shuda Nikasi (Withdrawals)</div>
                <div className="stat-value">{formatPKR(totalWithdrawn)}</div>
                <div className="stat-sub">{partnerWithdrawals.length} Nikasi Entries</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-teal">
                <ShieldCheck size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Baqi Qabil-e-Ada Munafa</div>
                <div className="stat-value" style={{ color: 'var(--primary)' }}>
                  {formatPKR(netPayable)}
                </div>
                <div className="stat-sub">Net Payable Balance</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Handshake size={18} color="var(--primary)" />
                <span>Aapki Nikasi (Withdrawals) Ki Tareekh</span>
              </div>
              <Link href="/partners" className="btn btn-secondary btn-sm">
                <span>Mukammal Partner Ledger Dekhein</span>
              </Link>
            </div>

            <div className="card-body">
              {partnerWithdrawals.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 10px' }}>
                  <CheckCircle size={32} color="var(--success)" />
                  <h4>Koi Nikasi Record Nahi Hai</h4>
                  <p>Aapka sara munafa account mein mehfooz hai.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Tareekh</th>
                        <th>Nikali Gai Raqam</th>
                        <th>Waja / Tafseel</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerWithdrawals.map((w) => (
                        <tr key={w.id}>
                          <td>{formatDate(w.date)}</td>
                          <td>
                            <span className="badge badge-green font-bold">{formatPKR(w.amount)}</span>
                          </td>
                          <td>{w.reason || 'Draw'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </>
    );
  }

  // -------------------------------------------------------------
  // ROLE 2: RESELLER / SALES AGENT DASHBOARD VIEW
  // -------------------------------------------------------------
  if (currentUser.role === 'agent') {
    const currentAgent = agents.find((a) => a.id === currentUser.agentId) || agents[0];
    const myReferredPlans = plans.filter((p) => p.agentId === currentAgent?.id || p.agentName === currentAgent?.name);
    const totalSalesVolume = myReferredPlans.reduce((sum, p) => sum + (p.mobilePrice || 0), 0);
    const totalCommissionEarned = myReferredPlans.reduce((sum, p) => sum + (p.agentCommissionAmount || Math.round(p.mobilePrice * (currentAgent?.commissionPercent || 2) / 100)), 0);

    return (
      <>
        <Header
          title={`Reseller Portal: ${currentAgent?.name}`}
          subtitle={`Aapki Sales, Referred Customers, aur Commission Ledger.`}
        />

        <main className="app-content">
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-blue">
                <Users size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Referred Customers</div>
                <div className="stat-value">{myReferredPlans.length} Grahak</div>
                <div className="stat-sub">Aapke Zariye Aaye</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-green">
                <CreditCard size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Total Sales Volume</div>
                <div className="stat-value">{formatPKR(totalSalesVolume)}</div>
                <div className="stat-sub">Mobiles Sold</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-yellow">
                <Percent size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Commission Rate</div>
                <div className="stat-value">{currentAgent?.commissionPercent || 2}%</div>
                <div className="stat-sub">Per Mobile Sale</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-teal">
                <Banknote size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Total Earned Commission</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>
                  {formatPKR(totalCommissionEarned)}
                </div>
                <div className="stat-sub">Payable Balance</div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <UserCheck size={18} color="var(--primary)" />
                <span>Aapke Referred Grahakon Ki List</span>
              </div>
            </div>

            <div className="card-body">
              {myReferredPlans.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 10px' }}>
                  <Users size={32} />
                  <h4>Abhi Koi Referral Record Nahi Hai</h4>
                  <p>Dukaan par naye grahak refer karein aur commission hasil karein.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Grahak (Customer)</th>
                        <th>Mobile Model</th>
                        <th>Price</th>
                        <th>Aapka Commission</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myReferredPlans.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <strong>{p.customerName}</strong>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.customerPhone}</div>
                          </td>
                          <td>{p.mobileTitle}</td>
                          <td>{formatPKR(p.mobilePrice)}</td>
                          <td>
                            <span className="badge badge-green font-bold">
                              {formatPKR(p.agentCommissionAmount || Math.round(p.mobilePrice * 0.02))}
                            </span>
                          </td>
                          <td>
                            <span className="badge badge-blue">{p.status.toUpperCase()}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </main>
      </>
    );
  }

  // -------------------------------------------------------------
  // ROLE 3: CUSTOMER (GRAHAK) SELF-SERVICE VIEW
  // -------------------------------------------------------------
  if (currentUser.role === 'customer') {
    const currentCust = customers.find((c) => c.id === currentUser.customerId) || customers[0];
    const myPlans = plans.filter((p) => p.customerId === currentCust?.id || p.customerPhone === currentCust?.phone);
    const mainPlan = myPlans[0];

    let paidInstallments = 0;
    let remainingBalance = 0;
    let nextDueInstallment = null;

    if (mainPlan) {
      (mainPlan.schedule || []).forEach((s) => {
        if (s.status === 'paid') {
          paidInstallments++;
        } else {
          remainingBalance += (s.amountDue - (s.amountPaid || 0));
          if (!nextDueInstallment) {
            nextDueInstallment = s;
          }
        }
      });
    }

    return (
      <>
        <Header
          title={`Grahak Portal: ${currentCust?.name}`}
          subtitle={`Aapka Mobile Installment Plan aur Baqi Qiston Ka Record.`}
        />

        <main className="app-content">
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-blue">
                <Smartphone size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Aapka Mobile</div>
                <div className="stat-value" style={{ fontSize: 18 }}>
                  {mainPlan?.mobileTitle || 'Smartphone'}
                </div>
                <div className="stat-sub">IMEI: {mainPlan?.imei || 'Available'}</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-green">
                <CheckCircle size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Ada Shuda Qistain</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>
                  {paidInstallments} / {(mainPlan?.schedule || []).length} Paid
                </div>
                <div className="stat-sub">Advance: {formatPKR(mainPlan?.downPayment || 0)}</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-yellow">
                <CreditCard size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Baqi Kul Balance</div>
                <div className="stat-value" style={{ color: 'var(--primary)' }}>
                  {formatPKR(remainingBalance)}
                </div>
                <div className="stat-sub">Mahana Qist: {formatPKR(mainPlan?.monthlyInstallment || 0)}</div>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper stat-icon-teal">
                <Clock size={26} />
              </div>
              <div className="stat-meta">
                <div className="stat-label">Agli Qist Due Date</div>
                <div className="stat-value" style={{ fontSize: 17 }}>
                  {nextDueInstallment ? formatDate(nextDueInstallment.dueDate) : 'Clear'}
                </div>
                <div className="stat-sub">Raqam: {formatPKR(nextDueInstallment?.amountDue || 0)}</div>
              </div>
            </div>
          </div>

          {mainPlan && (
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <Calendar size={18} color="var(--primary)" />
                  <span>Aapki Mahana Qiston Ka Schedule</span>
                </div>
              </div>

              <div className="card-body">
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Qist Number</th>
                        <th>Due Tareekh</th>
                        <th>Qist Raqam</th>
                        <th>Status</th>
                        <th>Receipt #</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(mainPlan.schedule || []).map((s) => (
                        <tr key={s.installmentNumber}>
                          <td>
                            <strong>Qist #{s.installmentNumber}</strong>
                          </td>
                          <td>{formatDate(s.dueDate)}</td>
                          <td>{formatPKR(s.amountDue)}</td>
                          <td>
                            {s.status === 'paid' ? (
                              <span className="badge badge-green">PAID / ADA SHUDA</span>
                            ) : s.status === 'overdue' ? (
                              <span className="badge badge-red">OVERDUE / LATE</span>
                            ) : (
                              <span className="badge badge-yellow">PENDING</span>
                            )}
                          </td>
                          <td>
                            {s.receiptNumber ? (
                              <span className="badge badge-gray">{s.receiptNumber}</span>
                            ) : (
                              <span style={{ color: 'var(--text-subtle)' }}>—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </>
    );
  }

  // -------------------------------------------------------------
  // ROLE 4: ADMIN / SHOP OWNER (FULL DASHBOARD)
  // -------------------------------------------------------------
  const activePlans = plans.filter((p) => p.status === 'active');
  const completedPlans = plans.filter((p) => p.status === 'completed');

  let totalReceivable = 0;
  let totalCollectedAllTime = 0;

  plans.forEach((plan) => {
    (plan.schedule || []).forEach((inst) => {
      if (inst.status === 'paid') {
        totalCollectedAllTime += inst.amountPaid || inst.amountDue;
      } else {
        totalReceivable += (inst.amountDue - (inst.amountPaid || 0));
      }
    });
  });

  const todayPayments = payments.filter((p) => p.date >= todayStart && p.date <= todayEnd);
  const todayCollectionAmount = todayPayments.reduce((acc, p) => acc + Number(p.amount), 0);

  const dueTodayList = [];
  const overdueList = [];

  plans.forEach((plan) => {
    const cust = customers.find((c) => c.id === plan.customerId);
    (plan.schedule || []).forEach((inst) => {
      if (inst.status !== 'paid') {
        if (inst.dueDate >= todayStart && inst.dueDate <= todayEnd) {
          dueTodayList.push({ plan, customer: cust, installment: inst });
        } else if (inst.dueDate < todayStart || inst.status === 'overdue') {
          overdueList.push({ plan, customer: cust, installment: inst });
        }
      }
    });
  });

  const totalStockCount = stock.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const sendWhatsAppReminder = (customer, plan, installment) => {
    if (!customer?.phone) {
      showToast('Customer ka phone number nahi mila', 'danger');
      return;
    }
    const cleanPhone = customer.phone.replace(/[^0-9]/g, '');
    const formattedPhone = cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone;
    const msg = `Assalam o Alaikum ${customer.name} bhai! Aapki ${settings.shopName || 'Brother Mobiles Shop Layyah'} se ${plan.mobileTitle} ki qist (${formatPKR(installment.amountDue)}) tareekh ${formatDate(installment.dueDate)} ko due hai. Meherbani farma kar payment ada kar dein. Shukriya!`;

    window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`, '_blank');
    showToast(`WhatsApp reminder opened for ${customer.name}`);
  };

  return (
    <>
      <Header
        title="Dashboard (Owner Overview)"
        subtitle={`Khush Aamdeed! ${settings.shopName || 'Brother Mobiles Shop Layyah'} ka live hisab kitab.`}
      />

      <main className="app-content">
        <div className="stats-grid">
          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-green">
              <Banknote size={26} strokeWidth={2.2} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Aaj Ki Wasooli (Today)</div>
              <div className="stat-value">{formatPKR(todayCollectionAmount)}</div>
              <div className="stat-sub">{todayPayments.length} Wasooliyan hui</div>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-blue">
              <CreditCard size={26} strokeWidth={2.2} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Market Baqi (Receivable)</div>
              <div className="stat-value">{formatPKR(totalReceivable)}</div>
              <div className="stat-sub">{activePlans.length} Active Plans</div>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-red">
              <AlertTriangle size={26} strokeWidth={2.2} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Late / Overdue Qistain</div>
              <div className="stat-value" style={{ color: 'var(--danger)' }}>
                {overdueList.length}
              </div>
              <div className="stat-sub">
                Total: {formatPKR(overdueList.reduce((a, b) => a + b.installment.amountDue, 0))}
              </div>
            </div>
          </div>

          <div className="stat-box">
            <div className="stat-icon-wrapper stat-icon-teal">
              <Smartphone size={26} strokeWidth={2.2} />
            </div>
            <div className="stat-meta">
              <div className="stat-label">Mobile Stock (Phones)</div>
              <div className="stat-value">{totalStockCount}</div>
              <div className="stat-sub">{stock.length} Models Mojood</div>
            </div>
          </div>
        </div>

        {/* Quick Action Tiles */}
        <div className="quick-tiles-grid">
          <Link href="/payments" className="quick-tile">
            <div className="quick-tile-icon">
              <Banknote size={22} />
            </div>
            <h4>Qist Wasool Karein</h4>
            <p>Customer ki qist jama kar ke raseed print karein</p>
          </Link>

          <Link href="/customers" className="quick-tile">
            <div className="quick-tile-icon">
              <UserPlus size={22} />
            </div>
            <h4>Naya Grahak & Delivery</h4>
            <p>Naya customer aur phone IMEI camera se scan karein</p>
          </Link>

          <Link href="/partners" className="quick-tile">
            <div className="quick-tile-icon">
              <Handshake size={22} />
            </div>
            <h4>Partners (50-50 Share)</h4>
            <p>Hissa-dar investment, profit aur nikasi ledger</p>
          </Link>

          <Link href="/agents" className="quick-tile">
            <div className="quick-tile-icon">
              <UserCheck size={22} />
            </div>
            <h4>Salesmen / Resellers</h4>
            <p>Resellers commission aur sales report</p>
          </Link>

          <Link href="/login" className="quick-tile">
            <div className="quick-tile-icon" style={{ color: 'var(--primary)' }}>
              <ShieldCheck size={22} />
            </div>
            <h4>Multi-User Login Portal</h4>
            <p>Partner, Reseller ya Grahak account switch karein</p>
          </Link>
        </div>

        {/* 2-Column Section: Overdue Defaulters & Today's Due */}
        <div className="form-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))' }}>
          {/* Overdue Defaulters Box */}
          <div className="card">
            <div className="card-header">
              <div className="card-title text-danger">
                <AlertTriangle size={18} />
                <span>Overdue Defaulters ({overdueList.length})</span>
              </div>
              <Link href="/payments" className="btn btn-secondary btn-sm">
                <span>Reminders Bhein</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="card-body">
              {overdueList.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 10px' }}>
                  <CheckCircle size={36} color="var(--success)" />
                  <h4>Koi Defaulter Nahi Hai!</h4>
                  <p>Tamam customers ki qistain waqt par chal rahi hain.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Mobile</th>
                        <th>Baqi Raqam</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {overdueList.slice(0, 5).map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong>{item.customer?.name || 'Customer'}</strong>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {item.customer?.phone}
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: 12 }}>{item.plan.mobileTitle}</div>
                            <div style={{ fontSize: 11, color: 'var(--danger)' }}>
                              Due: {formatDate(item.installment.dueDate)}
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-red">
                              {formatPKR(item.installment.amountDue)}
                            </span>
                          </td>
                          <td>
                            <button
                              onClick={() =>
                                sendWhatsAppReminder(item.customer, item.plan, item.installment)
                              }
                              className="btn btn-whatsapp btn-sm"
                            >
                              <Send size={12} />
                              <span>Reminder</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Today's Due Qistain */}
          <div className="card">
            <div className="card-header">
              <div className="card-title text-primary">
                <Clock size={18} />
                <span>Aaj Ki Due Qistain ({dueTodayList.length})</span>
              </div>
              <Link href="/payments" className="btn btn-secondary btn-sm">
                <span>Payment Jama Karein</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="card-body">
              {dueTodayList.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 10px' }}>
                  <CheckCircle size={36} color="var(--success)" />
                  <h4>Aaj Koi Qist Due Nahi Hai</h4>
                  <p>Aane wali tareekhon ki qistain dekhne ke liye Payments tab kholein.</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Mobile</th>
                        <th>Qist Raqam</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dueTodayList.slice(0, 5).map((item, idx) => (
                        <tr key={idx}>
                          <td>
                            <strong>{item.customer?.name}</strong>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {item.customer?.phone}
                            </div>
                          </td>
                          <td style={{ fontSize: 12 }}>{item.plan.mobileTitle}</td>
                          <td>
                            <span className="badge badge-blue">
                              {formatPKR(item.installment.amountDue)}
                            </span>
                          </td>
                          <td>
                            <Link href="/payments" className="btn btn-primary btn-sm">
                              <Banknote size={12} />
                              <span>Wasool</span>
                            </Link>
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
