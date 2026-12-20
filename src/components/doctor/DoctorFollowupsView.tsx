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
import { formatShortClinicalDate, isAppointmentUpcoming } from '../../utils/clinicalDate';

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
          const simulatedDate = healthStore.getSimulatedDate();
          const appts = healthStore.getAppointments(patient.id);
          const nextAppt = appts
            .filter((a) => isAppointmentUpcoming(a, simulatedDate))
            .sort((a, b) => a.date.localeCompare(b.date))[0];
          const activeMedsCount = healthStore
            .getMedications(patient.id)
            .filter((m) => m.status === 'active').length;

          return (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient.id, 'overview')}
              className="bg-white p-5 rounded-[20px] border border-[#E2E8ED] space-y-3 hover:border-[#287C73]/50 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#E2E8ED] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] border border-[#CFE3DC] text-[#287C73] flex items-center justify-center font-semibold shrink-0">
                    {patient.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-[#1D1D1F] text-sm">{patient.name}</h4>
                    <p className="text-[11px] font-mono text-[#626B73]">MRN: {patient.mrn} · {patient.age}y {patient.gender}</p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]">
                  {patient.admissionStatus === 'post_discharge' ? 'Post-Discharge' : 'Outpatient'}
                </span>
              </div>

              <div className="p-2.5 bg-[#F5F5F7] rounded-xl border border-[#E2E8ED] space-y-1">
                <span className="font-semibold text-[10px] uppercase text-[#626B73] block">Primary Diagnosis & Setting</span>
                <p className="font-semibold text-[#1D1D1F]">{patient.diagnosis}</p>
              </div>

              {nextAppt ? (
                <div className="p-2.5 bg-[#E7F2EE]/55 rounded-xl border border-[#CFE3DC] text-[#1D1D1F] space-y-0.5">
                  <span className="font-semibold text-[10px] uppercase text-[#287C73] block">Next Scheduled Follow-up</span>
                  <p className="font-semibold">{formatShortClinicalDate(nextAppt.date)} at {nextAppt.time}</p>
                  <p className="text-[11px] text-[#626B73]">{nextAppt.notes}</p>
                </div>
              ) : (
                <div className="p-2.5 bg-[#F5F5F7] rounded-xl border border-[#E2E8ED] text-[#626B73] text-[11px]">
                  <span>No upcoming follow-up appointment scheduled</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-[#626B73] font-medium tabular-nums">
                  {activeMedsCount} active prescription{activeMedsCount === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPatient(patient.id, 'overview');
                  }}
                  className="px-3 py-1.5 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl text-xs flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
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
