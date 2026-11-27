import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Briefcase, UserCheck, Calendar, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const RecruiterDashboard: React.FC = () => {
  const [openings, setOpenings] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [salaryMin, setSalaryMin] = useState(100000);
  const [salaryMax, setSalaryMax] = useState(150000);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const oRes = await apiRequest<any>('/api/v1/recruiter/openings');
    if (oRes.success) setOpenings(oRes.data);

    const aRes = await apiRequest<any>('/api/v1/recruiter/applications');
    if (aRes.success) setApplications(aRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateOpening(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/recruiter/openings', {
      method: 'POST',
      body: {
        title,
        department,
        employmentType: 'Full-Time',
        requirements: ['TypeScript', 'Node.js', 'System Architecture'],
        minExperienceYears: 4,
        salaryMinCents: salaryMin * 100,
        salaryMaxCents: salaryMax * 100,
        currency: 'USD',
      },
    });
    if (res.success) {
      setShowCreateModal(false);
      setTitle('');
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Hiring Pipeline & Talent Acquisition"
        description="Job openings, candidate tracking, interview schedules, and digital offer preparation."
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateModal(!showCreateModal)}
              className="px-4 py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-pink-600/20 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>{showCreateModal ? 'Close Form' : 'Create Opening'}</span>
            </button>
            <button
              onClick={loadData}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-pink-500/40 text-slate-300 hover:text-white transition"
              title="Refresh Pipeline"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-pink-400' : ''}`} />
            </button>
          </div>
        }
      />

      {showCreateModal && (
        <ScrollReveal variant="fade-down">
          <div className="p-6 rounded-xl bg-slate-900/95 backdrop-blur-md border border-pink-500/30 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-sm">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span>Post New Corporate Job Opening</span>
            </div>
            <form onSubmit={handleCreateOpening} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <input
                type="text"
                placeholder="Job Title (e.g., Senior Cloud Architect)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-pink-500"
                required
              />
              <input
                type="text"
                placeholder="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-pink-500"
                required
              />
              <input
                type="number"
                placeholder="Min Salary ($)"
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
                className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-pink-500"
              />
              <button
                type="submit"
                className="py-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white rounded-lg font-semibold transition shadow-md shadow-pink-600/20"
              >
                Publish Opening
              </button>
            </form>
          </div>
        </ScrollReveal>
      )}

      {/* Applications Pipeline Table */}
      <ScrollReveal variant="fade-up" index={0}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-pink-500/10 text-pink-400">
                <UserCheck className="w-4 h-4" />
              </div>
              <span>Candidate Applications Funnel</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{applications.length} CANDIDATES</span>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px]">
                <tr>
                  <th className="p-3.5">Candidate</th>
                  <th className="p-3.5">Job Opening</th>
                  <th className="p-3.5">Stage</th>
                  <th className="p-3.5">Offer Status</th>
                  <th className="p-3.5">Applied Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-300">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-medium text-white">{app.candidateUserId?.fullName}</td>
                    <td className="p-3.5 text-slate-300">{app.jobOpeningId?.title}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-pink-500/10 text-pink-400 border border-pink-500/20 font-semibold">
                        {app.status}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {app.offerDetails ? (
                        <span className="text-emerald-400 font-semibold font-mono">
                          ${(app.offerDetails.salaryCents / 100).toLocaleString()} USD
                        </span>
                      ) : (
                        <span className="text-slate-500 font-mono">—</span>
                      )}
                    </td>
                    <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ScrollReveal>

      {/* Job Postings Grid */}
      <ScrollReveal variant="fade-up" index={1}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between text-white font-semibold text-base border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Briefcase className="w-4 h-4" />
              </div>
              <span>Active Job Postings</span>
            </div>
            <span className="text-xs font-mono text-slate-400">{openings.length} POSITIONS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openings.map((op, i) => (
              <ScrollReveal key={op._id} variant="slide-right" index={i} hoverEffect>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-pink-500/30 transition space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm text-slate-100">{op.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono">
                        {op.department} • {op.employmentType}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                      {op.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono pt-1">
                    Comp: ${(op.salaryRange.minCents / 100).toLocaleString()} – ${(op.salaryRange.maxCents / 100).toLocaleString()} USD
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
