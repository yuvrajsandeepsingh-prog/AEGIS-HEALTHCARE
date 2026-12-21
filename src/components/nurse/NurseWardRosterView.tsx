import React, { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, Home, Search, UserCheck } from 'lucide-react';
import { CareTask, HospitalBed, Patient } from '../../types';
import { formatPatientLocation } from '../../utils/clinicalDate';

interface NurseWardRosterViewProps {
  nurseWard: string;
  assignedPatients: Patient[];
  beds: HospitalBed[];
  careTasksByPatient: Record<string, CareTask[]>;
  onSelectPatient: (patientId: string) => void;
}

type RosterFilter = 'all' | 'inpatient' | 'observation' | 'home_outpatient';

export const NurseWardRosterView: React.FC<NurseWardRosterViewProps> = ({
  nurseWard,
  assignedPatients,
  beds,
  careTasksByPatient,
  onSelectPatient
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RosterFilter>('all');

  const bedByPatientId = useMemo(() => {
    const map: Record<string, HospitalBed> = {};
    beds.forEach((b) => {
      if (b.patientId) map[b.patientId] = b;
    });
    return map;
  }, [beds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignedPatients.filter((p) => {
      if (filter === 'inpatient' && p.admissionStatus !== 'admitted') return false;
      if (filter === 'observation' && p.admissionStatus !== 'observation') return false;
      if (
        filter === 'home_outpatient' &&
        p.admissionStatus !== 'post_discharge' &&
        p.admissionStatus !== 'outpatient'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        (p.roomNumber || '').toLowerCase().includes(q) ||
        (p.bedNumber || '').toLowerCase().includes(q)
      );
    });
  }, [assignedPatients, search, filter]);

  const inpatientGroup = filtered.filter(
    (p) => p.admissionStatus === 'admitted' || p.admissionStatus === 'observation'
  );
  const homeGroup = filtered.filter(
    (p) => p.admissionStatus === 'post_discharge' || p.admissionStatus === 'outpatient'
  );

  const renderRow = (patient: Patient, isInpatient: boolean) => {
    const bed = isInpatient ? bedByPatientId[patient.id] : undefined;
    const tasks = careTasksByPatient[patient.id] || [];
    const dueCount = tasks.filter(
      (t) => t.status === 'assigned' || t.status === 'in_progress'
    ).length;
    const normalizedMrn = (patient.mrn || '').replace(/^#+/, '');

    return (
      <tr
        key={patient.id}
        className="hover:bg-[#F5F5F7]/60 transition-colors cursor-pointer"
        onClick={() => onSelectPatient(patient.id)}
      >
        <td className="px-4 py-3">
          <div className="font-semibold text-[#1D1D1F]">{patient.name}</div>
          <div className="text-[11px] text-[#626B73]">
            MRN #{normalizedMrn} · {patient.age}y {patient.gender}
          </div>
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          {isInpatient ? (
            <div>
              <div className="font-medium text-[#1D1D1F]">
                {formatPatientLocation(patient, bed)}
              </div>
              {bed?.wardName && (
                <div className="text-xs text-[#586169]">{bed.wardName}</div>
              )}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2 py-0.5 rounded-md">
              <Home className="w-3 h-3" />
              {patient.admissionStatus === 'post_discharge'
                ? 'Home Care (Post-Discharge)'
                : 'Outpatient'}
            </span>
          )}
        </td>
        <td className="px-3 py-3 text-[#626B73] max-w-[260px] truncate">{patient.diagnosis}</td>
        <td className="px-3 py-3 text-[#1D1D1F] whitespace-nowrap">{patient.primaryDoctorName}</td>
        <td className="px-3 py-3 whitespace-nowrap">
          {dueCount > 0 ? (
            <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
              {dueCount} due
            </span>
          ) : (
            <span className="text-xs text-[#626B73]">None due</span>
          )}
        </td>
        <td className="px-4 py-3 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPatient(patient.id);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#287C73] hover:text-[#216760] cursor-pointer"
          >
            Open
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
            Ward & Bed Roster
          </h1>
          <p className="text-sm text-[#626B73] mt-0.5">
            Authorized patients assigned to you · {nurseWard}. Home-care and discharged patients are listed separately from hospital beds.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned patients by name, MRN, room or bed..."
            className="w-full rounded-xl border border-[#E2E8ED] bg-white pl-9 pr-3 py-2 text-sm text-[#1D1D1F] placeholder:text-[#8E969E] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All Assigned' },
              { id: 'inpatient', label: 'Inpatients' },
              { id: 'observation', label: 'Observation' },
              { id: 'home_outpatient', label: 'Home Care & Outpatient' }
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                filter === f.id
                  ? 'bg-[#287C73] text-white'
                  : 'bg-white border border-[#E2E8ED] text-[#626B73] hover:text-[#1D1D1F]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Admitted / Observation Beds */}
      <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8ED] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-[#287C73]" />
            <h2 className="text-sm font-semibold text-[#1D1D1F]">
              Inpatient & Observation Beds
            </h2>
          </div>
          <span className="text-xs text-[#626B73]">{inpatientGroup.length} patient(s)</span>
        </div>
        {inpatientGroup.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#626B73]">
            No admitted or observation patients match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] text-[#626B73] border-b border-[#E2E8ED]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Patient</th>
                  <th className="px-3 py-2.5 font-semibold">Room / Bed</th>
                  <th className="px-3 py-2.5 font-semibold">Diagnosis</th>
                  <th className="px-3 py-2.5 font-semibold">Physician</th>
                  <th className="px-3 py-2.5 font-semibold">Open Tasks</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8ED]">
                {inpatientGroup.map((p) => renderRow(p, true))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Home Care / Post-Discharge / Outpatient */}
      <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8ED] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#287C73]" />
            <h2 className="text-sm font-semibold text-[#1D1D1F]">
              Home Care, Post-Discharge & Outpatient
            </h2>
          </div>
          <span className="text-xs text-[#626B73]">{homeGroup.length} patient(s)</span>
        </div>
        {homeGroup.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#626B73]">
            No home-care or outpatient patients match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F7] text-[#626B73] border-b border-[#E2E8ED]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Patient</th>
                  <th className="px-3 py-2.5 font-semibold">Care Setting</th>
                  <th className="px-3 py-2.5 font-semibold">Diagnosis</th>
                  <th className="px-3 py-2.5 font-semibold">Physician</th>
                  <th className="px-3 py-2.5 font-semibold">Open Tasks</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8ED]">
                {homeGroup.map((p) => renderRow(p, false))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
