import React from 'react';
import {
  Compass,
  CheckCircle2,
  Clock,
  Calendar,
  Building2,
  User,
  ShieldCheck,
  Activity,
  ArrowRight
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export const PatientJourney: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const journeyEvents = healthStore.getJourneyEvents(patient.id);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Longitudinal Hospital Encounter Tracker</span>
          <span>·</span>
          <span className="font-medium text-teal-700">Encounter #10492</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Hospital Care Journey
        </h1>
        <p className="text-xs text-slate-600">
          Documented clinical milestones from Surgical Admission to Post-Operative Home Recovery
        </p>

        {/* Status Pill */}
        <div className="pt-3 flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Discharged to Home Care (Recovery Day 4)</span>
          </span>
          <span className="text-xs text-slate-500">
            Admitted Oct 06, 2026 · Discharged Oct 09, 2026
          </span>
        </div>
      </div>

      {/* Timeline Journey Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative pl-6 sm:pl-8 border-l-2 border-teal-200 space-y-8">
          {journeyEvents.map((event, idx) => {
            const isCompleted = event.status === 'completed';
            const isUpcoming = event.status === 'upcoming';

            return (
              <div key={event.id} className="relative group">
                {/* Node icon on line */}
                <div
                  className={`absolute -left-[31px] sm:-left-[39px] top-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                    isCompleted
                      ? 'bg-teal-600 border-teal-100 text-white shadow-2xs'
                      : isUpcoming
                      ? 'bg-white border-dashed border-slate-400 text-slate-400'
                      : 'bg-indigo-600 border-indigo-200 text-white animate-pulse'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>

                {/* Event Card Content */}
                <div
                  className={`p-4 sm:p-5 rounded-xl border transition-all ${
                    isUpcoming
                      ? 'bg-slate-50/50 border-dashed border-slate-300'
                      : 'bg-slate-50/80 border-slate-200 hover:bg-white hover:shadow-xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
                        {event.stage.replace('_', ' ')}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900">{event.title}</h3>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      {new Date(event.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {event.description}
                  </p>

                  <div className="mt-2.5 p-3 rounded-lg bg-white border border-slate-200/80 text-xs text-slate-600 space-y-1">
                    <div className="flex items-center gap-1 font-semibold text-slate-800 text-[11px]">
                      <Activity className="w-3.5 h-3.5 text-teal-600" />
                      <span>Documented Clinical Observation:</span>
                    </div>
                    <p className="leading-relaxed italic">{event.clinicalNotes}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      Recorded by: <strong>{event.recordedByName}</strong> ({event.recordedByRole})
                    </span>
                    <span>Department: <strong>{event.department}</strong></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
