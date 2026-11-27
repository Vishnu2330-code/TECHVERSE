import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Receipt, CheckCircle, CreditCard, Send, FilePlus, RefreshCw, DollarSign } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const FinanceOfficerDashboard: React.FC = () => {
  const [billingQueue, setBillingQueue] = useState<any>({ timesheetWeeks: [], unbilledMilestones: [] });
  const [invoices, setInvoices] = useState<any[]>([]);
  const [payrollReviews, setPayrollReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const bRes = await apiRequest<any>('/api/v1/finance-officer/billing/queue');
    if (bRes.success) setBillingQueue(bRes.data);

    const iRes = await apiRequest<any>('/api/v1/finance-officer/invoices');
    if (iRes.success) setInvoices(iRes.data);

    const pRes = await apiRequest<any>('/api/v1/finance-officer/payroll/reviews');
    if (pRes.success) setPayrollReviews(pRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleApprovePayroll(id: string) {
    const res = await apiRequest(`/api/v1/finance-officer/payroll/reviews/${id}/approve`, {
      method: 'POST',
    });
    if (res.success) {
      loadData();
    }
  }

  async function handleIssueInvoice(id: string) {
    const res = await apiRequest(`/api/v1/finance-officer/invoices/${id}/issue`, {
      method: 'POST',
    });
    if (res.success) {
      loadData();
    }
  }

  async function handleRecordPayment(invoiceId: string, amountCents: number) {
    const res = await apiRequest(`/api/v1/finance-officer/invoices/${invoiceId}/payments`, {
      method: 'POST',
      body: {
        amountCents,
        currency: 'USD',
        method: 'BANK_TRANSFER',
        reference: `WIRE-${Date.now().toString().slice(-6)}`,
        paymentDate: new Date().toISOString().slice(0, 10),
      },
    });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Finance & Billing Management"
        description="Review billable delivery milestones, generate client invoices, record payments, and audit payroll batches."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-emerald-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Sync Accounts</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Unbilled Milestones Queue */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                  <FilePlus className="w-4 h-4" />
                </div>
                <span>Unbilled Deliverables</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {billingQueue.unbilledMilestones?.length || 0} READY
              </span>
            </div>

            <div className="space-y-3">
              {billingQueue.unbilledMilestones?.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">No unbilled milestones available.</div>
              ) : (
                billingQueue.unbilledMilestones?.map((m: any, i: number) => (
                  <ScrollReveal key={m._id} variant="slide-right" index={i}>
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-semibold text-xs text-slate-100">{m.title}</div>
                          <div className="text-[11px] text-slate-400">{m.projectId?.name}</div>
                        </div>
                        <span className="text-xs font-bold font-mono text-emerald-400">
                          ${(m.amountCents / 100).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Payroll Review Queue (Separation of duties) */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <span>Submitted Payroll Runs for Finance Approval</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{payrollReviews.length} BATCHES</span>
            </div>

            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                  <tr>
                    <th className="p-3.5">Period</th>
                    <th className="p-3.5">Initiated By</th>
                    <th className="p-3.5">Total Net</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {payrollReviews.map((pr) => (
                    <tr key={pr._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-medium text-white">{pr.periodId?.name}</td>
                      <td className="p-3.5 text-slate-300">{pr.initiatedByUserId?.fullName}</td>
                      <td className="p-3.5 font-mono font-semibold text-emerald-400">
                        ${(pr.totalNetCents / 100).toLocaleString()}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                          {pr.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {pr.status === 'SUBMITTED_FOR_REVIEW' && (
                          <button
                            onClick={() => handleApprovePayroll(pr._id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-medium transition shadow"
                          >
                            Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Invoices Ledger */}
      <ScrollReveal variant="fade-up" delay={0.25}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Receipt className="w-4 h-4" />
              </div>
              <span>Client Accounts Receivable & Invoices</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{invoices.length} INVOICES</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Client Organization</th>
                  <th className="p-3.5">Total Amount</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-indigo-400">{inv.invoiceNumber}</td>
                    <td className="p-3.5 font-medium text-white">{inv.clientOrgId?.name}</td>
                    <td className="p-3.5 font-mono font-bold text-slate-100">
                      ${(inv.totalCents / 100).toLocaleString()} USD
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right flex items-center justify-end gap-2">
                      {inv.status === 'DRAFT' && (
                        <button
                          onClick={() => handleIssueInvoice(inv._id)}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] transition shadow"
                        >
                          Issue
                        </button>
                      )}
                      {inv.status === 'ISSUED' && (
                        <button
                          onClick={() => handleRecordPayment(inv._id, inv.totalCents)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] flex items-center gap-1 font-medium transition shadow"
                        >
                          <CreditCard className="w-3 h-3" /> Record Payment
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
