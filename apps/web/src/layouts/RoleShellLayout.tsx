import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../shared/context/AuthContext';
import { RoleSlug } from '@techverse/contracts';
import {
  Building2,
  Shield,
  LogOut,
  Sparkles,
} from 'lucide-react';
import {
  ScrollExperienceProvider,
  useScrollExperience,
  ScrollProgressBar,
  ParallaxAmbientBackdrop,
  ScrollToTopFab,
  getRoleTheme,
} from '../shared/animation';

const ShellInnerContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, activeCompany, activeMembership, availableMemberships, switchRole, logout } =
    useAuth();
  const { containerRef, roleTheme, isScrolled } = useScrollExperience();

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* Ambient Parallax Backdrop */}
      <ParallaxAmbientBackdrop />

      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-950/70 backdrop-blur-xl flex flex-col justify-between z-20 relative">
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center px-6 border-b border-slate-800/80 gap-3">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 3 }}
              className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30 text-sm"
            >
              TV
            </motion.div>
            <div>
              <span className="font-bold text-base tracking-wide text-white block">TECHVERSE</span>
              <span className="text-[10px] uppercase font-semibold text-indigo-400 tracking-wider">
                Enterprise ERP
              </span>
            </div>
          </div>

          {/* Active Tenant Card */}
          <div className="p-4 border-b border-slate-800/60 bg-slate-900/30">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Active Tenant</span>
            </div>
            <div className="font-semibold text-sm text-slate-200 truncate">
              {activeCompany?.legalName || 'No Company Selected'}
            </div>
          </div>

          {/* Assigned Roles List with Sliding Spring Pill */}
          <div className="p-4">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              <span>Assigned Roles</span>
              <span className="text-[10px] text-slate-400 font-mono">
                {availableMemberships.length} ROLES
              </span>
            </div>
            <div className="space-y-1 relative">
              {availableMemberships.map((m) => {
                const isActive = m.role === activeMembership?.role;
                const mTheme = getRoleTheme(m.role);

                return (
                  <button
                    key={m.id}
                    onClick={() => switchRole(m.role as RoleSlug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors relative z-10 ${
                      isActive ? 'text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {/* Animated Sliding Highlight Pill */}
                    {isActive && (
                      <motion.div
                        layoutId="activeRoleIndicator"
                        className="absolute inset-0 rounded-lg bg-indigo-600/20 border border-indigo-500/30 z-[-1]"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}

                    <span className="capitalize">{m.role.replace('-', ' ')}</span>
                    {isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full shadow-[0_0_8px_currentColor]"
                        style={{ backgroundColor: mTheme.progressGradient.includes('#10b981') ? '#34d399' : '#818cf8' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-900/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs shadow-md">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-medium text-slate-200 truncate">{user?.fullName}</div>
                <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 rounded-md transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top Header */}
        <header
          className={`h-16 px-8 flex items-center justify-between transition-colors duration-200 border-b ${
            isScrolled
              ? 'bg-slate-950/90 backdrop-blur-xl border-slate-800/90 shadow-md'
              : 'bg-slate-900/20 backdrop-blur-md border-slate-800/60'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border ${roleTheme.badgeClass}`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Role: {activeMembership?.role}</span>
            </span>
            <span className="text-slate-600 text-xs">|</span>
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span>{roleTheme.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400 font-mono">
            <span>
              Tenant: <strong className="text-slate-200 font-sans">{activeCompany?.legalName || 'TechVerse'}</strong>
            </span>
            <span>
              Currency: <strong className="text-slate-200 font-sans">{activeCompany?.currency || 'USD'}</strong>
            </span>
            <span>
              TZ: <strong className="text-slate-200 font-sans">{activeCompany?.timezone || 'UTC'}</strong>
            </span>
          </div>
        </header>

        {/* Scroll Progress Bar at Content Top */}
        <ScrollProgressBar />

        {/* Content Viewport */}
        <main
          ref={containerRef}
          className="flex-1 overflow-y-auto px-8 py-6 relative scroll-smooth will-change-transform"
        >
          {children}
        </main>

        {/* Floating Scroll Action Button */}
        <ScrollToTopFab />
      </div>
    </div>
  );
};

export const RoleShellLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeMembership } = useAuth();

  return (
    <ScrollExperienceProvider role={activeMembership?.role}>
      <ShellInnerContent>{children}</ShellInnerContent>
    </ScrollExperienceProvider>
  );
};
