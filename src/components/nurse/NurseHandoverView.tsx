import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Info,
  Pill,
  ShieldAlert
} from 'lucide-react';
import { CareTask, ClinicalVitalRecord, MARItem, Patient } from '../../types';
import {
  formatClinicalDate,
  formatClinicalTime,
  formatShortClinicalDate,
  getCareVerificationMeta
} from '../../utils/clinicalDate';

interface NurseHandoverViewProps {
  nurseName: string;
  nurseWard: string;
  assignedPatients: Patient[];
  careTasksByPatient: Record<string, CareTask[]>;
  marByPatient: Record<string, MARItem[]>;
  vitalsByPatient: Record<string, ClinicalVitalRecord[]>;
  simulatedDate: string;
  simulatedNowMs: number;
  onSelectPatient: (patientId: string, tab?: 'tasks' | 'mar' | 'confirmations' | 'observations') => void;
}

function getAllergySummary(patient: Patient): { label: string; isAlert: boolean; isUnrecorded: boolean } {
  const list = (patient.allergies || []).map((a) => a.trim()).filter(Boolean);
  if (list.length === 0) {
    return { label: 'Allergy status not recorded — verify before care', isAlert: false, isUnrecorded: true };
  }
  const isNKDA =
    list.length === 1 &&
    (list[0].toLowerCase().includes('no known') || list[0].toLowerCase().includes('nkda'));
  if (isNKDA) {
    return { label: list[0], isAlert: false, isUnrecorded: false };
  }
  return { label: list.join(' · '), isAlert: true, isUnrecorded: false };
}

function getCareSettingLabel(p: Patient): string {
  if (p.admissionStatus === 'admitted') {
    return [p.roomNumber, p.bedNumber].filter(Boolean).join(' · ') || 'Inpatient';
  }
  if (p.admissionStatus === 'observation') {
    return [p.roomNumber, p.bedNumber].filter(Boolean).join(' · ') || 'Observation';
  }
  if (p.admissionStatus === 'post_discharge') return 'Home Care';
  return 'Outpatient';
}

export const NurseHandoverView: React.FC<NurseHandoverViewProps> = ({
  nurseName,
  nurseWard,
  assignedPatients,
  careTasksByPatient,
  marByPatient,
  vitalsByPatient,
  simulatedDate,
  simulatedNowMs,
  onSelectPatient
}) => {
  const allTasks = assignedPatients.flatMap((p) => careTasksByPatient[p.id] || []);
  const allMar = assignedPatients.flatMap((p) => marByPatient[p.id] || []);

  const escalatedTasks = allTasks.filter((t) => {
    const meta = getCareVerificationMeta(t, simulatedNowMs);
    return t.status === 'disputed' || meta.isExpired;
  });

  const pendingConfirmations = allTasks.filter(
    (t) => t.status === 'staff_recorded_pending_patient' && !getCareVerificationMeta(t, simulatedNowMs).isExpired
  );

  const openTasks = allTasks.filter((t) => t.status === 'assigned' || t.status === 'in_progress');
  const dueMar = allMar.filter((m) => m.status === 'scheduled' || m.status === 'delayed');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#1D1D1F] tracking-tight">
            Shift Handover (SBAR Summary)
          </h1>
          <p className="text-sm text-[#626B73] mt-0.5">
            {nurseName} · {nurseWard} · {formatClinicalDate(simulatedDate)}
          </p>
        </div>
      </div>

      {/* Explicit Read-Only Limitation Banner */}
      <div className="rounded-2xl border border-[#CFE3DC] bg-[#E7F2EE]/70 px-4 py-3 flex items-start gap-2.5 text-xs text-[#1E5E57]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#287C73]" />
        <p className="leading-relaxed">
          <span className="font-semibold">Read-only summary:</span> This SBAR overview is generated live from authorized patient charts. Persistent handover sign-off, acknowledgment timestamps, and outgoing shift note storage are not yet configured in the backend.
        </p>
      </div>

      {/* S — Situation Summary */}
      <section className="rounded-2xl border border-[#E2E8ED] bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-[#287C73] text-white text-xs font-bold flex items-center justify-center">
            S
          </span>
          <h2 className="text-sm font-semibold text-[#1D1D1F]">Situation — Active Shift Snapshot</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-3">
            <p className="text-[11px] font-medium text-[#626B73]">Assigned Patients</p>
            <p className="text-xl font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              {assignedPatients.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-3">
            <p className="text-[11px] font-medium text-[#626B73]">Open Care Tasks</p>
            <p className="text-xl font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              {openTasks.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] p-3">
            <p className="text-[11px] font-medium text-[#626B73]">Scheduled MAR Doses</p>
            <p className="text-xl font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              {dueMar.length}
            </p>
          </div>
          <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
            <p className="text-[11px] font-medium text-amber-800">Require Review</p>
            <p className="text-xl font-semibold text-amber-900 tabular-nums mt-0.5">
              {escalatedTasks.length}
            </p>
          </div>
        </div>
      </section>

      {/* B / A / R Per-Patient Breakdown */}
      <div className="space-y-4">
        {assignedPatients.map((patient) => {
          const tasks = careTasksByPatient[patient.id] || [];
          const mar = marByPatient[patient.id] || [];
          const vitals = [...(vitalsByPatient[patient.id] || [])].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
          const latestVital = vitals[0];
          const allergy = getAllergySummary(patient);
          const patientOpenTasks = tasks.filter(
            (t) => t.status === 'assigned' || t.status === 'in_progress'
          );
          const patientReviewTasks = tasks.filter((t) => {
            const meta = getCareVerificationMeta(t, simulatedNowMs);
            return t.status === 'disputed' || meta.isExpired;
          });
          const patientPendingConf = tasks.filter(
            (t) =>
              t.status === 'staff_recorded_pending_patient' &&
              !getCareVerificationMeta(t, simulatedNowMs).isExpired
          );
          const patientDueMar = mar.filter(
            (m) => m.status === 'scheduled' || m.status === 'delayed'
          );
          const normalizedMrn = (patient.mrn || '').replace(/^#+/, '');

          return (
            <article
              key={patient.id}
              className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-[#E2E8ED] flex flex-wrap items-center justify-between gap-2 bg-[#F5F5F7]/50">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#1D1D1F]">{patient.name}</h3>
                    <span className="text-xs text-[#626B73]">MRN #{normalizedMrn}</span>
                    <span className="text-xs font-medium text-[#287C73] bg-[#E7F2EE] border border-[#CFE3DC] px-2 py-0.5 rounded-md">
                      {getCareSettingLabel(patient)}
                    </span>
                  </div>
                  <p className="text-xs text-[#626B73] mt-0.5">
                    {patient.diagnosis} · Physician: {patient.primaryDoctorName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPatient(patient.id, 'tasks')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287C73] hover:text-[#216760] cursor-pointer"
                >
                  Open Chart
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Background */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                    <span className="w-5 h-5 rounded-md bg-[#E7F2EE] text-[#287C73] text-[10px] font-bold flex items-center justify-center">
                      B
                    </span>
                    Background & Safety
                  </div>
                  <div
                    className={`rounded-lg p-2.5 border leading-relaxed ${
                      allergy.isAlert
                        ? 'bg-rose-50 border-rose-200 text-rose-900'
                        : allergy.isUnrecorded
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-[#F5F5F7] border-[#E2E8ED] text-[#1D1D1F]'
                    }`}
                  >
                    <span className="font-semibold">Allergies: </span>
                    {allergy.label}
                  </div>
                </div>

                {/* Assessment */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                    <span className="w-5 h-5 rounded-md bg-[#E7F2EE] text-[#287C73] text-[10px] font-bold flex items-center justify-center">
                      A
                    </span>
                    Assessment (Recorded Data)
                  </div>
                  {latestVital ? (
                    <div className="rounded-lg p-2.5 border border-[#E2E8ED] bg-[#F5F5F7]/60 space-y-1 text-[#1D1D1F]">
                      <div className="flex justify-between">
                        <span>BP / HR</span>
                        <span className="font-medium tabular-nums">
                          {latestVital.systolicBP}/{latestVital.diastolicBP} · {latestVital.heartRate} bpm
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Temp / SpO₂ / Pain</span>
                        <span className="font-medium tabular-nums">
                          {latestVital.temperature.toFixed(1)}°C · {latestVital.oxygenSaturation}% · {latestVital.painLevel}/10
                        </span>
                      </div>
                      <p className="text-[11px] text-[#626B73]">
                        Recorded {formatShortClinicalDate(latestVital.date || latestVital.timestamp)} · {formatClinicalTime(latestVital.time || latestVital.timestamp)}
                      </p>
                    </div>
                  ) : (
                    <p className="rounded-lg p-2.5 border border-dashed border-[#CFD8E0] text-[#626B73]">
                      No recorded observations on file.
                    </p>
                  )}

                  {patientReviewTasks.length > 0 && (
                    <div className="rounded-lg p-2.5 border border-rose-200 bg-rose-50 text-rose-900 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                      <span>
                        <strong>{patientReviewTasks.length} review item(s):</strong>{' '}
                        {patientReviewTasks.map((t) => t.title).join('; ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Recommendation */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#1D1D1F]">
                    <span className="w-5 h-5 rounded-md bg-[#E7F2EE] text-[#287C73] text-[10px] font-bold flex items-center justify-center">
                      R
                    </span>
                    Recommendation / Handover Actions
                  </div>
                  <div className="space-y-1.5">
                    {patientOpenTasks.length === 0 &&
                    patientDueMar.length === 0 &&
                    patientPendingConf.length === 0 &&
                    patientReviewTasks.length === 0 ? (
                      <div className="flex items-center gap-1.5 text-[#287C73] rounded-lg p-2.5 bg-[#E7F2EE]/60 border border-[#CFE3DC]">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>No pending actions recorded for this patient.</span>
                      </div>
                    ) : (
                      <>
                        {patientOpenTasks.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onSelectPatient(patient.id, 'tasks')}
                            className="w-full text-left flex items-center gap-2 rounded-lg p-2 border border-[#E2E8ED] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                          >
                            <ClipboardList className="w-3.5 h-3.5 text-[#287C73] shrink-0" />
                            <span className="flex-1 truncate text-[#1D1D1F]">{t.title}</span>
                            <span className="text-[11px] text-[#626B73] tabular-nums shrink-0">
                              {formatClinicalTime(t.dueTime)}
                            </span>
                          </button>
                        ))}
                        {patientDueMar.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => onSelectPatient(patient.id, 'mar')}
                            className="w-full text-left flex items-center gap-2 rounded-lg p-2 border border-[#E2E8ED] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                          >
                            <Pill className="w-3.5 h-3.5 text-[#287C73] shrink-0" />
                            <span className="flex-1 truncate text-[#1D1D1F]">
                              {m.medicationName} ({m.dosage})
                            </span>
                            <span className="text-[11px] text-[#626B73] tabular-nums shrink-0">
                              {formatClinicalTime(m.scheduledTime)}
                            </span>
                          </button>
                        ))}
                        {patientPendingConf.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onSelectPatient(patient.id, 'confirmations')}
                            className="w-full text-left flex items-center gap-2 rounded-lg p-2 border border-amber-200 bg-amber-50/70 hover:bg-amber-50 transition-colors cursor-pointer"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span className="flex-1 truncate text-amber-950">
                              Awaiting confirmation: {t.title}
                            </span>
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer Note */}
      <p className="text-xs text-[#626B73]">
        Pending active confirmations across shift: <strong>{pendingConfirmations.length}</strong>. Items marked disputed or expired remain visible for physician/nurse review and are never auto-confirmed.
      </p>
    </div>
  );
};
