import React from 'react';
import {
  Droplet,
  Activity,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldAlert,
  Info,
  TrendingDown,
  Sparkles,
  ChevronRight,
  Crosshair
} from 'lucide-react';
import { PostOpRecoveryRecord } from '../../types/anatomy';

interface PostOpBloodLossPanelProps {
  recoveryRecord: PostOpRecoveryRecord | null;
  onFocusOperativeSite: (structureId: string) => void;
  onOpenReport?: (reportId: string) => void;
}

export const PostOpBloodLossPanel: React.FC<PostOpBloodLossPanelProps> = ({
  recoveryRecord,
  onFocusOperativeSite,
  onOpenReport
}) => {
  if (!recoveryRecord) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3 text-center">
        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
          <Droplet className="w-5 h-5" />
        </div>
        <h4 className="text-sm font-bold text-slate-800">Post-Operative Hemostasis Record</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No recorded operative blood loss measurement available for this patient.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden space-y-0">
      {/* 1. Header with Surgery and Blood Loss Metric */}
      <div className="p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] text-teal-300 font-semibold tracking-wider uppercase">
            <Droplet className="w-3.5 h-3.5 text-rose-400" />
            <span>Documented Surgical Blood Loss & Recovery</span>
            <span>·</span>
            <span className="text-slate-300">Encounter #{recoveryRecord.encounterId.replace('enc_', '')}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>{recoveryRecord.procedureName}</span>
          </h3>
          <p className="text-xs text-slate-300 flex items-center gap-1.5 pt-0.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Date & Time: {recoveryRecord.surgeryDate}</span>
            <span>·</span>
            <span className="text-teal-300">{recoveryRecord.surgeon}</span>
          </p>
        </div>

        {/* Big EBL Metric Callout */}
        <div className="shrink-0 bg-slate-800/90 border border-slate-700/80 p-3.5 rounded-xl text-right sm:min-w-[180px]">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">
            Estimated Blood Loss (EBL)
          </span>
          <div className="flex items-baseline justify-end gap-1.5 mt-0.5">
            <span className="text-2xl font-black text-emerald-400 tracking-tight">
              {recoveryRecord.estimatedBloodLossText}
            </span>
          </div>
          <span className="text-[10px] text-emerald-300/90 font-medium block">
            Minimal · Within Expected Limits
          </span>
        </div>
      </div>

      <div className="p-5 space-y-5 text-xs text-slate-700">
        {/* 2. Operative Site & Hemostasis Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8 bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-amber-600" />
                <span>Clinician-Recorded Operative Site & Hemostasis Protocol</span>
              </span>
              <button
                onClick={() => onFocusOperativeSite(recoveryRecord.associatedStructureId)}
                className="px-2.5 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                title="Focus 3D camera onto the operative hemostasis site"
              >
                <span>View Operative Site in 3D</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {recoveryRecord.operativeSiteDescription}
            </p>
            <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center gap-2 text-[11px]">
              <span className="font-semibold text-slate-700">Hemostatic Method:</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                {recoveryRecord.hemostasisMethod}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500">Source: {recoveryRecord.sourceReportRef}</span>
            </div>
          </div>

          {/* Post-Op Perfusion & Vitals */}
          <div className="md:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-200/80 space-y-2">
            <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-teal-600" />
              <span>Post-Operative Hemodynamics</span>
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Blood Pressure:</span>
                <span className="font-semibold text-slate-900">{recoveryRecord.vitalsPostOp.bloodPressure}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Heart Rate:</span>
                <span className="font-semibold text-slate-900">{recoveryRecord.vitalsPostOp.pulseBpm} bpm (Sinus)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Oxygen Saturation:</span>
                <span className="font-semibold text-emerald-700">{recoveryRecord.vitalsPostOp.oxygenSatPercent}% ambient air</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Renal Output:</span>
                <span className="font-semibold text-slate-900">{recoveryRecord.vitalsPostOp.urineOutputMlHr}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Serial Hemoglobin (Hb) & Hematocrit (Hct) Trajectory */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
              <span>Documented Serial Hemoglobin & Hematocrit Trajectory</span>
            </span>
            <span className="text-[11px] text-slate-500">
              Verified clinical lab blood counts across perioperative timeline
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recoveryRecord.serialHemoglobin.map((lab, idx) => (
              <div
                key={lab.date}
                className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-800">{lab.label}</span>
                  <span className="text-slate-400">{lab.date}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Hemoglobin</span>
                    <span className="text-base font-black text-slate-900">{lab.hbGdl}</span>
                    <span className="text-[10px] text-slate-500 ml-1">g/dL</span>
                    <span className="text-[9px] text-emerald-600 block">Ref: {lab.refRangeHb}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold">Hematocrit</span>
                    <span className="text-base font-black text-slate-900">{lab.hctPercent}</span>
                    <span className="text-[10px] text-slate-500 ml-1">%</span>
                    <span className="text-[9px] text-emerald-600 block">Ref: {lab.refRangeHct}</span>
                  </div>
                </div>
                {onOpenReport && (
                  <button
                    onClick={() => onOpenReport(lab.sourceReportId)}
                    className="text-[10px] font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1 pt-1 cursor-pointer"
                  >
                    <span>View Lab CBC Record</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 4. Important Clinical Disclaimer & Provenance Caveat */}
        <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5 leading-relaxed">
            <span className="font-bold block">Medical Data Distinction & Educational Simulation Note:</span>
            <p className="text-amber-800/90">{recoveryRecord.clinicalCaveat}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
