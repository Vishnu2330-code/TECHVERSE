import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { FolderGit2, Receipt, CheckCircle, AlertCircle, RefreshCw, Send, Sparkles } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const ClientDashboard: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const pRes = await apiRequest<any>('/api/v1/client/portal/projects');
    if (pRes.success) setProjects(pRes.data);

    const iRes = await apiRequest<any>('/api/v1/client/portal/invoices');
    if (iRes.success) setInvoices(iRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleConfirmPay(invoiceId: string) {
    const res = await apiRequest(`/api/v1/client/portal/invoices/${invoiceId}/confirm-pay`, {
      method: 'POST',
      body: { reference: `CLIENT-WIRE-${Date.now()}` },
    });
    if (res.success) {
      setMessage('Payment confirmation notification dispatched to Finance Officer!');
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Client Portal & Deliverables"
        description="Authorized engineering progress telemetry, deliverable sign-offs, and organization billing invoices."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            <span>Sync Client Data</span>
          </button>
        }
      />

      {message && (
        <ScrollReveal variant="fade-down">
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl text-xs font-medium flex items-center gap-2 shadow-lg">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{message}</span>
          </div>
        </ScrollReveal>
      )}

      {/* Client Projects Grid */}
      <ScrollReveal variant="fade-up" index={0}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <FolderGit2 className="w-4 h-4" />
              </div>
              <span>Active Delivery Projects</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{projects.length} CONTRACTS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj, i) => (
              <ScrollReveal key={proj._id} variant="slide-right" index={i} hoverEffect>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-indigo-500/30 transition space-y-2.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm text-slate-100">{proj.name}</h4>
                      <p className="text-xs text-indigo-400 font-mono mt-0.5">{proj.code}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{proj.description}</p>
                  <div className="text-xs text-slate-400 pt-1 border-t border-slate-900">
                    Project Manager: <strong className="text-slate-200">{proj.projectManagerUserId?.fullName}</strong>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Organization Invoices */}
      <ScrollReveal variant="fade-up" index={1}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Receipt className="w-4 h-4" />
              </div>
              <span>Organization Invoices & Accounts Payable</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{invoices.length} INVOICES</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Invoice #</th>
                  <th className="p-3.5">Issue Date</th>
                  <th className="p-3.5">Due Date</th>
                  <th className="p-3.5">Total Amount</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono font-semibold text-indigo-400">{inv.invoiceNumber}</td>
                    <td className="p-3.5 text-slate-400 font-mono">{new Date(inv.issueDate).toLocaleDateString()}</td>
                    <td className="p-3.5 text-slate-400 font-mono">{new Date(inv.dueDate).toLocaleDateString()}</td>
                    <td className="p-3.5 font-bold font-mono text-white">${(inv.totalCents / 100).toLocaleString()} USD</td>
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
                    <td className="p-3.5 text-right">
                      {inv.status === 'ISSUED' && (
                        <button
                          onClick={() => handleConfirmPay(inv._id)}
                          className="px-3 py-1 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded text-[11px] font-medium transition shadow"
                        >
                          Notify Payment Sent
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
