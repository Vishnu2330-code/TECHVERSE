import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { CheckSquare, Clock, Check, X, Plus, RefreshCw, Users } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const TeamLeadDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [timesheets, setTimesheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const tRes = await apiRequest<any>('/api/v1/team-lead/team/tasks');
    if (tRes.success) setTasks(tRes.data);

    const tsRes = await apiRequest<any>('/api/v1/team-lead/team/timesheets');
    if (tsRes.success) setTimesheets(tsRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleReviewTask(taskId: string, status: 'ACCEPTED' | 'IN_PROGRESS') {
    const res = await apiRequest(`/api/v1/team-lead/team/tasks/${taskId}/review`, {
      method: 'PATCH',
      body: { status },
    });
    if (res.success) {
      loadData();
    }
  }

  async function handleApproveTimesheet(id: string, status: 'APPROVED' | 'REJECTED') {
    const res = await apiRequest(`/api/v1/team-lead/team/timesheets/${id}/approve`, {
      method: 'POST',
      body: { status },
    });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Engineering Team Lead Board"
        description="Review developer task deliverables, assign sprint tasks, and verify weekly developer timesheets."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-purple-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-purple-400' : ''}`} />
            <span>Sync Squad Board</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Team Timesheets Review Queue */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                  <Clock className="w-4 h-4" />
                </div>
                <span>Timesheets Pending Approval</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                {timesheets.filter((t) => t.status === 'SUBMITTED').length} PENDING
              </span>
            </div>

            <div className="space-y-3">
              {timesheets.filter((t) => t.status === 'SUBMITTED').length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">All submitted timesheets approved!</div>
              ) : (
                timesheets
                  .filter((t) => t.status === 'SUBMITTED')
                  .map((ts, i) => (
                    <ScrollReveal key={ts._id} variant="slide-right" index={i}>
                      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 transition space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-xs text-slate-100">{ts.userId?.fullName}</div>
                            <div className="text-[11px] text-slate-400 font-mono">Week of {ts.weekStartDate}</div>
                          </div>
                          <span className="text-xs font-mono font-bold text-purple-400">
                            {Math.round(ts.totalMinutes / 60)} hrs
                          </span>
                        </div>
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleApproveTimesheet(ts._id, 'APPROVED')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-medium flex items-center gap-1 transition shadow"
                          >
                            <Check className="w-3 h-3" /> Approve
                          </button>
                          <button
                            onClick={() => handleApproveTimesheet(ts._id, 'REJECTED')}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-[11px] font-medium flex items-center gap-1 transition shadow"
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

        {/* Sprint Tasks Table */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <span>Sprint Task Board</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{tasks.length} SPRINT ITEMS</span>
            </div>

            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                  <tr>
                    <th className="p-3.5">Task</th>
                    <th className="p-3.5">Assigned To</th>
                    <th className="p-3.5">Priority</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Review Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 font-medium text-white">
                        <div>{task.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{task.projectId?.name}</div>
                      </td>
                      <td className="p-3.5 text-slate-300">{task.assignedToUserId?.fullName || 'Unassigned'}</td>
                      <td className="p-3.5">
                        <span className="text-amber-400 font-mono text-[11px]">{task.priority}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                          {task.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {task.status === 'IN_REVIEW' ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleReviewTask(task._id, 'ACCEPTED')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-medium transition shadow"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleReviewTask(task._id, 'IN_PROGRESS')}
                              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[11px] font-medium transition shadow"
                            >
                              Rework
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-500 font-mono">—</span>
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
    </div>
  );
};
