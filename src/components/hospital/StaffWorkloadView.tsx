import React, { useState } from 'react';
import {
  Briefcase,
  Users,
  Stethoscope,
  HeartPulse,
  Building2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Filter,
  Search,
  Sparkles
} from 'lucide-react';
import { DoctorProfile, NurseProfile, Patient } from '../../types';

interface StaffWorkloadViewProps {
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  patients: Patient[];
  onSelectDoctor: (doctorId: string) => void;
  onSelectNurse: (nurseId: string) => void;
  onOpenAssignModal: (patient?: Patient) => void;
}

export const StaffWorkloadView: React.FC<StaffWorkloadViewProps> = ({
  doctors,
  nurses,
  patients,
  onSelectDoctor,
  onSelectNurse,
  onOpenAssignModal
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | 'doctors' | 'nurses'>('all');
  const [search, setSearch] = useState('');

  const admittedPatients = patients.filter((p) => p.admissionStatus === 'admitted');

  // Compute live caseloads from actual patient records
  const doctorWorkloadMap = new Map<string, number>();
  const nurseWorkloadMap = new Map<string, number>();

  admittedPatients.forEach((p) => {
    if (p.primaryDoctorId) {
      doctorWorkloadMap.set(p.primaryDoctorId, (doctorWorkloadMap.get(p.primaryDoctorId) || 0) + 1);
    }
    if (p.assignedNurseId) {
      nurseWorkloadMap.set(p.assignedNurseId, (nurseWorkloadMap.get(p.assignedNurseId) || 0) + 1);
    }
  });

  const filteredDoctors = doctors.filter(
    (d) =>
      !search ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty.toLowerCase().includes(search.toLowerCase()) ||
      d.department.toLowerCase().includes(search.toLowerCase())
  );

  const filteredNurses = nurses.filter(
    (n) =>
      !search ||
      n.name.toLowerCase().includes(search.toLowerCase()) ||
      n.qualification.toLowerCase().includes(search.toLowerCase()) ||
      n.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              Staff Assignments, Clinical Roster & Caseload Workload
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {doctors.length + nurses.length} Clinical Practitioners
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time balance of inpatient assignments, attending doctor caseloads, nursing ward ratios & credential compliance
          </p>
        </div>

        <button
          onClick={() => onOpenAssignModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-colors shadow-xs self-start md:self-auto"
        >
          <Briefcase className="w-4 h-4" />
          <span>Reassign Patient Care Team</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by physician name, nurse, specialty, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs">
          {(
            [
              { id: 'all', label: 'All Staff' },
              { id: 'doctors', label: `Doctors (${doctors.length})` },
              { id: 'nurses', label: `Nurses (${nurses.length})` }
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setRoleFilter(item.id)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                roleFilter === item.id
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Caseloads Section */}
      {(roleFilter === 'all' || roleFilter === 'doctors') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-purple-600" />
              Attending Physicians & Surgeons Workload Roster
            </h4>
            <span className="text-xs text-slate-500">{filteredDoctors.length} Doctors</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDoctors.map((doc) => {
              const liveCaseload = doctorWorkloadMap.get(doc.id) || 0;
              const isHeavy = liveCaseload >= 5;

              return (
                <div
                  key={doc.id}
                  onClick={() => onSelectDoctor(doc.id)}
                  className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer space-y-3 group"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={doc.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150'}
                      alt={doc.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h5 className="font-bold text-sm text-slate-900 truncate group-hover:text-purple-700 transition-colors">
                          {doc.name}
                        </h5>
                        <span
                          className={`px-2 py-0.2 rounded-full text-[9px] font-bold shrink-0 ${
                            doc.verificationStatus === 'verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {doc.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{doc.specialty}</p>
                      <p className="text-[10px] text-slate-400 truncate">{doc.department}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Active Inpatients</span>
                      <span className="text-base font-black text-slate-900">{liveCaseload}</span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isHeavy
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isHeavy ? 'High Load' : 'Optimal Capacity'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Nurse Caseloads Section */}
      {(roleFilter === 'all' || roleFilter === 'nurses') && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-rose-600" />
              Charge Nurses & Clinical Care Staff Roster
            </h4>
            <span className="text-xs text-slate-500">{filteredNurses.length} Nurses</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNurses.map((nurse) => {
              const liveCaseload = nurseWorkloadMap.get(nurse.id) || 0;
              const isHeavy = liveCaseload >= 6;

              return (
                <div
                  key={nurse.id}
                  onClick={() => onSelectNurse(nurse.id)}
                  className="bg-white p-5 rounded-3xl border border-slate-200 hover:border-rose-300 hover:shadow-md transition-all cursor-pointer space-y-3 group"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={nurse.avatarUrl || 'https://images.unsplash.com/photo-1594824813626-d62f6b403d65?w=150'}
                      alt={nurse.name}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h5 className="font-bold text-sm text-slate-900 truncate group-hover:text-rose-700 transition-colors">
                          {nurse.name}
                        </h5>
                        <span
                          className={`px-2 py-0.2 rounded-full text-[9px] font-bold shrink-0 ${
                            nurse.verificationStatus === 'verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {nurse.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate">{nurse.designation}</p>
                      <p className="text-[10px] text-slate-400 truncate">{nurse.department}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Assigned Inpatients</span>
                      <span className="text-base font-black text-slate-900">{liveCaseload}</span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isHeavy
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isHeavy ? 'High Ward Load' : 'Balanced Ratio'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
