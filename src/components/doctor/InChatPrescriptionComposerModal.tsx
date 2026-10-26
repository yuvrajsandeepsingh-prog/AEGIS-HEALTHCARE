import React, { useState } from 'react';
import {
  X,
  Pill,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  AlertCircle,
  ShieldCheck,
  Stethoscope,
  ChevronRight,
  Sparkles,
  Send
} from 'lucide-react';
import { Patient, DoctorProfile } from '../../types';
import { healthStore } from '../../services/healthStore';

interface InChatPrescriptionComposerModalProps {
  patient: Patient;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface MedicineFormItem {
  name: string;
  genericName: string;
  dosage: string;
  form: 'tablet' | 'capsule' | 'injection' | 'syrup' | 'inhaler' | 'cream' | 'drops';
  unitLabel: string;
  frequencyDescription: string;
  timesPerDay: number;
  scheduleTimes: string[];
  doseQuantity: number;
  durationDays: number;
  instructions: string;
  warnings: string;
  foodInteraction: 'Take with food' | 'Take on empty stomach' | 'Take without regard to meals';
}

export const InChatPrescriptionComposerModal: React.FC<InChatPrescriptionComposerModalProps> = ({
  patient,
  isOpen,
  onClose,
  onSuccess
}) => {
  const doctor = healthStore.getCurrentUser();

  const [step, setStep] = useState<'form' | 'review'>('form');
  const [diagnosis, setDiagnosis] = useState(patient.diagnosis || 'Clinical evaluation & treatment');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isApprovedByDoctor, setIsApprovedByDoctor] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Demo Catalog defaults (Paracetamol, Cetirizine, Ibuprofen)
  const defaultMedItem: MedicineFormItem = {
    name: 'Paracetamol (Acetaminophen)',
    genericName: 'Paracetamol',
    dosage: '500 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Every 6 hours as needed for fever/pain',
    timesPerDay: 4,
    scheduleTimes: ['08:00', '14:00', '20:00', '02:00'],
    doseQuantity: 1,
    durationDays: 5,
    instructions: 'Take 1 tablet every 6 hours as needed for mild pain or fever. Do not exceed 4g daily.',
    warnings: 'DEMO CATALOG EXAMPLE ONLY. Do not use without physician supervision.',
    foodInteraction: 'Take without regard to meals'
  };

  const [medicines, setMedicines] = useState<MedicineFormItem[]>([{ ...defaultMedItem }]);

  if (!isOpen) return null;

  const handleAddMedicine = () => {
    setMedicines((prev) => [
      ...prev,
      {
        name: 'Cetirizine',
        genericName: 'Cetirizine HCl',
        dosage: '10 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Once daily at bedtime',
        timesPerDay: 1,
        scheduleTimes: ['21:00'],
        doseQuantity: 1,
        durationDays: 10,
        instructions: 'Take 1 tablet once daily in the evening for allergy symptoms.',
        warnings: 'DEMO CATALOG EXAMPLE ONLY. May cause mild drowsiness.',
        foodInteraction: 'Take without regard to meals'
      }
    ]);
  };

  const handleRemoveMedicine = (index: number) => {
    if (medicines.length <= 1) return;
    setMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedChange = (index: number, field: keyof MedicineFormItem, value: any) => {
    setMedicines((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    );
  };

  const handleSelectCatalogItem = (catalogType: 'paracetamol' | 'cetirizine' | 'ibuprofen') => {
    let preset: MedicineFormItem;
    if (catalogType === 'paracetamol') {
      preset = {
        name: 'Paracetamol (Acetaminophen)',
        genericName: 'Paracetamol',
        dosage: '500 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Every 6 hours as needed for pain/fever',
        timesPerDay: 4,
        scheduleTimes: ['08:00', '14:00', '20:00', '02:00'],
        doseQuantity: 1,
        durationDays: 5,
        instructions: 'Take 1 tablet every 6 hours as needed for pain or fever.',
        warnings: 'DEMO CATALOG EXAMPLE ONLY.',
        foodInteraction: 'Take without regard to meals'
      };
    } else if (catalogType === 'cetirizine') {
      preset = {
        name: 'Cetirizine HCl',
        genericName: 'Cetirizine',
        dosage: '10 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Once daily evening',
        timesPerDay: 1,
        scheduleTimes: ['21:00'],
        doseQuantity: 1,
        durationDays: 7,
        instructions: 'Take 1 tablet daily for allergy symptoms.',
        warnings: 'DEMO CATALOG EXAMPLE ONLY. May cause drowsiness.',
        foodInteraction: 'Take without regard to meals'
      };
    } else {
      preset = {
        name: 'Ibuprofen',
        genericName: 'Ibuprofen',
        dosage: '400 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Three times daily after meals',
        timesPerDay: 3,
        scheduleTimes: ['08:00', '14:00', '20:00'],
        doseQuantity: 1,
        durationDays: 5,
        instructions: 'Take 1 tablet three times daily with food for inflammation.',
        warnings: 'DEMO CATALOG EXAMPLE ONLY. Take with food to protect stomach.',
        foodInteraction: 'Take with food'
      };
    }

    setMedicines((prev) => [...prev, preset]);
  };

  const handleGoToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    for (let i = 0; i < medicines.length; i++) {
      if (!medicines[i].name.trim() || !medicines[i].dosage.trim()) {
        setErrorMessage(`Please specify a valid medicine name and strength for item #${i + 1}.`);
        return;
      }
    }

    setStep('review');
  };

  const handleConfirmAndIssue = () => {
    if (!isApprovedByDoctor) {
      setErrorMessage('Please confirm physician approval by checking the authorization box.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // 1. Issue prescription to persist in database medications collection
      const createdMeds = healthStore.issuePrescription({
        patientId: patient.id,
        doctorId: doctor.id,
        diagnosis,
        clinicalNotes,
        medicines
      });

      // 2. Send structured prescription card message into the chat conversation
      const rxId = createdMeds[0]?.prescriptionId || `rx_${Date.now()}`;
      const summaryText = `Prescription from Dr. ${doctor.name}: ${createdMeds.map((m) => `${m.name} (${m.dosage})`).join(', ')}. Issued for ${diagnosis}.`;

      healthStore.sendPrescriptionCardMessage(
        patient.id,
        rxId,
        summaryText,
        createdMeds.map((m) => ({
          name: m.name,
          dosage: m.dosage,
          frequencyDescription: m.frequencyDescription,
          durationDays: m.durationDays,
          instructions: m.instructions,
          foodInteraction: m.foodInteraction
        }))
      );

      setIsSubmitting(false);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Failed to issue prescription card. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <span>In-Chat Prescription Composer</span>
                <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-800 text-[10px] font-bold uppercase border border-teal-200">
                  Secure Chat Rx
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Patient: <strong className="text-slate-900">{patient.name}</strong> ({patient.mrn}) · Prescribing Doctor: {doctor.name}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {step === 'form' && (
          <form onSubmit={handleGoToReview} className="space-y-4 text-xs">
            {/* Demo Medicine Catalog Picker */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-[10px] uppercase text-slate-500 tracking-wider block">
                Demo Medicine Catalog Examples (Selectable Student Demonstration Data):
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectCatalogItem('paracetamol')}
                  className="px-3 py-1.5 bg-white hover:bg-teal-50 text-teal-900 font-semibold rounded-xl border border-slate-200 hover:border-teal-300 shadow-2xs flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-teal-600" />
                  <span>+ Paracetamol (Pain/Fever)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCatalogItem('cetirizine')}
                  className="px-3 py-1.5 bg-white hover:bg-teal-50 text-teal-900 font-semibold rounded-xl border border-slate-200 hover:border-teal-300 shadow-2xs flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-teal-600" />
                  <span>+ Cetirizine (Allergy)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCatalogItem('ibuprofen')}
                  className="px-3 py-1.5 bg-white hover:bg-teal-50 text-teal-900 font-semibold rounded-xl border border-slate-200 hover:border-teal-300 shadow-2xs flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 text-teal-600" />
                  <span>+ Ibuprofen (Inflammation)</span>
                </button>
              </div>
              <p className="text-[10px] text-slate-400 italic">
                Note: Catalog items are selectable examples for demonstration only and do not constitute clinical advice.
              </p>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-800">Primary Indication / Reason:</label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            {/* Medicines List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Draft Prescription Items ({medicines.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddMedicine}
                  className="px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold rounded-xl text-xs flex items-center gap-1 border border-teal-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Medicine</span>
                </button>
              </div>

              {medicines.map((med, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5">
                    <span className="font-bold text-teal-900 text-xs">Medicine Item #{idx + 1}</span>
                    {medicines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(idx)}
                        className="text-rose-600 hover:text-rose-800 p-1 flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Medicine Name & Strength:</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Paracetamol 500 mg"
                        value={med.name}
                        onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Duration (Days):</label>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        value={med.durationDays}
                        onChange={(e) => handleMedChange(idx, 'durationDays', parseInt(e.target.value) || 7)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Administration Instructions (Sig):</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Take 1 tablet every 6 hours as needed"
                      value={med.instructions}
                      onChange={(e) => handleMedChange(idx, 'instructions', e.target.value)}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1.5"
              >
                <span>Review Prescription Card</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {step === 'review' && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-xl space-y-1">
              <span className="font-bold text-teal-900 text-xs uppercase block">Prescription Card Review</span>
              <p className="text-teal-950">
                This structured prescription card will be sent directly into the shared patient chat. The patient can review the card and click "Add to My Medicines" to instantly sync the prescription.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Recipient Patient</span>
              <p className="font-bold text-slate-900 text-sm">{patient.name} (MRN: {patient.mrn})</p>
              <div className="pt-2 border-t border-slate-200 space-y-1">
                <span className="font-bold text-slate-700 block">Medications ({medicines.length}):</span>
                {medicines.map((m, idx) => (
                  <div key={idx} className="text-slate-800 font-medium">
                    • <strong>{m.name}</strong> — {m.instructions} ({m.durationDays} days)
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isApprovedByDoctor}
                  onChange={(e) => setIsApprovedByDoctor(e.target.checked)}
                  className="mt-0.5 rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                />
                <span className="font-bold text-slate-900 text-xs">
                  I explicitly verify and authorize sending this structured prescription card through the chat.
                </span>
              </label>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ← Back to Edit
              </button>

              <button
                type="button"
                onClick={handleConfirmAndIssue}
                disabled={!isApprovedByDoctor || isSubmitting}
                className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Issuing Prescription...' : 'Issue & Send Prescription Card'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
