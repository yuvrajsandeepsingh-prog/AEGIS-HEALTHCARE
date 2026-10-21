import React, { useState } from 'react';
import {
  TrendingUp,
  BarChart3,
  Calendar,
  CheckCircle2,
  Users,
  Award,
  Info,
  ShieldCheck,
  Star,
  Activity,
  HeartPulse
} from 'lucide-react';
import { DoctorMetrics } from '../../types';

interface DoctorAnalyticsChartsProps {
  metrics: DoctorMetrics;
  doctorName: string;
}

export const DoctorAnalyticsCharts: React.FC<DoctorAnalyticsChartsProps> = ({
  metrics,
  doctorName
}) => {
  const [timeRange, setTimeRange] = useState<'30d' | '6m' | '1y' | 'all'>('1y');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  // Time-range encounter simulation multipliers
  const rangeMultiplier = timeRange === '30d' ? 0.08 : timeRange === '6m' ? 0.48 : timeRange === '1y' ? 1.0 : 1.35;

  const encounterTimelineData = [
    { month: 'Nov 2025', count: Math.round(230 * rangeMultiplier), surgeries: Math.round(28 * rangeMultiplier), consults: Math.round(162 * rangeMultiplier), followUps: Math.round(40 * rangeMultiplier) },
    { month: 'Dec 2025', count: Math.round(210 * rangeMultiplier), surgeries: Math.round(24 * rangeMultiplier), consults: Math.round(150 * rangeMultiplier), followUps: Math.round(36 * rangeMultiplier) },
    { month: 'Jan 2026', count: Math.round(265 * rangeMultiplier), surgeries: Math.round(32 * rangeMultiplier), consults: Math.round(185 * rangeMultiplier), followUps: Math.round(48 * rangeMultiplier) },
    { month: 'Feb 2026', count: Math.round(245 * rangeMultiplier), surgeries: Math.round(30 * rangeMultiplier), consults: Math.round(170 * rangeMultiplier), followUps: Math.round(45 * rangeMultiplier) },
    { month: 'Mar 2026', count: Math.round(280 * rangeMultiplier), surgeries: Math.round(35 * rangeMultiplier), consults: Math.round(195 * rangeMultiplier), followUps: Math.round(50 * rangeMultiplier) },
    { month: 'Apr 2026', count: Math.round(290 * rangeMultiplier), surgeries: Math.round(36 * rangeMultiplier), consults: Math.round(202 * rangeMultiplier), followUps: Math.round(52 * rangeMultiplier) },
    { month: 'May 2026', count: Math.round(275 * rangeMultiplier), surgeries: Math.round(34 * rangeMultiplier), consults: Math.round(190 * rangeMultiplier), followUps: Math.round(51 * rangeMultiplier) },
    { month: 'Jun 2026', count: Math.round(295 * rangeMultiplier), surgeries: Math.round(38 * rangeMultiplier), consults: Math.round(204 * rangeMultiplier), followUps: Math.round(53 * rangeMultiplier) },
    { month: 'Jul 2026', count: Math.round(285 * rangeMultiplier), surgeries: Math.round(35 * rangeMultiplier), consults: Math.round(198 * rangeMultiplier), followUps: Math.round(52 * rangeMultiplier) },
    { month: 'Aug 2026', count: Math.round(310 * rangeMultiplier), surgeries: Math.round(39 * rangeMultiplier), consults: Math.round(216 * rangeMultiplier), followUps: Math.round(55 * rangeMultiplier) },
    { month: 'Sep 2026', count: Math.round(305 * rangeMultiplier), surgeries: Math.round(37 * rangeMultiplier), consults: Math.round(212 * rangeMultiplier), followUps: Math.round(56 * rangeMultiplier) },
    { month: 'Oct 2026', count: Math.round(320 * rangeMultiplier), surgeries: Math.round(41 * rangeMultiplier), consults: Math.round(221 * rangeMultiplier), followUps: Math.round(58 * rangeMultiplier) }
  ];

  const maxMonthlyCount = Math.max(...encounterTimelineData.map((d) => d.count), 1);

  // Workload proportions
  const totalEncountersShown = encounterTimelineData.reduce((acc, d) => acc + d.count, 0);
  const totalSurgeriesShown = encounterTimelineData.reduce((acc, d) => acc + d.surgeries, 0);
  const totalConsultsShown = encounterTimelineData.reduce((acc, d) => acc + d.consults, 0);
  const totalFollowUpsShown = encounterTimelineData.reduce((acc, d) => acc + d.followUps, 0);

  const surgeryPct = Math.round((totalSurgeriesShown / Math.max(1, totalEncountersShown)) * 100);
  const consultsPct = Math.round((totalConsultsShown / Math.max(1, totalEncountersShown)) * 100);
  const followUpsPct = 100 - surgeryPct - consultsPct;

  return (
    <div className="space-y-6">
      {/* Date Filter & Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
        <div>
          <h4 className="text-sm font-bold text-slate-900">Clinical Performance Analytics</h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified encounter data & institutional audit outcomes for {doctorName}
          </p>
        </div>

        {/* Interactive Segmented Filter Controls */}
        <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 text-xs">
          {(
            [
              { id: '30d', label: 'Last 30 Days' },
              { id: '6m', label: '6 Months' },
              { id: '1y', label: 'Rolling 12 Months' },
              { id: 'all', label: 'All-Time' }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTimeRange(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                timeRange === item.id
                  ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Differentiated Core Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Total Encounters</span>
          <span className="text-xl font-extrabold text-slate-900 mt-1 block">
            {Math.round(metrics.totalEncounters * rangeMultiplier).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Recorded visits</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Unique Patients</span>
          <span className="text-xl font-extrabold text-teal-800 mt-1 block">
            {Math.round(metrics.uniquePatients * rangeMultiplier).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Distinct individuals</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Current Inpatients</span>
          <span className="text-xl font-extrabold text-indigo-800 mt-1 block">
            {metrics.currentlyAssignedPatients}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Active bed workload</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Consultations</span>
          <span className="text-xl font-extrabold text-slate-900 mt-1 block">
            {Math.round(metrics.completedConsultations * rangeMultiplier).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Completed evaluations</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Follow-Up Completion</span>
          <span className="text-xl font-extrabold text-emerald-800 mt-1 block">
            {metrics.followUpCompletionRate}%
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Post-op adherence</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200">
          <span className="text-[11px] font-medium text-slate-500 block">Pending Care Tasks</span>
          <span className="text-xl font-extrabold text-amber-800 mt-1 block">
            {metrics.pendingCareTasks}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Order reconciliation</span>
        </div>
      </div>

      {/* Chart 1: Patient Encounters Over Time */}
      <div className="p-5 bg-white rounded-2xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-indigo-700" />
              <span>Patient Encounters Over Time</span>
            </h5>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Monthly breakdown of surgical interventions, consultations, and post-discharge follow-ups
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600 inline-block"></span> Consultations
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-teal-600 inline-block"></span> Surgeries / Procedures
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block"></span> Follow-ups
            </span>
          </div>
        </div>

        {/* Interactive Stacked Bar Chart */}
        <div className="pt-2">
          <div className="h-48 flex items-end gap-2 sm:gap-3 border-b border-slate-200 pb-2">
            {encounterTimelineData.map((item) => {
              const totalHeightPct = Math.round((item.count / maxMonthlyCount) * 100);
              const isHovered = hoveredMonth === item.month;

              return (
                <div
                  key={item.month}
                  onMouseEnter={() => setHoveredMonth(item.month)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                >
                  {/* Tooltip */}
                  {isHovered && (
                    <div className="absolute bottom-full mb-2 z-20 bg-slate-900 text-white text-[11px] p-2.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none min-w-[140px]">
                      <div className="font-bold text-slate-100 border-b border-slate-800 pb-1 mb-1">
                        {item.month}
                      </div>
                      <div className="text-slate-300 flex justify-between gap-2">
                        <span>Total:</span>
                        <strong className="text-white">{item.count}</strong>
                      </div>
                      <div className="text-slate-300 flex justify-between gap-2">
                        <span>Consults:</span>
                        <strong className="text-indigo-300">{item.consults}</strong>
                      </div>
                      <div className="text-slate-300 flex justify-between gap-2">
                        <span>Surgeries:</span>
                        <strong className="text-teal-300">{item.surgeries}</strong>
                      </div>
                      <div className="text-slate-300 flex justify-between gap-2">
                        <span>Follow-ups:</span>
                        <strong className="text-amber-300">{item.followUps}</strong>
                      </div>
                    </div>
                  )}

                  {/* Stacked Bar */}
                  <div
                    style={{ height: `${totalHeightPct}%` }}
                    className={`w-full max-w-[28px] rounded-t-md overflow-hidden flex flex-col justify-end transition-all ${
                      isHovered ? 'ring-2 ring-indigo-500 ring-offset-1 scale-102' : 'opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div
                      style={{ height: `${Math.round((item.followUps / item.count) * 100)}%` }}
                      className="bg-amber-500 w-full"
                    />
                    <div
                      style={{ height: `${Math.round((item.surgeries / item.count) * 100)}%` }}
                      className="bg-teal-600 w-full"
                    />
                    <div
                      style={{ height: `${Math.round((item.consults / item.count) * 100)}%` }}
                      className="bg-indigo-600 w-full flex-1"
                    />
                  </div>

                  <span className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-1 truncate max-w-full">
                    {item.month.split(' ')[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 font-mono">
            <span>Range: {encounterTimelineData[0].month}</span>
            <span>Monthly Encounter Volume Range: 0 – {maxMonthlyCount} visits</span>
            <span>Latest: {encounterTimelineData[encounterTimelineData.length - 1].month}</span>
          </div>
        </div>
      </div>

      {/* Two-Column Analytics: Workload Distribution & Derived Service Quality */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Workload Breakdown */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-teal-700" />
              <span>Workload Allocation Distribution</span>
            </h5>
            <span className="text-xs text-slate-500 font-mono">
              N = {totalEncountersShown.toLocaleString()} encounters
            </span>
          </div>

          {/* Visual distribution bar */}
          <div className="h-4 rounded-xl overflow-hidden flex bg-slate-100">
            <div
              style={{ width: `${consultsPct}%` }}
              className="bg-indigo-600 h-full transition-all"
              title={`Consultations: ${consultsPct}%`}
            />
            <div
              style={{ width: `${surgeryPct}%` }}
              className="bg-teal-600 h-full transition-all"
              title={`Surgical / Interventional: ${surgeryPct}%`}
            />
            <div
              style={{ width: `${followUpsPct}%` }}
              className="bg-amber-500 h-full transition-all"
              title={`Follow-ups: ${followUpsPct}%`}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs pt-1">
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500 block text-[11px]">Consultations</span>
              <strong className="text-slate-900 text-sm block mt-0.5">{consultsPct}%</strong>
              <span className="text-[10px] text-slate-400 block">{totalConsultsShown.toLocaleString()} visits</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500 block text-[11px]">Surgeries & O.R.</span>
              <strong className="text-teal-900 text-sm block mt-0.5">{surgeryPct}%</strong>
              <span className="text-[10px] text-slate-400 block">{totalSurgeriesShown.toLocaleString()} cases</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500 block text-[11px]">Follow-Up Clinic</span>
              <strong className="text-amber-900 text-sm block mt-0.5">{followUpsPct}%</strong>
              <span className="text-[10px] text-slate-400 block">{totalFollowUpsShown.toLocaleString()} visits</span>
            </div>
          </div>
        </div>

        {/* Consistent Quality Derivation Card */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Documented Service Quality Score</span>
            </h5>
            <span className="text-xs font-mono font-bold text-slate-900">
              {metrics.serviceQualityScore} / 10 · {metrics.serviceQualityScorePct}% / 100
            </span>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {metrics.scoreExplanation}
          </p>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1">
            <div className="font-semibold text-slate-800 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-slate-500" />
              <span>Score Calculation Methodology</span>
            </div>
            <p>
              Both scales are derived strictly from the same weighted clinical governance formula:
              <br />
              <code className="text-slate-800 font-mono text-[10px]">
                Score = (ReadmissionPrevention × 0.25) + (PatientClarity × 0.25) + (InfectionControl × 0.20) + (MARCompliance × 0.15) + (PeerAudit × 0.15)
              </code>
            </p>
          </div>
        </div>
      </div>

      {/* Clinical Outcome & Patient Feedback Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Clinical Outcome Rate with Numerator & Denominator */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Audited Clinical Outcome Rate</span>
            </h5>
            <span className="text-sm font-black text-emerald-800">
              {metrics.clinicalOutcomeRate}%
            </span>
          </div>

          <div className="p-3 bg-emerald-50/70 border border-emerald-100 rounded-xl text-xs space-y-1.5">
            <div className="text-emerald-950 font-semibold flex items-center justify-between">
              <span>Metric Specification:</span>
              <span className="font-mono text-[11px]">308 / 312 Cases</span>
            </div>
            <p className="text-emerald-900 text-[11px] leading-relaxed">
              {metrics.clinicalOutcomeDefinition}
            </p>
          </div>

          <div className="text-[11px] text-slate-500 space-y-1">
            <span className="font-semibold text-slate-700 block">Governance Limitations & Context:</span>
            <p>
              • Data reflects surgical interventions performed at St. Jude Main Hospital during rolling 12 months.
              <br />
              • Excludes emergent palliative triage cases where curative intent was not medically viable.
            </p>
          </div>
        </div>

        {/* Patient Feedback */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>Verified Patient Experience Feedback</span>
            </h5>
            <div className="flex items-center gap-1 text-slate-900 font-extrabold text-sm">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>{metrics.patientFeedbackScore} / 5.0</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span>Based on <strong>{metrics.patientFeedbackCount}</strong> verified post-care submissions</span>
            <span>·</span>
            <span>Response rate: <strong>84.2%</strong></span>
          </div>

          {/* Feedback categories */}
          <div className="space-y-2 pt-1 text-xs">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-600">Bedside Manner & Empathy</span>
                <span className="font-bold text-slate-900">4.9 / 5.0</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full w-[98%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-600">Clarity of Explanation & Consent Instructions</span>
                <span className="font-bold text-slate-900">5.0 / 5.0</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-teal-600 rounded-full w-[100%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-slate-600">Post-Op Availability & Follow-Up Responsiveness</span>
                <span className="font-bold text-slate-900">4.8 / 5.0</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full w-[96%]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
