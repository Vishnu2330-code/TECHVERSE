import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from './shared/context/AuthContext';
import { RoleShellLayout } from './layouts/RoleShellLayout';
import { Shield, Sparkles, ArrowRight, Lock, Mail } from 'lucide-react';
import { getRoleTheme } from './shared/animation';

// 13 Role Dashboards
import { CeoDashboard } from './roles/ceo/Dashboard';
import { AdminDashboard } from './roles/admin/Dashboard';
import { HrDashboard } from './roles/hr/Dashboard';
import { RecruiterDashboard } from './roles/recruiter/Dashboard';
import { PayrollOfficerDashboard } from './roles/payroll-officer/Dashboard';
import { FinanceOfficerDashboard } from './roles/finance-officer/Dashboard';
import { ProjectManagerDashboard } from './roles/project-manager/Dashboard';
import { TeamLeadDashboard } from './roles/team-lead/Dashboard';
import { DeveloperDashboard } from './roles/developer/Dashboard';
import { EmployeeDashboard } from './roles/employee/Dashboard';
import { AssetManagerDashboard } from './roles/asset-manager/Dashboard';
import { ClientDashboard } from './roles/client/Dashboard';
import { CandidateDashboard } from './roles/candidate/Dashboard';

export const App: React.FC = () => {
  const { user, activeMembership, loading, login } = useAuth();
  const [email, setEmail] = useState('dev@techverse.local');
  const [password, setPassword] = useState('Password123!');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400 relative overflow-hidden">
        {/* Ambient Loading Glows */}
        <div className="absolute w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl animate-pulse" />
        <div className="flex flex-col items-center gap-4 relative z-10">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin" />
            <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-lg shadow-indigo-500/50">
              TV
            </div>
          </div>
          <div className="text-center">
            <span className="text-xs font-semibold tracking-wider text-slate-200 block uppercase font-mono">
              TECHVERSE ERP
            </span>
            <span className="text-[11px] text-slate-500">Initializing dynamic telemetry workspace...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !activeMembership) {
    const rolePresets = [
      { label: 'CEO', email: 'ceo@techverse.local', role: 'ceo' },
      { label: 'Admin', email: 'admin@techverse.local', role: 'admin' },
      { label: 'HR', email: 'hr@techverse.local', role: 'hr' },
      { label: 'Recruiter', email: 'recruiter@techverse.local', role: 'recruiter' },
      { label: 'Payroll', email: 'payroll.officer@techverse.local', role: 'payroll-officer' },
      { label: 'Finance', email: 'finance.officer@techverse.local', role: 'finance-officer' },
      { label: 'Project Mgr', email: 'pm@techverse.local', role: 'project-manager' },
      { label: 'Team Lead', email: 'lead@techverse.local', role: 'team-lead' },
      { label: 'Developer', email: 'dev@techverse.local', role: 'developer' },
      { label: 'Employee', email: 'employee@techverse.local', role: 'employee' },
      { label: 'Asset Mgr', email: 'asset.manager@techverse.local', role: 'asset-manager' },
      { label: 'Client', email: 'client@acmeretail.com', role: 'client' },
      { label: 'Candidate', email: 'candidate@gmail.com', role: 'candidate' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError('');
      setIsSubmitting(true);
      const success = await login(email, password);
      setIsSubmitting(false);
      if (!success) {
        setLoginError('Invalid login credentials or unverified tenant account.');
      }
    };

    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Ambient Animated Light Orbs */}
        <motion.div
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -30, 20, 0],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-indigo-600/15 blur-[120px] pointer-events-none"
        />
        <motion.div
          animate={{
            x: [0, -40, 30, 0],
            y: [0, 30, -20, 0],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full bg-purple-600/15 blur-[120px] pointer-events-none"
        />

        {/* Geometric Background Grid */}
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:28px_28px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="w-full max-w-lg space-y-6 bg-slate-900/90 backdrop-blur-2xl border border-slate-800/80 p-8 rounded-3xl shadow-2xl relative z-10"
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="w-14 h-14 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center font-extrabold text-white text-2xl shadow-xl shadow-indigo-500/30 cursor-pointer"
            >
              TV
            </motion.div>
            <h1 className="text-2xl font-bold text-white tracking-tight">TECHVERSE ERP</h1>
            <p className="text-xs text-slate-400">Enterprise multi-tenant operations suite with live telemetry</p>
          </div>

          {loginError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium text-center"
            >
              {loginError}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                <span>Corporate Email</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Password</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                required
              />
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-xs tracking-wide transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Authenticate & Enter Workspace'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.button>
          </form>

          {/* Role Quick Switcher Presets */}
          <div className="border-t border-slate-800/80 pt-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              <span>Quick Role Presets</span>
              <span className="text-[10px] text-indigo-400 font-mono">13 ROLES</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {rolePresets.map((preset) => {
                const theme = getRoleTheme(preset.role);
                const isSelected = email === preset.email;

                return (
                  <motion.button
                    key={preset.label}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      setEmail(preset.email);
                      setPassword('Password123!');
                    }}
                    className={`px-2 py-2 rounded-lg border text-center truncate transition ${
                      isSelected
                        ? 'bg-indigo-600/20 text-white border-indigo-500/50 font-semibold shadow-sm'
                        : 'bg-slate-950/70 hover:bg-slate-800/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    {preset.label}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Active Role Dashboard Dispatcher with Smooth Page Glide Transitions
  function renderRoleDashboard() {
    switch (activeMembership?.role) {
      case 'ceo':
        return <CeoDashboard />;
      case 'admin':
        return <AdminDashboard />;
      case 'hr':
        return <HrDashboard />;
      case 'recruiter':
        return <RecruiterDashboard />;
      case 'payroll-officer':
        return <PayrollOfficerDashboard />;
      case 'finance-officer':
        return <FinanceOfficerDashboard />;
      case 'project-manager':
        return <ProjectManagerDashboard />;
      case 'team-lead':
        return <TeamLeadDashboard />;
      case 'developer':
        return <DeveloperDashboard />;
      case 'employee':
        return <EmployeeDashboard />;
      case 'asset-manager':
        return <AssetManagerDashboard />;
      case 'client':
        return <ClientDashboard />;
      case 'candidate':
        return <CandidateDashboard />;
      default:
        return (
          <div className="p-8 text-center text-slate-400">
            Unrecognized active role: {activeMembership?.role}
          </div>
        );
    }
  }

  return (
    <RoleShellLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMembership?.role}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {renderRoleDashboard()}
        </motion.div>
      </AnimatePresence>
    </RoleShellLayout>
  );
};
