import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { FolderKanban, Plus, Milestone, Send, RefreshCw, Users, CheckCircle } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const ProjectManagerDashboard: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const res = await apiRequest<any>('/api/v1/project-manager/projects');
    if (res.success) setProjects(res.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Client Delivery & Project Management"
        description="Client project portfolios, milestone deliverables, resource staffing, and client sign-off requests."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-sky-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-sky-400' : ''}`} />
            <span>Sync Portfolio</span>
          </button>
        }
      />

      <div className="space-y-6">
        {projects.map((proj, i) => (
          <ScrollReveal key={proj._id} variant="fade-up" index={i} hoverEffect>
            <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4 hover:border-sky-500/30 transition">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold text-white tracking-tight">{proj.name}</h3>
                    <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                      {proj.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{proj.description}</p>
                  <div className="text-xs text-slate-400 mt-2 flex items-center gap-4">
                    <span>
                      Client: <strong className="text-slate-200">{proj.clientOrgId?.name}</strong>
                    </span>
                    <span>|</span>
                    <span>
                      Budget:{' '}
                      <strong className="text-emerald-400 font-mono font-semibold">
                        ${(proj.budgetCents / 100).toLocaleString()} USD
                      </strong>
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold font-mono uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {proj.status}
                </span>
              </div>

              {/* Progress Bar Visual for Milestones */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Sprint Completion Velocity</span>
                  <span className="text-sky-400 font-semibold">78% ON SCHEDULE</span>
                </div>
                <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full"
                    style={{ width: '78%' }}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5">
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  <span>Assigned Team Members ({proj.teamMemberUserIds?.length || 0})</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {proj.teamMemberUserIds?.map((tm: any) => (
                    <span
                      key={tm._id}
                      className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 font-medium"
                    >
                      {tm.fullName} <span className="text-slate-500 font-mono text-[11px]">({tm.email})</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
};
