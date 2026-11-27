import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Users, UserCheck, Clock, Check, X, RefreshCw, UserPlus } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const HrDashboard: React.FC = () => {
  const [employees, setEmployees] = useState<any[]>([]);
  const [checklists, setChecklists] = useState<any[]>([]);
  const [corrections, setCorrections] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const eRes = await apiRequest<any>('/api/v1/hr/employees');
    if (eRes.success) setEmployees(eRes.data);

    const cRes = await apiRequest<any>('/api/v1/hr/onboarding/checklists');
    if (cRes.success) setChecklists(cRes.data);

    const aRes = await apiRequest<any>('/api/v1/hr/attendance/corrections');
    if (aRes.success) setCorrections(aRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleReviewCorrection(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await apiRequest(`/api/v1/hr/attendance/corrections/${id}/review`, {
      method: 'POST',
      body: { status, reviewNote: `Reviewed by HR on ${new Date().toLocaleDateString()}` },
    });
    if (res.success) {
      loadData();
    }
  }

  async function handleToggleOnboarding(checklistId: string, taskId: string, current: boolean) {
    const res = await apiRequest(`/api/v1/hr/onboarding/checklists/${checklistId}`, {
      method: 'PATCH',
      body: { taskId, isCompleted: !current },
    });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="HR Operations & Personnel"
        description="Employee directory, onboarding task enforcement, attendance correction approvals, and offboarding."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-rose-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-rose-400' : ''}`} />
            <span>Sync Directory</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Attendance Corrections Queue */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                  <Clock className="w-4 h-4" />
                </div>
                <span>Attendance Corrections</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                {corrections.filter((c) => c.status === 'PENDING').length} PENDING
              </span>
            </div>

            <div className="divide-y divide-slate-800/80 text-xs">
              {corrections.filter((c) => c.status === 'PENDING').length === 0 ? (
                <div className="py-8 text-center text-slate-500">No pending correction requests.</div>
              ) : (
                corrections
                  .filter((c) => c.status === 'PENDING')
                  .map((c, i) => (
                    <ScrollReveal key={c._id} variant="slide-right" index={i}>
                      <div className="py-3.5 space-y-2">
                        <div className="flex justify-between font-medium text-slate-200">
                          <span>{c.userId?.fullName}</span>
                          <span className="text-slate-400 font-mono text-[11px]">{c.date}</span>
                        </div>
                        <p className="text-slate-400 italic bg-slate-950/60 p-2 rounded border border-slate-800/80">
                          "{c.reason}"
                        </p>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleReviewCorrection(c._id, 'APPROVED')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-medium flex items-center gap-1 transition"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            onClick={() => handleReviewCorrection(c._id, 'REJECTED')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[11px] font-medium flex items-center gap-1 transition"
                          >
                            <X className="w-3 h-3" /> Reject
                          </button>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Onboarding Checklists */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                  <UserCheck className="w-4 h-4" />
                </div>
                <span>Active Employee Onboarding Checklists</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{checklists.length} IN TRANSIT</span>
            </div>

            <div className="space-y-4">
              {checklists.map((ch, i) => (
                <ScrollReveal key={ch._id} variant="slide-left" index={i}>
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition">
                    <div className="flex justify-between items-center mb-3">
                      <div className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                        <span>{ch.employeeProfileId?.userId?.fullName || 'New Hire'}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {ch.employeeProfileId?.employeeCode}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-rose-500/10 text-rose-300 border border-rose-500/20">
                        {ch.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {ch.tasks?.map((t: any) => (
                        <label
                          key={t._id}
                          className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800/80 cursor-pointer hover:bg-slate-800/40 transition"
                        >
                          <input
                            type="checkbox"
                            checked={t.isCompleted}
                            onChange={() => handleToggleOnboarding(ch._id, t._id, t.isCompleted)}
                            className="rounded border-slate-700 text-rose-600 focus:ring-0"
                          />
                          <span className={t.isCompleted ? 'line-through text-slate-500' : 'text-slate-300'}>
                            {t.title}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Employee Directory Table */}
      <ScrollReveal variant="fade-up" delay={0.25}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Users className="w-4 h-4" />
              </div>
              <span>Active Employee Profiles</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{employees.length} HEADCOUNT</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Code</th>
                  <th className="p-3.5">Name</th>
                  <th className="p-3.5">Job Title</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {employees.map((e) => (
                  <tr key={e._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono text-rose-400 font-semibold">{e.employeeCode}</td>
                    <td className="p-3.5 font-medium text-white">{e.userId?.fullName}</td>
                    <td className="p-3.5 text-slate-300">{e.jobTitle}</td>
                    <td className="p-3.5 text-slate-400">{e.department}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {e.employmentStatus}
                      </span>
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
