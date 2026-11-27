import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Calculator, Send, FileSpreadsheet, CheckCircle, RefreshCw, Banknote } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const PayrollOfficerDashboard: React.FC = () => {
  const [periods, setPeriods] = useState<any[]>([]);
  const [runs, setRuns] = useState<any[]>([]);
  const [selectedRun, setSelectedRun] = useState<any>(null);
  const [payslips, setPayslips] = useState<any[]>([]);
  const [executing, setExecuting] = useState(false);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const pRes = await apiRequest<any>('/api/v1/payroll-officer/periods');
    if (pRes.success) setPeriods(pRes.data);

    const rRes = await apiRequest<any>('/api/v1/payroll-officer/runs');
    if (rRes.success) setRuns(rRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleExecuteRun(periodId: string) {
    setExecuting(true);
    const res = await apiRequest('/api/v1/payroll-officer/runs/execute', {
      method: 'POST',
      body: { periodId },
    });
    setExecuting(false);
    if (res.success) {
      loadData();
    }
  }

  async function handleViewPayslips(run: any) {
    setSelectedRun(run);
    const res = await apiRequest<any>(`/api/v1/payroll-officer/runs/${run._id}/payslips`);
    if (res.success) {
      setPayslips(res.data);
    }
  }

  async function handleSubmitForReview(runId: string) {
    const res = await apiRequest(`/api/v1/payroll-officer/runs/${runId}/submit`, {
      method: 'POST',
    });
    if (res.success) {
      loadData();
      setSelectedRun(null);
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Compensation & Payroll Processing"
        description="Calculate monthly compensation runs, review attendance deductions, and submit draft batches for review."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-teal-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Sync Ledger</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Periods & Action */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
                  <Calculator className="w-4 h-4" />
                </div>
                <span>Payroll Periods</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {periods.length} CYCLES
              </span>
            </div>

            <div className="space-y-3">
              {periods.map((p, i) => (
                <ScrollReveal key={p._id} variant="slide-right" index={i}>
                  <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="font-semibold text-xs text-slate-100">{p.name}</div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20 font-semibold">
                        {p.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {new Date(p.startDate).toLocaleDateString()} – {new Date(p.endDate).toLocaleDateString()}
                    </div>
                    <button
                      disabled={executing}
                      onClick={() => handleExecuteRun(p._id)}
                      className="w-full py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-teal-600/20 transition transform active:scale-95"
                    >
                      {executing ? 'Calculating Snapshot...' : 'Run Calculation Snapshot'}
                    </button>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Calculated Payroll Runs History */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <span>Payroll Runs History</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{runs.length} BATCHES</span>
            </div>

            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                  <tr>
                    <th className="p-3.5">Period</th>
                    <th className="p-3.5">Gross</th>
                    <th className="p-3.5">Net</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {runs.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-medium text-white">{r.periodId?.name}</td>
                      <td className="p-3.5 font-mono text-slate-300">${(r.totalGrossCents / 100).toLocaleString()}</td>
                      <td className="p-3.5 font-mono font-semibold text-teal-400">
                        ${(r.totalNetCents / 100).toLocaleString()}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 font-medium border border-slate-700">
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewPayslips(r)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] transition"
                        >
                          Payslips
                        </button>
                        {r.status === 'DRAFT' && (
                          <button
                            onClick={() => handleSubmitForReview(r._id)}
                            className="px-2.5 py-1 bg-teal-600 hover:bg-teal-500 text-white rounded text-[11px] font-medium transition"
                          >
                            Submit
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

      {/* Selected Payslips Breakdown */}
      {selectedRun && (
        <ScrollReveal variant="fade-up">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-teal-500/30 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-teal-400" />
                <h3 className="font-semibold text-white text-base">
                  Employee Payslips for {selectedRun.periodId?.name}
                </h3>
              </div>
              {selectedRun.status === 'DRAFT' && (
                <button
                  onClick={() => handleSubmitForReview(selectedRun._id)}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-lg text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Batch to Finance Officer
                </button>
              )}
            </div>

            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                  <tr>
                    <th className="p-3.5">Employee</th>
                    <th className="p-3.5">Days Worked</th>
                    <th className="p-3.5">Gross Salary</th>
                    <th className="p-3.5">Deductions / Tax</th>
                    <th className="p-3.5">Net Take-Home</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {payslips.map((ps) => (
                    <tr key={ps._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-medium text-white">{ps.userId?.fullName}</td>
                      <td className="p-3.5 font-mono text-slate-400">{ps.immutableSnapshot?.daysWorked ?? 22}</td>
                      <td className="p-3.5 font-mono text-slate-300">${(ps.grossSalaryCents / 100).toLocaleString()}</td>
                      <td className="p-3.5 font-mono text-rose-400">-${(ps.deductionsCents / 100).toLocaleString()}</td>
                      <td className="p-3.5 font-mono font-bold text-teal-400">
                        ${(ps.netSalaryCents / 100).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollReveal>
      )}
    </div>
  );
};
