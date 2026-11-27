import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Settings, UserPlus, ShieldAlert, Check, RefreshCw, Key, Shield } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal } from '../../shared/animation';

export const AdminDashboard: React.FC = () => {
  const [settings, setSettings] = useState<any>(null);
  const [memberships, setMemberships] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('developer');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function loadData() {
    setLoading(true);
    const sRes = await apiRequest<any>('/api/v1/admin/company/settings');
    if (sRes.success) setSettings(sRes.data);

    const mRes = await apiRequest<any>('/api/v1/admin/memberships');
    if (mRes.success) setMemberships(mRes.data);

    const aRes = await apiRequest<any>('/api/v1/admin/audit/logs');
    if (aRes.success) setAuditLogs(aRes.data);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiRequest('/api/v1/admin/company/settings', {
      method: 'PUT',
      body: {
        legalName: settings.legalName,
        timezone: settings.timezone,
        currency: settings.currency,
        billingSettings: settings.billingSettings,
      },
    });
    if (res.success) {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !fullName) return;
    const res = await apiRequest('/api/v1/admin/memberships/invite', {
      method: 'POST',
      body: { email, fullName, role, department: 'General' },
    });
    if (res.success) {
      setEmail('');
      setFullName('');
      loadData();
    }
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Dedicated Admin Workspace"
        description="Company governance, user authorization policies, tenant settings, and immutable audit logs."
        actions={
          <button
            onClick={loadData}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
            <span>Sync Audit Logs</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Form */}
        <ScrollReveal variant="fade-up" index={0} className="lg:col-span-1">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Settings className="w-4 h-4" />
              </div>
              <span>Tenant Configuration</span>
            </div>

            {savedSuccess && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                <Check className="w-4 h-4" /> Configuration saved successfully.
              </div>
            )}

            {settings && (
              <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Organization Legal Name</label>
                  <input
                    type="text"
                    value={settings.legalName || ''}
                    onChange={(e) => setSettings({ ...settings, legalName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Accounting Currency</label>
                  <input
                    type="text"
                    value={settings.currency || ''}
                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Operational Timezone</label>
                  <input
                    type="text"
                    value={settings.timezone || ''}
                    onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Billing Tax ID / VAT</label>
                  <input
                    type="text"
                    value={settings.billingSettings?.taxId || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        billingSettings: { ...settings.billingSettings, taxId: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition shadow-md shadow-indigo-600/20"
                >
                  Save Governance Policies
                </button>
              </form>
            )}
          </div>
        </ScrollReveal>

        {/* Invite User & Role Management */}
        <ScrollReveal variant="fade-up" index={1} className="lg:col-span-2">
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-6">
            <div className="flex items-center gap-2 text-white font-semibold text-base border-b border-slate-800 pb-3">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                <UserPlus className="w-4 h-4" />
              </div>
              <span>Provision & Invite Team Member</span>
            </div>

            <form onSubmit={handleInvite} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="md:col-span-1">
                <label className="text-slate-400 block mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g., Ada Lovelace"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-slate-400 block mb-1 font-medium">Corporate Email</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1 font-medium">Assigned Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-100"
                >
                  <option value="developer">Developer</option>
                  <option value="team-lead">Team Lead</option>
                  <option value="project-manager">Project Manager</option>
                  <option value="hr">HR</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="payroll-officer">Payroll Officer</option>
                  <option value="finance-officer">Finance Officer</option>
                  <option value="asset-manager">Asset Manager</option>
                  <option value="client">Client</option>
                </select>
              </div>
              <div className="md:col-span-4 pt-1">
                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition shadow-md shadow-indigo-600/20"
                >
                  Issue RBAC Membership & Invite
                </button>
              </div>
            </form>

            {/* Active Memberships Table */}
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Active Tenant Memberships</span>
                <span className="font-mono text-slate-400">{memberships.length} ACTIVE USERS</span>
              </div>
              <div className="border border-slate-800 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 font-mono text-[11px] sticky top-0">
                    <tr>
                      <th className="p-2.5">User</th>
                      <th className="p-2.5">Email</th>
                      <th className="p-2.5">Role</th>
                      <th className="p-2.5">Department</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {memberships.map((m) => (
                      <tr key={m._id} className="hover:bg-slate-800/40">
                        <td className="p-2.5 font-medium text-white">{m.userId?.fullName}</td>
                        <td className="p-2.5 text-slate-400 font-mono text-[11px]">{m.userId?.email}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {m.role}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-400">{m.department || 'General'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Immutable Audit Logs Stream with Viewport Scroll Reveal */}
      <ScrollReveal variant="fade-up" delay={0.25}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-white font-semibold text-base">
              <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <span>Immutable Security & Audit Trail</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-mono text-emerald-400 font-semibold">STREAM ACTIVE</span>
            </div>
          </div>

          <div className="border border-slate-800 rounded-lg overflow-hidden max-h-72 overflow-y-auto font-mono text-xs">
            <div className="divide-y divide-slate-800/70">
              {auditLogs.map((log, i) => (
                <div
                  key={log._id || i}
                  className="p-3 hover:bg-slate-800/40 transition flex items-center justify-between gap-4 text-slate-300"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.method === 'POST'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : log.method === 'PATCH' || log.method === 'PUT'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                      }`}
                    >
                      {log.method || 'ACTION'}
                    </span>
                    <span className="text-slate-100 font-semibold">{log.endpoint || log.action}</span>
                    <span className="text-slate-400 text-[11px] hidden sm:inline">
                      by {log.userId?.fullName || log.userId?.email || 'System'}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
