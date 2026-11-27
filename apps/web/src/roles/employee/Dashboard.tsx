import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Clock, Laptop, FileText, CheckCircle, LogIn, LogOut, RefreshCw, Sparkles } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const EmployeeDashboard: React.FC = () => {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [payslips, setPayslips] = useState<any[]>([]);
  const [assets, setAssets] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const aRes = await apiRequest<any>('/api/v1/employee/attendance/my-history');
    if (aRes.success) setAttendance(aRes.data);

    const pRes = await apiRequest<any>('/api/v1/employee/my/payslips');
    if (pRes.success) setPayslips(pRes.data);

    const asRes = await apiRequest<any>('/api/v1/employee/my/assets');
    if (asRes.success) setAssets(asRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleClockIn() {
    const res = await apiRequest('/api/v1/employee/attendance/clock-in', { method: 'POST' });
    if (res.success) {
      setMessage('Successfully clocked in for today!');
      loadData();
    } else {
      setMessage(res.error?.message || 'Clock in failed');
    }
  }

  async function handleClockOut() {
    const res = await apiRequest('/api/v1/employee/attendance/clock-out', { method: 'POST' });
    if (res.success) {
      setMessage('Successfully clocked out for today!');
      loadData();
    } else {
      setMessage(res.error?.message || 'Clock out failed');
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Employee Self-Service Portal"
        description="Daily attendance punch clock, monthly payslips, assigned hardware inventory, and correction filing."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-blue-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
            <span>Sync Records</span>
          </button>
        }
      />

      {message && (
        <ScrollReveal variant="fade-down">
          <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-xl text-xs font-medium flex items-center gap-2 shadow-lg">
            <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
            <span>{message}</span>
          </div>
        </ScrollReveal>
      )}

      {/* Clock In / Out Banner */}
      <ScrollReveal variant="fade-up" index={0} hoverEffect>
        <div className="p-6 rounded-xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border border-slate-800/80 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-white text-base">Today's Attendance Punch</h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">Recorded using company timezone with UTC verification</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleClockIn}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition transform active:scale-95"
            >
              <LogIn className="w-4 h-4" /> Check In
            </button>
            <button
              onClick={handleClockOut}
              className="px-5 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-rose-600/20 transition transform active:scale-95"
            >
              <LogOut className="w-4 h-4" /> Check Out
            </button>
          </div>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* My Payslips */}
        <ScrollReveal variant="fade-up" index={1}>
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4 h-full">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <FileText className="w-4 h-4" />
                </div>
                <span>My Issued Payslips</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{payslips.length} ISSUED</span>
            </div>

            <div className="divide-y divide-slate-800/80 text-xs">
              {payslips.length === 0 ? (
                <div className="py-8 text-center text-slate-500">No issued payslips yet.</div>
              ) : (
                payslips.map((ps, i) => (
                  <ScrollReveal key={ps._id} variant="slide-right" index={i}>
                    <div className="py-3.5 flex justify-between items-center hover:bg-slate-800/30 px-2 rounded-lg transition">
                      <div>
                        <div className="font-semibold text-slate-100">
                          {ps.payrollRunId?.periodId?.name || 'Monthly Payslip'}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Gross: ${(ps.grossSalaryCents / 100).toLocaleString()} | Deductions: -${(ps.deductionsCents / 100).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold font-mono text-emerald-400 text-sm">
                          ${(ps.netSalaryCents / 100).toLocaleString()} USD
                        </div>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">{ps.status}</span>
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Assigned Hardware Assets */}
        <ScrollReveal variant="fade-up" index={2}>
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4 h-full">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <Laptop className="w-4 h-4" />
                </div>
                <span>My Assigned Hardware & Devices</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{assets.length} DEVICES</span>
            </div>

            <div className="divide-y divide-slate-800/80 text-xs">
              {assets.length === 0 ? (
                <div className="py-8 text-center text-slate-500">No hardware currently assigned.</div>
              ) : (
                assets.map((ast, i) => (
                  <ScrollReveal key={ast._id} variant="slide-left" index={i}>
                    <div className="py-3.5 flex justify-between items-center hover:bg-slate-800/30 px-2 rounded-lg transition">
                      <div>
                        <div className="font-semibold text-slate-100">{ast.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          Tag: {ast.assetTag} | S/N: {ast.serialNumber}
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-mono font-semibold">
                        {ast.status}
                      </span>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
