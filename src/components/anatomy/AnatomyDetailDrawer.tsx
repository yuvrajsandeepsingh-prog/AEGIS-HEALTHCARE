import React from 'react';
import {
  X,
  Activity,
  FileText,
  Pill,
  Clock,
  ShieldCheck,
  Calendar,
  User,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Info,
  Sparkles
} from 'lucide-react';
import { AnatomicalStructure, PatientAnatomyAnnotation } from '../../types/anatomy';
import { getClinicalStatusColor, getClinicalStatusLabel } from '../../services/anatomyService';

interface AnatomyDetailDrawerProps {
  structure: AnatomicalStructure | null;
  annotation: PatientAnatomyAnnotation | null;
  patientName: string;
  onClose: () => void;
  onOpenReport?: (reportId: string) => void;
  onOpenMedication?: (medId: string) => void;
}

export const AnatomyDetailDrawer: React.FC<AnatomyDetailDrawerProps> = ({
  structure,
  annotation,
  patientName,
  onClose,
  onOpenReport,
  onOpenMedication
}) => {
  if (!structure) return null;

  const status = annotation?.status || 'no_records';
  const statusColor = getClinicalStatusColor(status);
  const statusLabel = getClinicalStatusLabel(status);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col h-full animate-in slide-in-from-right duration-200">
      {/* 1. Header with Structure Identity and Status Badge */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/80 flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
              style={{ backgroundColor: statusColor }}
            />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {structure.system} System · {structure.region.replace('_', ' ')}
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">{structure.name}</h3>
          <p className="text-xs text-teal-700 italic font-medium">{structure.latinName}</p>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          title="Close details"
          aria-label="Close details"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Scrollable Detail Content */}
      <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-700 flex-1">
        {/* Status Callout Pill */}
        <div
          className="p-3.5 rounded-xl border flex items-center justify-between gap-3"
          style={{
            backgroundColor: `${statusColor}10`,
            borderColor: `${statusColor}35`
          }}
        >
          <div className="flex items-center gap-2.5">
            {status === 'active_concern' ? (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : status === 'under_treatment' ? (
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            ) : status === 'normal_finding' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-slate-500 shrink-0" />
            )}
            <div>
              <span className="font-bold text-slate-900 text-xs block">
                {annotation?.conditionTitle || statusLabel}
              </span>
              <span className="text-[11px] text-slate-600">
                {statusLabel}
              </span>
            </div>
          </div>
          <span
            className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: statusColor }}
          >
            {status.replace('_', ' ')}
          </span>
        </div>

        {/* Anatomical Role Card */}
        <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Anatomical Function
          </span>
          <p className="text-slate-700 leading-relaxed">{structure.description}</p>
        </div>

        {/* Vascular Flow & System Classification Card (if cardiovascular or vessel) */}
        {(structure.system === 'cardiovascular' || structure.vesselType) && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Vascular Classification
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  structure.vesselType === 'vein'
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-rose-100 text-rose-800 border border-rose-200'
                }`}
              >
                {structure.vesselType === 'vein'
                  ? 'Venous Return (Deoxygenated)'
                  : 'Arterial Conduit (Oxygenated)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {structure.vesselType === 'vein'
                ? 'Part of systemic venous return collecting deoxygenated blood toward the right atrium via the inferior/superior vena cava network.'
                : 'Arterial high-pressure vessel conducting pulsatile oxygen-rich blood distributed from systemic aortic outflow.'}
            </p>
            <div className="pt-1.5 border-t border-slate-200 text-[10px] text-slate-400 leading-normal flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
              <span>
                <strong>Educational Simulation:</strong> The animated directional pulses in the 3D model demonstrate standard physiological flow pathways. They are for educational visualization and do not reflect real-time hemodynamic sensor telemetry.
              </span>
            </div>
          </div>
        )}

        {/* Clinical Section: When Records Exist */}
        {status !== 'no_records' && annotation ? (
          <div className="space-y-4">
            {/* What Was Recorded? */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-600" />
                <span>What Was Recorded?</span>
              </h4>
              <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200 text-slate-800 leading-relaxed space-y-2">
                <p>{annotation.clinicalSummary}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 border-t border-slate-200/60">
                  <span>
                    Clinician: <strong className="text-slate-800">{annotation.sourceClinician}</strong>
                  </span>
                  {annotation.sourceDocRef && (
                    <span>
                      Ref: <strong className="font-mono text-teal-700">{annotation.sourceDocRef}</strong>
                    </span>
                  )}
                  <span>Date: {annotation.documentedDate}</span>
                </div>
              </div>
            </div>

            {/* Prescribed Treatment & Instructions */}
            {annotation.treatmentPrescribed && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Prescribed Treatment & Care Plan</span>
                </h4>
                <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100 text-slate-800 leading-relaxed">
                  <p>{annotation.treatmentPrescribed}</p>
                </div>
              </div>
            )}

            {/* Related Prescribed Medications */}
            {annotation.relatedMedications.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-teal-600" />
                  <span>Active Linked Medications ({annotation.relatedMedications.length})</span>
                </h4>
                <div className="space-y-1.5">
                  {annotation.relatedMedications.map((med) => (
                    <div
                      key={med.id}
                      className="p-3 rounded-xl border border-slate-200 hover:border-teal-300 bg-white transition-all flex items-center justify-between gap-3 shadow-2xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{med.name}</span>
                          <span className="px-1.5 py-0.2 rounded bg-teal-50 text-teal-800 font-mono text-[10px] font-semibold">
                            {med.dosage}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{med.instructions}</p>
                      </div>
                      {onOpenMedication && (
                        <button
                          onClick={() => onOpenMedication(med.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-colors flex items-center gap-1 shrink-0"
                        >
                          <span>Details</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documented Symptoms */}
            {annotation.relatedSymptoms.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-600" />
                  <span>Documented Symptoms</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {annotation.relatedSymptoms.map((symptom, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-medium"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Timeline of Recorded Changes Over Time */}
            {annotation.historyTimeline && annotation.historyTimeline.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-600" />
                  <span>Changes Recorded Over Time</span>
                </h4>
                <div className="relative pl-5 border-l-2 border-slate-200 space-y-3">
                  {annotation.historyTimeline.map((item, idx) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-[25px] top-0.5 w-3 h-3 rounded-full bg-teal-600 border-2 border-white shadow-xs" />
                      <div className="text-[11px] text-slate-400 font-mono">{item.date}</div>
                      <div className="font-semibold text-slate-900 text-xs">{item.event}</div>
                      <p className="text-slate-600 text-[11px] mt-0.5 leading-relaxed">{item.finding}</p>
                      <div className="text-[10px] text-slate-400 mt-0.5">By {item.clinician}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Supporting Clinical Diagnostic Reports */}
            {annotation.relatedReportIds.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-teal-600" />
                  <span>Supporting Diagnostic Reports</span>
                </h4>
                <div className="space-y-1.5">
                  {annotation.relatedReportIds.map((repId) => (
                    <div
                      key={repId}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 text-xs block">
                          Official Diagnostic Chart Report
                        </span>
                        <span className="font-mono text-[10px] text-teal-700">
                          {annotation.sourceDocRef || repId}
                        </span>
                      </div>
                      {onOpenReport && (
                        <button
                          onClick={() => onOpenReport(repId)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                        >
                          <span>Open Report</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Honest Empty State when No Clinical Records Exist */
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-500 mx-auto flex items-center justify-center">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">
                No Relevant Medical Record Available
              </h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed max-w-xs mx-auto">
                No diagnoses, surgical events, injuries, or clinical examinations have been recorded for the{' '}
                <strong>{structure.name.toLowerCase()}</strong> in {patientName}'s authorized hospital chart.
              </p>
            </div>
            <div className="text-[10px] text-slate-400 italic">
              AegisHealth does not infer health status without verified clinician documentation.
            </div>
          </div>
        )}

        {/* 3. Safety Notice Footer */}
        <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 leading-relaxed flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Clinical Safety Reminder:</strong> This 3D visualization helps you explore your verified medical records
            and understand anatomical relationships. It does not replace in-person clinical diagnosis or examination by your physician.
          </p>
        </div>
      </div>
    </div>
  );
};
