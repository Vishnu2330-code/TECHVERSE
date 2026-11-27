import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api/client';
import { Sparkles, Calendar, CheckCircle2, FileCheck, Award, Briefcase, Clock } from 'lucide-react';
import { StickyScrollHeader, ScrollReveal, ScrollTimeline, TimelineStep } from '../../shared/animation';

export const CandidateDashboard: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [message, setMessage] = useState('');

  async function loadData() {
    const aRes = await apiRequest<any>('/api/v1/candidate/my/applications');
    if (aRes.success) setApplications(aRes.data);

    const iRes = await apiRequest<any>('/api/v1/candidate/my/interviews');
    if (iRes.success) setInterviews(iRes.data);

    const oRes = await apiRequest<any>('/api/v1/candidate/my/offers');
    if (oRes.success) setOffers(oRes.data);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAcceptOffer(appId: string) {
    const res = await apiRequest(`/api/v1/candidate/my/offers/${appId}/accept`, {
      method: 'POST',
    });
    if (res.success) {
      setMessage('Offer accepted! Welcome aboard to TECHVERSE! HR will contact you for onboarding.');
      loadData();
    }
  }

  // Generate dynamic recruitment journey steps for the animated ScrollTimeline
  const journeySteps: TimelineStep[] = [
    {
      id: 'step-applied',
      title: 'Digital Application Lodged',
      subtitle: `${applications.length} position(s) active in the TECHVERSE enterprise recruitment pipeline.`,
      status: applications.length > 0 ? 'completed' : 'in_progress',
      badge: 'VERIFIED',
    },
    {
      id: 'step-interview',
      title: 'Technical & System Architecture Assessment',
      subtitle: interviews.length > 0
        ? `${interviews.length} interview round(s) scheduled with lead engineers.`
        : 'Screening in progress with talent team.',
      status: interviews.length > 0 ? 'completed' : 'pending',
      badge: 'TECHNICAL ROUND',
    },
    {
      id: 'step-offer',
      title: 'Official Executive Employment Offer',
      subtitle: offers.length > 0
        ? `Executive offer issued: ${offers[0]?.jobOpeningId?.title || 'Engineering Role'}`
        : 'Pending final interview debrief.',
      status: offers.length > 0 ? (offers[0]?.status === 'OFFER_ACCEPTED' ? 'completed' : 'in_progress') : 'pending',
      badge: 'OFFER LETTER',
    },
    {
      id: 'step-onboarding',
      title: 'Corporate Onboarding & Badge Provisioning',
      subtitle: offers.some((o) => o.status === 'OFFER_ACCEPTED')
        ? 'Active onboarding checklist unlocked in HR system.'
        : 'Unlocks upon formal offer acceptance.',
      status: offers.some((o) => o.status === 'OFFER_ACCEPTED') ? 'completed' : 'pending',
      badge: 'ORIENTATION',
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Sticky Scroll Header */}
      <StickyScrollHeader
        title="Candidate Opportunity Portal"
        description="Track submitted job applications, interview schedules, and digital employment offers."
      />

      {message && (
        <ScrollReveal variant="fade-down">
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-sm font-medium flex items-center gap-3 shadow-lg shadow-emerald-500/10">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <span>{message}</span>
          </div>
        </ScrollReveal>
      )}

      {/* Employment Offers Banner with High-Impact Gradient & Scroll Reveal */}
      {offers.length > 0 && (
        <ScrollReveal variant="scale-up">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white font-semibold text-base">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Official Employment Offers</span>
            </div>

            {offers.map((off) => (
              <div
                key={off._id}
                className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/70 via-indigo-950/50 to-slate-900 border border-purple-500/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden"
              >
                <div className="space-y-2">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider font-mono">
                    {off.status.replace('_', ' ')}
                  </span>
                  <h4 className="text-xl font-bold text-white tracking-tight">{off.jobOpeningId?.title}</h4>
                  <div className="text-xs text-slate-300 flex items-center gap-4">
                    <span>
                      Annual Compensation:{' '}
                      <strong className="text-emerald-400 text-sm font-mono">
                        ${(off.offerDetails?.salaryCents / 100).toLocaleString()} USD / yr
                      </strong>
                    </span>
                    <span>|</span>
                    <span>Start Date: <strong className="text-slate-100">{new Date(off.offerDetails?.startDate).toLocaleDateString()}</strong></span>
                  </div>
                </div>

                {off.status === 'OFFER_SENT' ? (
                  <button
                    onClick={() => handleAcceptOffer(off._id)}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/25 transition transform active:scale-95 shrink-0"
                  >
                    Accept Offer & Join TECHVERSE
                  </button>
                ) : (
                  <span className="px-4 py-2 bg-emerald-500/20 text-emerald-300 rounded-xl text-xs font-semibold border border-emerald-500/30 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Offer Accepted!
                  </span>
                )}
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* Recruitment Journey Scroll Timeline */}
      <ScrollReveal variant="fade-up" delay={0.15}>
        <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-white font-semibold text-base border-b border-slate-800 pb-3">
            <Award className="w-4 h-4 text-purple-400" />
            <span>Application Progress Timeline</span>
          </div>

          <ScrollTimeline steps={journeySteps} />
        </div>
      </ScrollReveal>

      {/* Interviews & Applications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Scheduled Interviews */}
        <ScrollReveal variant="fade-up" index={0}>
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4 h-full">
            <div className="flex items-center gap-2 text-white font-semibold text-base border-b border-slate-800 pb-3">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>Scheduled Interviews</span>
            </div>

            <div className="space-y-3">
              {interviews.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">No interviews scheduled yet.</div>
              ) : (
                interviews.map((iv, i) => (
                  <ScrollReveal key={iv._id} variant="slide-right" index={i}>
                    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="font-semibold text-xs text-white">{iv.stage}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {iv.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{new Date(iv.scheduledAt).toLocaleString()} ({iv.durationMinutes} min)</span>
                      </div>
                    </div>
                  </ScrollReveal>
                ))
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Submitted Applications */}
        <ScrollReveal variant="fade-up" index={1}>
          <div className="p-6 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-800/80 shadow-xl space-y-4 h-full">
            <div className="flex items-center gap-2 text-white font-semibold text-base border-b border-slate-800 pb-3">
              <Briefcase className="w-4 h-4 text-purple-400" />
              <span>Active Job Applications</span>
            </div>

            <div className="space-y-3">
              {applications.length === 0 ? (
                <div className="py-8 text-center text-slate-500 text-xs">No active applications found.</div>
              ) : (
                applications.map((app, i) => (
                  <ScrollReveal key={app._id} variant="slide-left" index={i}>
                    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="font-semibold text-xs text-white">{app.jobOpeningId?.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          {app.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Department: {app.jobOpeningId?.department} | Applied: {new Date(app.createdAt).toLocaleDateString()}
                      </div>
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
