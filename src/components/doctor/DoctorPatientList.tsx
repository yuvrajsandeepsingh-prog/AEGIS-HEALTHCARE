import React, { useMemo, useState } from 'react';
import {
  Search,
  Users,
  Pill,
  FileText,
  Calendar,
  PlusCircle,
  MessageSquare,
  ArrowUpDown,
  ArrowRight,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { Patient } from '../../types';
import { healthStore } from '../../services/healthStore';
import { formatShortClinicalDate, extractDateKey } from '../../utils/clinicalDate';

interface DoctorPatientListProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (
    patientId: string,
    tab?: 'overview' | 'timeline' | 'meds' | 'reports' | 'tasks' | 'recovery' | 'messages'
  ) => void;
  onOpenAssignTaskModal?: (patient: Patient) => void;
}

type SettingFilter = 'all' | 'admitted' | 'post_discharge' | 'needs_review' | 'follow_up';
type SortField = 'name' | 'status' | 'next_followup' | 'review';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export const DoctorPatientList: React.FC<DoctorPatientListProps> = ({
  patients,
  onSelectPatient,
  onOpenAssignTaskModal
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [settingFilter, setSettingFilter] = useState<SettingFilter>('all');
  const [sortField, setSortField] = useState<SortField>('review');

  const simulatedDate = healthStore.getSimulatedDate();

  const enrichedPatients = useMemo(() => {
    return patients.map((patient) => {
      const meds = healthStore.getMedications(patient.id);
      const reports = healthStore.getReports(patient.id);
      const careTasks = healthStore.getCareTasks(patient.id);
      const appts = healthStore.getAppointments(patient.id);
      const vitals = healthStore.getClinicalVitals(patient.id);
      const changes = healthStore.getRecordChanges(patient.id);
      const unreadMessages = healthStore.getUnreadMessageCount(patient.id);

      const latestVital = vitals.length > 0 ? vitals[vitals.length - 1] : null;
      const latestVitalText = latestVital
        ? `BP ${latestVital.systolicBP}/${latestVital.diastolicBP} · HR ${latestVital.heartRate} · SpO₂ ${latestVital.oxygenSaturation}%`
        : 'Not recorded';

      const disputedCount = careTasks.filter((t) => t.status === 'disputed').length;
      const pendingReviewCount = careTasks.filter(
        (t) => t.status === 'staff_recorded_pending_patient' || t.status === 'confirmation_overdue'
      ).length;
      const needsReview = disputedCount > 0 || pendingReviewCount > 0;

      const upcomingAppt = appts
        .filter((a) => {
          const k = extractDateKey(a.date);
          return (
            Boolean(k && k >= simulatedDate) &&
            a.status !== 'completed' &&
            a.status !== 'cancelled' &&
            a.status !== 'declined'
          );
        })
        .sort((a, b) => (a.date || '').localeCompare(b.date || ''))[0];

      const lastInteractionDate =
        changes.length > 0
          ? changes[0].timestamp
          : latestVital
          ? latestVital.timestamp
          : patient.admissionDate;

      return {
        patient,
        medsCount: meds.length,
        reportsCount: reports.length,
        disputedCount,
        pendingReviewCount,
        needsReview,
        unreadMessages,
        upcomingAppt,
        latestVitalText,
        lastInteractionDate
      };
    });
  }, [patients, simulatedDate]);

  const filterCounts = useMemo(() => {
    return {
      all: enrichedPatients.length,
      admitted: enrichedPatients.filter((e) => e.patient.admissionStatus === 'admitted').length,
      post_discharge: enrichedPatients.filter(
        (e) => e.patient.admissionStatus === 'post_discharge' || e.patient.admissionStatus === 'outpatient'
      ).length,
      follow_up: enrichedPatients.filter((e) => Boolean(e.upcomingAppt)).length,
      needs_review: enrichedPatients.filter((e) => e.needsReview).length
    };
  }, [enrichedPatients]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = enrichedPatients.filter((item) => {
      const { patient } = item;
      if (settingFilter === 'admitted' && patient.admissionStatus !== 'admitted') return false;
      if (
        settingFilter === 'post_discharge' &&
        patient.admissionStatus !== 'post_discharge' &&
        patient.admissionStatus !== 'outpatient'
      ) {
        return false;
      }
      if (settingFilter === 'follow_up' && !item.upcomingAppt) return false;
      if (settingFilter === 'needs_review' && !item.needsReview) return false;

      if (q) {
        return (
          patient.name.toLowerCase().includes(q) ||
          patient.mrn.toLowerCase().includes(q) ||
          (patient.diagnosis || '').toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortField === 'name') return a.patient.name.localeCompare(b.patient.name);
      if (sortField === 'status') {
        return a.patient.admissionStatus.localeCompare(b.patient.admissionStatus);
      }
      if (sortField === 'next_followup') {
        const da = a.upcomingAppt?.date || '9999-99-99';
        const db = b.upcomingAppt?.date || '9999-99-99';
        return da.localeCompare(db);
      }
      // review priority default
      const scoreA = a.disputedCount * 10 + a.pendingReviewCount;
      const scoreB = b.disputedCount * 10 + b.pendingReviewCount;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.patient.name.localeCompare(b.patient.name);
    });
  }, [enrichedPatients, searchQuery, settingFilter, sortField]);

  const getSettingLabel = (patient: Patient) => {
    if (patient.admissionStatus === 'admitted') {
      return `Inpatient · ${patient.roomNumber || 'Ward'}`;
    }
    if (patient.admissionStatus === 'post_discharge') return 'Post-Discharge';
    if (patient.admissionStatus === 'observation') return 'Observation';
    return 'Outpatient';
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#1D1D1F] tracking-tight flex items-center gap-2.5">
            <span>My Patients</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#E7F2EE] text-[#287C73] border border-[#CFE3DC] tabular-nums">
              {patients.length} Authorized
            </span>
          </h1>
          <p className="text-sm text-[#626B73] mt-0.5">
            Search, filter, and open authorized patient charts, medications, reports, or task assignments.
          </p>
        </div>
      </div>

      {/* Search, Filters & Sort Controls */}
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#626B73] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient name, MRN, or condition..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] placeholder:text-[#626B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73]"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#626B73]" />
            <label htmlFor="patient-sort" className="text-xs text-[#626B73] font-medium">
              Sort by:
            </label>
            <select
              id="patient-sort"
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="h-9 px-3 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-xs font-medium text-[#1D1D1F] focus:outline-none focus:ring-2 focus:ring-[#287C73]/25"
            >
              <option value="review">Review Priority</option>
              <option value="name">Patient Name (A–Z)</option>
              <option value="next_followup">Next Follow-up Date</option>
              <option value="status">Care Setting</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', label: `All (${filterCounts.all})` },
              { id: 'needs_review', label: `Pending Review (${filterCounts.needs_review})` },
              { id: 'admitted', label: `Inpatient (${filterCounts.admitted})` },
              { id: 'post_discharge', label: `Outpatient / Home (${filterCounts.post_discharge})` },
              { id: 'follow_up', label: `Scheduled Follow-up (${filterCounts.follow_up})` }
            ] as const
          ).map((f) => {
            const active = settingFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSettingFilter(f.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC] font-semibold'
                    : 'bg-white text-[#626B73] border-[#E2E8ED] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory Table (Desktop) */}
      <div className="bg-white rounded-[20px] border border-[#E2E8ED] overflow-hidden">
        {filteredAndSorted.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Users className="w-8 h-8 text-[#626B73] mx-auto opacity-60" />
            <p className="text-sm font-semibold text-[#1D1D1F]">No matching patients found</p>
            <p className="text-xs text-[#626B73]">
              Try adjusting your search term or switching filters above.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F5F5F7]/80 border-b border-[#E2E8ED] text-[11px] font-semibold uppercase tracking-wider text-[#626B73]">
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">MRN</th>
                    <th className="py-3 px-4">Care Setting</th>
                    <th className="py-3 px-4">Primary Condition</th>
                    <th className="py-3 px-4">Latest Vitals</th>
                    <th className="py-3 px-4">Next Follow-up</th>
                    <th className="py-3 px-4">Review Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8ED]">
                  {filteredAndSorted.map((item) => {
                    const { patient } = item;
                    return (
                      <tr
                        key={patient.id}
                        className="hover:bg-[#F5F5F7]/60 transition-colors align-top"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-[#E7F2EE] text-[#287C73] font-semibold text-xs flex items-center justify-center shrink-0">
                              {getInitials(patient.name)}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectPatient(patient.id, 'overview')}
                                className="font-semibold text-sm text-[#1D1D1F] hover:text-[#287C73] text-left cursor-pointer whitespace-nowrap"
                              >
                                {patient.name}
                              </button>
                              <p className="text-[11px] text-[#626B73]">
                                {patient.age}y {patient.gender}
                                {patient.allergies.length > 0 &&
                                  !patient.allergies.some((a) => a.toLowerCase().includes('no known')) && (
                                    <span className="ml-1.5 text-rose-700 font-medium">
                                      · Allergy alert
                                    </span>
                                  )}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono text-[#626B73] whitespace-nowrap">
                          {patient.mrn}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                              patient.admissionStatus === 'admitted'
                                ? 'bg-[#E7F2EE] text-[#287C73] border-[#CFE3DC]'
                                : 'bg-[#F5F5F7] text-[#1D1D1F] border-[#E2E8ED]'
                            }`}
                          >
                            {getSettingLabel(patient)}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 max-w-[220px]">
                          <p className="text-[#1D1D1F] font-medium line-clamp-2">
                            {patient.diagnosis || 'Not recorded'}
                          </p>
                          <p className="text-[11px] text-[#626B73] mt-0.5">
                            Last updated {formatShortClinicalDate(item.lastInteractionDate)}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-[#626B73] max-w-[190px]">
                          <span className="inline-flex items-start gap-1 text-[11px] leading-snug">
                            <Activity className="w-3.5 h-3.5 text-[#287C73] shrink-0 mt-0.5" />
                            <span>{item.latestVitalText}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-[#1D1D1F]">
                          {item.upcomingAppt ? (
                            <div>
                              <span className="font-medium block">
                                {formatShortClinicalDate(item.upcomingAppt.date)}
                              </span>
                              <span className="text-[11px] text-[#626B73] tabular-nums">
                                {item.upcomingAppt.time}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[#626B73]">None scheduled</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {item.disputedCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-semibold">
                              <AlertTriangle className="w-3 h-3" />
                              {item.disputedCount} Disputed
                            </span>
                          ) : item.pendingReviewCount > 0 ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                              {item.pendingReviewCount} Pending
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED] text-[11px] font-medium">
                              Up to date
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient.id, 'reports')}
                              title="View Reports"
                              aria-label={`View reports for ${patient.name}`}
                              className="p-1.5 rounded-lg border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-[#626B73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient.id, 'meds')}
                              title="View Medications"
                              aria-label={`View medications for ${patient.name}`}
                              className="p-1.5 rounded-lg border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-[#626B73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                            >
                              <Pill className="w-3.5 h-3.5" />
                            </button>
                            {onOpenAssignTaskModal && (
                              <button
                                type="button"
                                onClick={() => onOpenAssignTaskModal(patient)}
                                title="Assign Care Task"
                                aria-label={`Assign care task for ${patient.name}`}
                                className="p-1.5 rounded-lg border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-[#626B73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient.id, 'messages')}
                              title="Contact Patient"
                              aria-label={`Contact ${patient.name}`}
                              className="relative p-1.5 rounded-lg border border-[#E2E8ED] bg-white hover:bg-[#F5F5F7] text-[#626B73] hover:text-[#1D1D1F] transition-colors cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              {item.unreadMessages > 0 && (
                                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient.id, 'overview')}
                              className="h-8 px-3 rounded-lg bg-[#287C73] hover:bg-[#1F655D] text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                            >
                              <span>Open Chart</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden divide-y divide-[#E2E8ED]">
              {filteredAndSorted.map((item) => {
                const { patient } = item;
                return (
                  <div key={patient.id} className="p-4 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] text-[#287C73] font-semibold text-xs flex items-center justify-center shrink-0">
                          {getInitials(patient.name)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[#1D1D1F] truncate">
                            {patient.name}
                          </h3>
                          <p className="font-mono text-[11px] text-[#626B73]">
                            {patient.mrn} · {patient.age}y {patient.gender}
                          </p>
                        </div>
                      </div>

                      {item.disputedCount > 0 ? (
                        <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-semibold shrink-0">
                          {item.disputedCount} Disputed
                        </span>
                      ) : item.pendingReviewCount > 0 ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold shrink-0">
                          {item.pendingReviewCount} Pending
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED] text-[10px] font-medium shrink-0">
                          {getSettingLabel(patient)}
                        </span>
                      )}
                    </div>

                    <p className="text-[#1D1D1F] font-medium leading-snug">
                      {patient.diagnosis || 'Diagnosis not recorded'}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#626B73]">
                      <span className="inline-flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5 text-[#287C73]" />
                        {item.latestVitalText}
                      </span>
                      {item.upcomingAppt && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#626B73]" />
                          Next: {formatShortClinicalDate(item.upcomingAppt.date)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient.id, 'overview')}
                        className="flex-1 min-w-[130px] h-9 px-3 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Open Chart</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient.id, 'meds')}
                        className="h-9 px-3 rounded-xl border border-[#E2E8ED] bg-white text-[#1D1D1F] font-medium cursor-pointer"
                      >
                        Meds ({item.medsCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectPatient(patient.id, 'reports')}
                        className="h-9 px-3 rounded-xl border border-[#E2E8ED] bg-white text-[#1D1D1F] font-medium cursor-pointer"
                      >
                        Reports ({item.reportsCount})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
