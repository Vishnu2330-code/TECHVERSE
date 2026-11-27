import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Code2, Clock, Send, Play, CheckCircle2, Terminal, RefreshCw } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const DeveloperDashboard: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [timesheetWeeks, setTimesheetWeeks] = useState<any[]>([]);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [logMinutes, setLogMinutes] = useState(60);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const tRes = await apiRequest<any>('/api/v1/developer/my/tasks');
    if (tRes.success) setTasks(tRes.data);

    const tsRes = await apiRequest<any>('/api/v1/developer/timesheets/my-weeks');
    if (tsRes.success) setTimesheetWeeks(tsRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleUpdateStatus(taskId: string, status: string) {
    const res = await apiRequest(`/api/v1/developer/my/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: { status },
    });
    if (res.success) {
      loadData();
    }
  }

  async function handleLogTime(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTask) return;
    const res = await apiRequest('/api/v1/developer/timesheets/log', {
      method: 'POST',
      body: {
        date: new Date().toISOString().slice(0, 10),
        projectId: selectedTask.projectId?._id,
        taskId: selectedTask._id,
        durationMinutes: logMinutes,
        isBillable: true,
        description: description || 'Sprint implementation & code review',
      },
    });
    if (res.success) {
      setDescription('');
      setSelectedTask(null);
      loadData();
    }
  }

  async function handleSubmitTimesheet(weekStartDate: string) {
    const res = await apiRequest('/api/v1/developer/timesheets/submit', {
      method: 'POST',
      body: { weekStartDate },
    });
    if (res.success) {
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Dynamic Scroll Header */}
      <StickyScrollHeader
        title="Developer Workspace"
        description="Active sprint tasks, work progress updates, time tracking logs, and weekly timesheet submissions."
        actions={
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-cyan-500/30 text-cyan-400 font-mono text-[11px] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              <span>{tasks.filter((t) => t.status === 'IN_PROGRESS').length} IN PROGRESS</span>
            </span>
            <button
              onClick={loadData}
              disabled={loading}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-500/40 text-slate-300 hover:text-white transition"
              title="Refresh Sprint Board"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Log Time Card */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
                  <Clock className="w-4 h-4" />
                </div>
                <span>Log Daily Engineering Time</span>
              </div>
            </div>

            {selectedTask ? (
              <form onSubmit={handleLogTime} className="space-y-3.5 text-xs">
                <div className="p-3 rounded-lg bg-slate-950/80 border border-cyan-500/30 text-slate-200">
                  <div className="text-[10px] text-cyan-400 font-mono uppercase">Selected Task</div>
                  <div className="font-semibold text-white mt-0.5">{selectedTask.title}</div>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Duration (Minutes)</label>
                  <input
                    type="number"
                    step="15"
                    value={logMinutes}
                    onChange={(e) => setLogMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Work Description / Commit Note</label>
                  <input
                    type="text"
                    placeholder="e.g., Implemented JWT context middleware"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg font-semibold transition shadow-md shadow-cyan-600/20"
                  >
                    Save Time Entry
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2">
                <Terminal className="w-8 h-8 text-slate-600" />
                <span>Select any task from the sprint board below to log active development time.</span>
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* My Weekly Timesheets */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Send className="w-4 h-4" />
                </div>
                <span>My Weekly Timesheets</span>
              </div>
              <span className="text-xs font-mono text-slate-400 font-normal">
                {timesheetWeeks.length} WEEKS RECORDED
              </span>
            </div>

            <div className="space-y-3">
              {timesheetWeeks.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">No timesheets recorded yet.</div>
              ) : (
                timesheetWeeks.map((tw, i) => (
                  <ScrollReveal key={tw._id} variant="slide-right" index={i}>
                    <div className="p-3.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex justify-between items-center hover:border-slate-700 transition">
                      <div>
                        <div className="font-semibold text-xs text-slate-200">Week of {tw.weekStartDate}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Logged: <strong className="text-cyan-400 font-mono">{Math.round(tw.totalMinutes / 60)} hrs</strong> ({tw.entries?.length || 0} entries)
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                            tw.status === 'APPROVED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          }`}
                        >
                          {tw.status}
                        </span>
                        {tw.status === 'DRAFT' && (
                          <button
                            onClick={() => handleSubmitTimesheet(tw.weekStartDate)}
                            className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded text-xs font-medium shadow transition"
                          >
                            Submit to Lead
                          </button>
                        )}
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* My Assigned Tasks Table */}
      <ScrollReveal variant="fade-up" delay={0.25}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Code2 className="w-4 h-4" />
              </div>
              <span>Assigned Sprint Tasks</span>
            </div>
            <span className="text-xs font-mono text-slate-400 font-normal">{tasks.length} SPRINT ITEMS</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Task Details</th>
                  <th className="p-3.5">Project</th>
                  <th className="p-3.5">Time Logged</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {tasks.map((task, i) => (
                  <tr
                    key={task._id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      selectedTask?._id === task._id ? 'bg-indigo-950/30' : ''
                    }`}
                  >
                    <td className="p-3.5 font-medium text-white">{task.title}</td>
                    <td className="p-3.5 text-slate-400">{task.projectId?.name}</td>
                    <td className="p-3.5 font-mono text-cyan-400">
                      {Math.round(task.loggedMinutes / 60)} / {Math.round(task.estimatedMinutes / 60)} hrs
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-medium font-mono border border-slate-700/60">
                        {task.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedTask(task)}
                        className="px-2.5 py-1 bg-cyan-600/20 text-cyan-300 hover:bg-cyan-600/30 border border-cyan-500/30 rounded text-[11px] font-medium transition"
                      >
                        Log Time
                      </button>
                      {task.status === 'TODO' && (
                        <button
                          onClick={() => handleUpdateStatus(task._id, 'IN_PROGRESS')}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] transition"
                        >
                          Start
                        </button>
                      )}
                      {task.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleUpdateStatus(task._id, 'IN_REVIEW')}
                          className="px-2.5 py-1 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white rounded text-[11px] font-medium shadow transition"
                        >
                          Submit PR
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
