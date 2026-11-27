import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { TrendingUp, Users, FolderGit2, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const CeoDashboard: React.FC = () => {
  const [kpis, setKpis] = useState<any>(null);
  const [pendingApprovals, setPendingApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const kpiRes = await apiRequest<any>('/api/v1/ceo/dashboard/kpis');
    if (kpiRes.success && kpiRes.data) {
      setKpis(kpiRes.data);
    }
    const apprRes = await apiRequest<any>('/api/v1/ceo/payroll/approvals');
    if (apprRes.success && apprRes.data) {
      setPendingApprovals(apprRes.data);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSignoff(id: string) {
    const res = await apiRequest(`/api/v1/ceo/payroll/approvals/${id}/signoff`, { method: 'POST' });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Dynamic Scroll Header */}
      <StickyScrollHeader
        title="Executive Overview"
        description="High-level business performance, financial telemetry, and critical executive sign-offs."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/70 hover:border-amber-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Sync Telemetry</span>
          </button>
        }
      />

      {/* KPI Metric Cards with Staggered Viewport Reveal & 3D Tilt */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ScrollReveal variant="3d-tilt" index={0} hoverEffect>
          <div className="p-5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-300" />
            <div className="flex items-center justify-between text-slate-400 mb-2 relative z-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Revenue</span>
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-100 relative z-10">
              ${((kpis?.totalRevenueCents || 4500000) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <span className="text-[11px] text-emerald-400 font-medium relative z-10 block mt-1">
              +14.2% from last quarter
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="3d-tilt" index={1} hoverEffect>
          <div className="p-5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-300" />
            <div className="flex items-center justify-between text-slate-400 mb-2 relative z-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Projects</span>
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <FolderGit2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-100 relative z-10">
              {kpis?.activeProjectsCount ?? 3}
            </div>
            <span className="text-[11px] text-indigo-400 font-medium relative z-10 block mt-1">
              100% on-track delivery
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="3d-tilt" index={2} hoverEffect>
          <div className="p-5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 rounded-full blur-2xl group-hover:bg-sky-500/20 transition-all duration-300" />
            <div className="flex items-center justify-between text-slate-400 mb-2 relative z-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Headcount</span>
              <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-slate-100 relative z-10">
              {kpis?.activeEmployeesCount ?? 14}
            </div>
            <span className="text-[11px] text-slate-400 font-medium relative z-10 block mt-1">
              Across Engineering & Delivery
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="3d-tilt" index={3} hoverEffect>
          <div className="p-5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all duration-300" />
            <div className="flex items-center justify-between text-slate-400 mb-2 relative z-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Executive Approvals</span>
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-amber-400 relative z-10">
              {kpis?.pendingPayrollCount ?? pendingApprovals.length}
            </div>
            <span className="text-[11px] text-amber-400 font-medium relative z-10 block mt-1">
              Requires CEO signoff
            </span>
          </div>
        </ScrollReveal>
      </div>

      {/* CEO Approvals Queue with Scroll Reveal */}
      <ScrollReveal variant="fade-up" delay={0.2}>
        <div className="rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl overflow-hidden">
          <div className="p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <span>Pending Executive Payroll Approvals</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono font-semibold">
                  {pendingApprovals.length} RUNS
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Reviewed by Finance Officer, awaiting final executive signoff
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-800/70">
            {pendingApprovals.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span>All executive payroll runs have been approved. Zero backlog.</span>
              </div>
            ) : (
              pendingApprovals.map((run, i) => (
                <ScrollReveal key={run._id} variant="slide-right" index={i}>
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors">
                    <div>
                      <div className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                        <span>{run.periodId?.name || 'Monthly Payroll Run'}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-mono">
                          ID: {run._id?.slice(-6)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        Total Net:{' '}
                        <strong className="text-emerald-400 font-mono font-semibold text-sm">
                          ${(run.totalNetCents / 100).toLocaleString()}
                        </strong>{' '}
                        | Initiated by: {run.initiatedByUserId?.fullName || 'Payroll Officer'}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSignoff(run._id)}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-semibold rounded-lg shadow-lg shadow-emerald-600/20 transition transform active:scale-95"
                    >
                      Authorize & Issue
                    </button>
                  </div>
                </ScrollReveal>
              ))
            )}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
