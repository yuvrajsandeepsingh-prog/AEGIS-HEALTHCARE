import React, { useState } from 'react';
import {
  Clock,
  Search,
  Users,
  Eye,
  Building2,
  ChevronRight,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { Patient } from '../../types';
import { healthStore } from '../../services/healthStore';

interface DoctorFollowupsViewProps {
  patients: Patient[];
  onSelectPatient: (patientId: string, tab?: string) => void;
}

export const DoctorFollowupsView: React.FC<DoctorFollowupsViewProps> = ({
  patients,
  onSelectPatient
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter patients with follow-up requirements (post-discharge, outpatient follow-up, or scheduled appointments)
  const followupPatients = patients.filter((patient) => {
    const isPostDischarge = patient.admissionStatus === 'post_discharge';
    const hasAppointments = healthStore.getAppointments(patient.id).length > 0;
    return isPostDischarge || hasAppointments;
  });

  const filtered = followupPatients.filter((patient) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        patient.name.toLowerCase().includes(q) ||
        patient.mrn.toLowerCase().includes(q) ||
        (patient.diagnosis || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Post-Discharge & Outpatient Follow-up Roster
              </h3>
              <p className="text-xs text-slate-500">
                Outpatient surgical wound checks, recovery milestones, and post-operative dietary advancement
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-500 font-medium">
            <strong className="text-slate-900">{filtered.length}</strong> follow-up cases active
          </span>
        </div>

        <div className="relative flex-1 max-w-md pt-2 border-t border-slate-100">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search follow-ups by patient, MRN, or diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {filtered.map((patient) => {
          const appts = healthStore.getAppointments(patient.id);
          const nextAppt = appts.find((a) => a.status === 'scheduled');
          const meds = healthStore.getMedications(patient.id);

          return (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient.id, 'overview')}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3 hover:border-teal-300 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center font-bold shrink-0">
                    {patient.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{patient.name}</h4>
                    <p className="text-[11px] font-mono text-slate-500">MRN: {patient.mrn} · {patient.age}y {patient.gender}</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-800 border border-indigo-200">
                  {patient.admissionStatus === 'post_discharge' ? 'Post-Discharge' : 'Outpatient'}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                <span className="font-bold text-[10px] uppercase text-slate-400 block">Primary Diagnosis & Setting</span>
                <p className="font-semibold text-slate-900">{patient.diagnosis}</p>
              </div>

              {nextAppt ? (
                <div className="p-2.5 bg-teal-50/60 rounded-xl border border-teal-200 text-teal-950 space-y-0.5">
                  <span className="font-bold text-[10px] uppercase text-teal-700 block">Next Scheduled Follow-up</span>
                  <p className="font-bold">{nextAppt.date} at {nextAppt.time}</p>
                  <p className="text-[11px] text-teal-800">{nextAppt.notes}</p>
                </div>
              ) : (
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-600 text-[11px]">
                  <span>Routine follow-up milestone in progress</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500 font-medium">{meds.length} active prescriptions</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPatient(patient.id, 'overview');
                  }}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-2xs flex items-center gap-1 shrink-0"
                >
                  <span>Open Chart</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
