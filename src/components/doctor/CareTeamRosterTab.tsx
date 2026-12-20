import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  Stethoscope,
  Activity,
  Calendar,
  ClipboardList,
  CheckCircle2,
  Clock,
  ChevronRight,
  Pill,
  FileText,
  RotateCcw,
  Building2,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { Patient, CareTask, Appointment, PrescriptionMedication, MedicalReport } from '../../types';
import { getPatientConditionOverview } from './PatientConditionOverview';

interface CareTeamRosterTabProps {
  doctorPatients: Patient[];
  onSelectPatient: (patientId: string, tab?: 'overview' | 'meds' | 'reports') => void;
}

export const CareTeamRosterTab: React.FC<CareTeamRosterTabProps> = ({
  doctorPatients,
  onSelectPatient
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'admitted' | 'post_discharge' | 'outpatient' | 'observation'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter patients based on user selection
  const filteredPatients = doctorPatients.filter((patient) => {
    // Status Filter
    if (statusFilter !== 'all' && patient.admissionStatus !== statusFilter) {
      return false;
    }
    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = patient.name.toLowerCase().includes(q);
      const mrnMatch = patient.mrn.toLowerCase().includes(q);
      const diagMatch = (patient.diagnosis || '').toLowerCase().includes(q);
      const nurseMatch = (patient.assignedNurseName || '').toLowerCase().includes(q);
      return nameMatch || mrnMatch || diagMatch || nurseMatch;
    }
    return true;
  });

  const handleClearFilters = () => {
    setStatusFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Care Team Roster Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#287C73] text-white flex items-center justify-center font-bold text-lg shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-semibold text-[#1D1D1F] tracking-tight">
                  Care Team & All Assigned Patients
                </h2>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC] tabular-nums">
                  {doctorPatients.length} Authorized Patients
                </span>
              </div>
              <p className="text-xs text-[#626B73] mt-0.5">
                Authorized clinical caseload for {healthStore.getCurrentUser().name} across inpatient, outpatient, and post-discharge home care.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center gap-3 font-medium text-slate-700">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Inpatient ({doctorPatients.filter(p => p.admissionStatus === 'admitted').length})
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                Post-Discharge ({doctorPatients.filter(p => p.admissionStatus === 'post_discharge').length})
              </span>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Assigned Patients ({doctorPatients.length})
            </button>
            <button
              onClick={() => setStatusFilter('admitted')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                statusFilter === 'admitted'
                  ? 'bg-white text-emerald-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Admitted ({doctorPatients.filter(p => p.admissionStatus === 'admitted').length})
            </button>
            <button
              onClick={() => setStatusFilter('post_discharge')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 ${
                statusFilter === 'post_discharge'
                  ? 'bg-white text-indigo-900 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Post-Discharge / Home Care ({doctorPatients.filter(p => p.admissionStatus === 'post_discharge').length})
            </button>
          </div>

          {/* Search Box & Clear Button */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter by name, MRN, diagnosis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            {(statusFilter !== 'all' || searchQuery) && (
              <button
                onClick={handleClearFilters}
                className="px-2.5 py-1.5 text-xs text-indigo-600 hover:bg-indigo-50 font-semibold rounded-xl border border-indigo-200 transition-colors flex items-center gap-1 shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset View</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Patients Roster List */}
      <div className="space-y-4">
        {filteredPatients.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-slate-900">No patients found for this filter</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No assigned patients match your selected filter criteria. Click "Reset View" to return to All Assigned Patients ({doctorPatients.length}).
              </p>
            </div>
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs shadow-2xs"
            >
              Reset to All Assigned Patients
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredPatients.map((patient) => {
              const meds = healthStore.getMedications(patient.id);
              const reports = healthStore.getReports(patient.id);
              const appointments = healthStore.getAppointments(patient.id);
              const careTasks = healthStore.getCareTasks(patient.id);
              const pendingTasks = careTasks.filter(
                (t) => t.status === 'assigned' || t.status === 'in_progress' || t.status === 'staff_recorded_pending_patient'
              );
              const nextAppt = appointments.length > 0 ? appointments[0] : null;
              const overviewData = getPatientConditionOverview(patient, meds, reports, careTasks);

              return (
                <div
                  key={patient.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 hover:border-indigo-300 hover:shadow-xs transition-all"
                >
                  {/* Row 1: Identity & Status Badge */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] text-[#287C73] font-semibold flex items-center justify-center text-sm shrink-0">
                        {patient.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-[#1D1D1F] text-base">{patient.name}</h3>
                          <span className="text-xs font-mono text-[#626B73] bg-[#F5F5F7] px-2 py-0.5 rounded border border-[#E2E8ED]">
                            {patient.mrn}
                          </span>
                          <span className="text-xs text-[#626B73] font-medium">
                            {patient.age}y {patient.gender} · Blood: {patient.bloodType}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#287C73] mt-0.5">
                          {overviewData.primaryDiagnosis}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-3 py-1 rounded-md text-xs font-semibold uppercase flex items-center gap-1.5 ${
                          patient.admissionStatus === 'admitted'
                            ? 'bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC]'
                            : patient.admissionStatus === 'post_discharge'
                            ? 'bg-[#E4EDF8] text-[#2B5B84] border border-[#CBDCEE]'
                            : 'bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED]'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            patient.admissionStatus === 'admitted'
                              ? 'bg-[#287C73]'
                              : 'bg-[#2B5B84]'
                          }`}
                        ></span>
                        <span>
                          {patient.admissionStatus === 'admitted'
                            ? `Inpatient (${patient.roomNumber || 'Ward 4B'})`
                            : patient.admissionStatus === 'post_discharge'
                            ? 'Post-Discharge / Home Care'
                            : patient.admissionStatus.replace(/_/g, ' ')}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Row 2: Care Team, Appointments & Care Tasks Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    {/* Care Team Staff */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                        Authorized Care Team
                      </span>
                      <p className="font-semibold text-slate-900">
                        Attending: {patient.primaryDoctorName}
                      </p>
                      <p className="text-slate-600 text-[11px]">
                        Assigned Nurse: {patient.assignedNurseName || 'Elena Rostova, RN'}
                      </p>
                    </div>

                    {/* Next Appointment */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-indigo-600" />
                        <span>Next Follow-up / Appointment</span>
                      </span>
                      {nextAppt ? (
                        <div>
                          <p className="font-semibold text-indigo-950">
                            {nextAppt.date} at {nextAppt.time}
                          </p>
                          <p className="text-slate-600 text-[11px] truncate">
                            {nextAppt.notes}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic text-[11px]">
                          No upcoming appointments scheduled
                        </p>
                      )}
                    </div>

                    {/* Pending Care Tasks */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                      <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block flex items-center gap-1">
                        <ClipboardList className="w-3 h-3 text-amber-600" />
                        <span>Pending Clinical Orders</span>
                      </span>
                      {pendingTasks.length > 0 ? (
                        <div>
                          <p className="font-semibold text-amber-900">
                            {pendingTasks.length} pending order{pendingTasks.length > 1 ? 's' : ''}
                          </p>
                          <p className="text-slate-600 text-[11px] truncate">
                            {pendingTasks[0].title}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic text-[11px]">
                          No pending care tasks
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Action Buttons */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 text-slate-600">
                      <span className="flex items-center gap-1 text-[11px] font-medium">
                        <Pill className="w-3.5 h-3.5 text-teal-600" />
                        <span>{meds.length} Prescriptions</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-[11px] font-medium">
                        <FileText className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{reports.length} Reports</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onSelectPatient(patient.id, 'meds')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-colors"
                      >
                        Prescriptions ({meds.length})
                      </button>
                      <button
                        onClick={() => onSelectPatient(patient.id, 'reports')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-colors"
                      >
                        Reports ({reports.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient.id, 'overview')}
                        className="px-4 py-1.5 bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Open Patient Chart & Details</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
