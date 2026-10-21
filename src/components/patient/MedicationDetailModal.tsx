import React, { useState } from 'react';
import {
  X,
  Pill,
  ShieldAlert,
  Clock,
  Utensils,
  AlertTriangle,
  History,
  FileCheck2,
  Calendar,
  PackageCheck,
  Sparkles,
  RefreshCw,
  Bot
} from 'lucide-react';
import { PrescriptionMedication } from '../../types';
import { calculateMedicationStock, healthStore } from '../../services/healthStore';
import { MedicationThumbnail } from '../common/MedicationThumbnail';

interface MedicationDetailModalProps {
  medication: PrescriptionMedication | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenStockModal: () => void;
  onOpenPrescriptionModal: () => void;
}

export const MedicationDetailModal: React.FC<MedicationDetailModalProps> = ({
  medication,
  isOpen,
  onClose,
  onOpenStockModal,
  onOpenPrescriptionModal
}) => {
  if (!isOpen || !medication) return null;

  const stockCalc = calculateMedicationStock(medication);
  const marItems = healthStore.getMARItems().filter((m) => m.medicationId === medication.id);

  const [showAiBriefing, setShowAiBriefing] = useState(false);
  const [aiBriefingText, setAiBriefingText] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleFetchAiBriefing = async () => {
    if (isLoadingAi) return;
    setIsLoadingAi(true);
    setAiError(null);
    setShowAiBriefing(true);

    try {
      const res = await fetch('/api/ai/medication-consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          medicationId: medication.id,
          medicationName: medication.name
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to retrieve AI briefing.');
      }
      setAiBriefingText(data.text);
    } catch (err: any) {
      console.error('Medication AI error:', err);
      setAiError(err.message || 'Clinical pharmacologist service temporarily unavailable.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <MedicationThumbnail medication={medication} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">{medication.name}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                  {medication.dosage}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Generic: {medication.genericName} {medication.brandName ? `(${medication.brandName})` : ''}
              </p>
              <p className="text-[10px] text-slate-400 italic">Generic illustrative rendering · Not actual product photo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Stock & Schedule Summary Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Remaining Supply</span>
              <span className={`text-base font-bold ${stockCalc.isLowStock ? 'text-amber-700' : 'text-slate-900'}`}>
                {stockCalc.currentStock} {medication.unitLabel}
              </span>
              <span className="text-[11px] text-slate-500 block">~{stockCalc.daysRemaining} days left</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Scheduled Times</span>
              <span className="font-semibold text-slate-800">{medication.scheduleTimes.join(', ')}</span>
              <span className="text-[11px] text-slate-500 block">{medication.timesPerDay}x daily</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Projected Run Out</span>
              <span className="font-semibold text-slate-800">{stockCalc.estimatedRunOutDate}</span>
              <span className="text-[11px] text-teal-700 block font-medium">Auto-calculated</span>
            </div>
          </div>

          {/* Prescribing Instructions */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              <span>How To Take This Medicine</span>
            </h4>
            <div className="p-3.5 bg-teal-50/50 rounded-xl border border-teal-100 text-xs text-slate-800 leading-relaxed space-y-2">
              <p className="font-medium text-teal-950">{medication.instructions}</p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600">
                <span className="flex items-center gap-1">
                  <Utensils className="w-3.5 h-3.5 text-teal-600" />
                  <strong>Food rule:</strong> {medication.foodInteraction}
                </span>
                <span>·</span>
                <span>
                  <strong>Form:</strong> {medication.form}
                </span>
                <span>·</span>
                <span>
                  <strong>Dose:</strong> {medication.doseQuantity} {medication.unitLabel} per administration
                </span>
              </div>
            </div>
          </div>

          {/* AI Medication Safety & Pharmacologist Briefing */}
          <div className="p-3.5 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50/70 to-teal-50/60 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">AI Clinical Safety Briefing</h4>
                  <p className="text-[10px] text-slate-500">Gemini pharmacologist review · Interactions & guidance</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleFetchAiBriefing}
                disabled={isLoadingAi}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs font-semibold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors shrink-0"
              >
                {isLoadingAi ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Consulting...</span>
                  </>
                ) : showAiBriefing ? (
                  <>
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    <span>Run AI Safety Check</span>
                  </>
                )}
              </button>
            </div>

            {showAiBriefing && (
              <div className="mt-2 pt-2 border-t border-indigo-100 text-xs">
                {isLoadingAi ? (
                  <div className="py-4 flex items-center justify-center gap-2 text-indigo-700">
                    <Bot className="w-4 h-4 animate-spin" />
                    <span className="text-xs font-medium">Analyzing dosage timing, interactions and inventory...</span>
                  </div>
                ) : aiError ? (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs space-y-1">
                    <p className="font-semibold">{aiError}</p>
                    <button
                      type="button"
                      onClick={handleFetchAiBriefing}
                      className="text-[11px] underline font-bold hover:text-rose-900"
                    >
                      Try again
                    </button>
                  </div>
                ) : aiBriefingText ? (
                  <div className="p-3 bg-white rounded-lg border border-indigo-100 text-slate-800 leading-relaxed whitespace-pre-wrap text-[11px]">
                    {aiBriefingText}
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Warnings & Precautions */}
          {medication.warnings && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Doctor Warnings & Precautions</span>
              </h4>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                {medication.warnings}
              </div>
            </div>
          )}

          {/* Known Potential Side Effects */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
              <span>Reported Side Effects</span>
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {medication.sideEffects.map((effect, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {effect}
                </span>
              ))}
            </div>
          </div>

          {/* Recent Dose Administration Log */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span>Recent Dose Administration History</span>
            </h4>
            <div className="space-y-1.5">
              {marItems.length === 0 ? (
                <p className="text-xs text-slate-400 italic p-2">No dose entries recorded yet today.</p>
              ) : (
                marItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-lg border border-slate-200 text-xs flex items-center justify-between"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">{item.scheduledTime} Dose</span>
                      <span className="text-[11px] text-slate-500 block">
                        Administered by: {item.administeredByStaffName}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200">
                      Completed ✓
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Prescribing Clinician Credentials */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Prescribing Clinician</span>
            <p className="font-semibold text-slate-900">{medication.prescribingDoctor.name}</p>
            <p className="text-slate-600">{medication.prescribingDoctor.specialty}</p>
            <p className="text-[11px] text-slate-500">
              {medication.prescribingDoctor.hospital} · License {medication.prescribingDoctor.license}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenPrescriptionModal();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-teal-600" />
            <span>View Full Rx</span>
          </button>
          
          <button
            onClick={() => {
              onClose();
              onOpenStockModal();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs"
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Update Physical Stock</span>
          </button>
        </div>
      </div>
    </div>
  );
};
