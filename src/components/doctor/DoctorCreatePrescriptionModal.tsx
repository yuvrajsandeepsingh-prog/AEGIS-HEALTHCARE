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
  Sparkles
} from 'lucide-react';
import { Patient, DoctorProfile } from '../../types';
import { healthStore } from '../../services/healthStore';

interface DoctorCreatePrescriptionModalProps {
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

export const DoctorCreatePrescriptionModal: React.FC<DoctorCreatePrescriptionModalProps> = ({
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

  const defaultMedItem: MedicineFormItem = {
    name: 'Metformin HCl',
    genericName: 'Metformin',
    dosage: '500 mg',
    form: 'tablet',
    unitLabel: 'tablets',
    frequencyDescription: 'Twice daily after meals (08:00, 20:00)',
    timesPerDay: 2,
    scheduleTimes: ['08:00', '20:00'],
    doseQuantity: 1,
    durationDays: 14,
    instructions: 'Take 1 tablet by mouth twice daily with morning and evening meals.',
    warnings: 'Take with food to prevent gastrointestinal upset. Avoid excessive alcohol intake.',
    foodInteraction: 'Take with food'
  };

  const [medicines, setMedicines] = useState<MedicineFormItem[]>([{ ...defaultMedItem }]);

  if (!isOpen) return null;

  const handleAddMedicine = () => {
    setMedicines((prev) => [
      ...prev,
      {
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        dosage: '10 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Once daily morning (09:00)',
        timesPerDay: 1,
        scheduleTimes: ['09:00'],
        doseQuantity: 1,
        durationDays: 30,
        instructions: 'Take 1 tablet in the morning with a full glass of water.',
        warnings: 'Monitor blood pressure regularly. Rise slowly from sitting position.',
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

  const handleQuickPreset = (presetType: 'metformin' | 'lisinopril' | 'amoxicillin' | 'albuterol' | 'cipro') => {
    let preset: MedicineFormItem;
    if (presetType === 'metformin') {
      preset = {
        name: 'Metformin HCl',
        genericName: 'Metformin',
        dosage: '500 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Twice daily after meals (08:00, 20:00)',
        timesPerDay: 2,
        scheduleTimes: ['08:00', '20:00'],
        doseQuantity: 1,
        durationDays: 14,
        instructions: 'Take 1 tablet by mouth twice daily with morning and evening meals.',
        warnings: 'Take with food to prevent stomach upset.',
        foodInteraction: 'Take with food'
      };
    } else if (presetType === 'lisinopril') {
      preset = {
        name: 'Lisinopril',
        genericName: 'Lisinopril',
        dosage: '10 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Once daily morning (09:00)',
        timesPerDay: 1,
        scheduleTimes: ['09:00'],
        doseQuantity: 1,
        durationDays: 30,
        instructions: 'Take 1 tablet by mouth every morning with water.',
        warnings: 'Monitor blood pressure daily.',
        foodInteraction: 'Take without regard to meals'
      };
    } else if (presetType === 'amoxicillin') {
      preset = {
        name: 'Amoxicillin & Clavulanate (Augmentin)',
        genericName: 'Amoxicillin / Clavulanate',
        dosage: '625 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Twice daily after meals (08:00, 20:00)',
        timesPerDay: 2,
        scheduleTimes: ['08:00', '20:00'],
        doseQuantity: 1,
        durationDays: 7,
        instructions: 'Take 1 tablet every 12 hours after food for 7 days until complete.',
        warnings: 'Complete full 7-day course. Take with food.',
        foodInteraction: 'Take with food'
      };
    } else if (presetType === 'albuterol') {
      preset = {
        name: 'Albuterol Sulfate Inhaler',
        genericName: 'Albuterol Inhalation Aerosol',
        dosage: '90 mcg/actuation',
        form: 'inhaler',
        unitLabel: 'puffs',
        frequencyDescription: '2 puffs every 6 hours as needed (08:00, 14:00, 20:00)',
        timesPerDay: 4,
        scheduleTimes: ['08:00', '14:00', '20:00', '02:00'],
        doseQuantity: 2,
        durationDays: 30,
        instructions: 'Inhale 2 puffs by mouth every 4-6 hours as needed for bronchospasm.',
        warnings: 'Rinse mouth after inhalation.',
        foodInteraction: 'Take without regard to meals'
      };
    } else {
      preset = {
        name: 'Ciprofloxacin HCl',
        genericName: 'Ciprofloxacin',
        dosage: '500 mg',
        form: 'tablet',
        unitLabel: 'tablets',
        frequencyDescription: 'Twice daily (08:00, 20:00)',
        timesPerDay: 2,
        scheduleTimes: ['08:00', '20:00'],
        doseQuantity: 1,
        durationDays: 7,
        instructions: 'Take 1 tablet every 12 hours with plenty of fluids.',
        warnings: 'Avoid taking with dairy products or antacids simultaneously.',
        foodInteraction: 'Take on empty stomach'
      };
    }

    setMedicines([preset]);
  };

  const handleGoToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validate medicines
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
      healthStore.issuePrescription({
        patientId: patient.id,
        doctorId: doctor.id,
        diagnosis,
        clinicalNotes,
        medicines
      });

      setIsSubmitting(false);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Failed to issue digital prescription. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto animate-in fade-in">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <span>Issue Digital Prescription</span>
                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase border border-indigo-200">
                  Rx Formulary
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Patient: <strong className="text-slate-900">{patient.name}</strong> ({patient.mrn}) · Prescribing Attending: {doctor.name}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: FORM ENTRY */}
        {step === 'form' && (
          <form onSubmit={handleGoToReview} className="space-y-5 text-xs">
            {/* Quick Test Presets */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5">
              <span className="font-bold text-[10px] uppercase text-slate-500 block">Quick Formulary Presets:</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickPreset('metformin')}
                  className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold rounded-lg border border-slate-200 hover:border-indigo-300"
                >
                  Metformin 500mg
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('lisinopril')}
                  className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold rounded-lg border border-slate-200 hover:border-indigo-300"
                >
                  Lisinopril 10mg
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('amoxicillin')}
                  className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold rounded-lg border border-slate-200 hover:border-indigo-300"
                >
                  Augmentin 625mg
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('albuterol')}
                  className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold rounded-lg border border-slate-200 hover:border-indigo-300"
                >
                  Albuterol Inhaler
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickPreset('cipro')}
                  className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-900 font-semibold rounded-lg border border-slate-200 hover:border-indigo-300"
                >
                  Ciprofloxacin 500mg
                </button>
              </div>
            </div>

            {/* General Order Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-bold text-slate-800">Primary Diagnosis / Treatment Indication:</label>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-800">Clinical Instructions / Notes for Pharmacist:</label>
                <input
                  type="text"
                  placeholder="e.g. Dispense 14-day supply with refills upon review"
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
            </div>

            {/* Medicines List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Prescribed Medications ({medicines.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddMedicine}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold rounded-xl text-xs flex items-center gap-1 border border-indigo-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Medication</span>
                </button>
              </div>

              {medicines.map((med, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 relative">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                    <span className="font-bold text-indigo-900 text-xs">Medication #{idx + 1}</span>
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Medicine Name:</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Metformin HCl"
                        value={med.name}
                        onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Generic Name:</label>
                      <input
                        type="text"
                        placeholder="e.g. Metformin"
                        value={med.genericName}
                        onChange={(e) => handleMedChange(idx, 'genericName', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Strength / Dosage:</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 500 mg or 10 mg"
                        value={med.dosage}
                        onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Form:</label>
                      <select
                        value={med.form}
                        onChange={(e) => handleMedChange(idx, 'form', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="tablet">Tablet</option>
                        <option value="capsule">Capsule</option>
                        <option value="syrup">Syrup</option>
                        <option value="injection">Injection</option>
                        <option value="inhaler">Inhaler</option>
                        <option value="cream">Cream</option>
                        <option value="drops">Drops</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Times / Day:</label>
                      <input
                        type="number"
                        min={1}
                        max={6}
                        value={med.timesPerDay}
                        onChange={(e) => handleMedChange(idx, 'timesPerDay', parseInt(e.target.value) || 1)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Dose Quantity:</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={med.doseQuantity}
                        onChange={(e) => handleMedChange(idx, 'doseQuantity', parseInt(e.target.value) || 1)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Duration (Days):</label>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        value={med.durationDays}
                        onChange={(e) => handleMedChange(idx, 'durationDays', parseInt(e.target.value) || 14)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Sig / Administration Instructions:</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Take 1 tablet by mouth twice daily with meals"
                        value={med.instructions}
                        onChange={(e) => handleMedChange(idx, 'instructions', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Food Interaction:</label>
                      <select
                        value={med.foodInteraction}
                        onChange={(e) => handleMedChange(idx, 'foodInteraction', e.target.value)}
                        className="w-full p-2 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="Take with food">Take with food</option>
                        <option value="Take on empty stomach">Take on empty stomach</option>
                        <option value="Take without regard to meals">Take without regard to meals</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit / Proceed to Review */}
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
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1.5"
              >
                <span>Review Prescription Order</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: REVIEW & ISSUE SCREEN */}
        {step === 'review' && (
          <div className="space-y-5 text-xs">
            <div className="p-4 bg-indigo-50/80 border border-indigo-200 rounded-xl space-y-1.5">
              <span className="font-bold text-indigo-900 text-xs uppercase tracking-wider block">
                Prescription Review & Verification Summary
              </span>
              <p className="text-indigo-950 font-medium">
                Please verify every medicine, dose, duration, and patient identity before issuing. This digital order will immediately sync with the patient's active Medicines section.
              </p>
            </div>

            {/* Order Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Patient Identity</span>
                <p className="font-bold text-slate-900 text-sm">{patient.name}</p>
                <p className="text-slate-500">MRN: {patient.mrn} · {patient.age}y {patient.gender}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Prescribing Physician</span>
                <p className="font-bold text-slate-900 text-sm">{doctor.name}</p>
                <p className="text-slate-500">{doctor.department || 'General Surgery'} · License: {doctor.licenseNumber || 'MD-84920'}</p>
              </div>
            </div>

            {/* Prescribed Items Table */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 uppercase text-xs">Approved Medications ({medicines.length}):</span>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {medicines.map((m, idx) => (
                  <div key={idx} className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{m.name} ({m.dosage})</span>
                      <span className="text-indigo-600 font-mono">{m.durationDays} Days</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      <strong>Instructions:</strong> {m.instructions} ({m.foodInteraction})
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Physician Approval Confirmation Checkbox */}
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isApprovedByDoctor}
                  onChange={(e) => setIsApprovedByDoctor(e.target.checked)}
                  className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span className="font-bold text-slate-900 text-xs">
                  I explicitly verify and authorize that every medication name, dosage, schedule, and patient identity in this prescription is accurate.
                </span>
              </label>
            </div>

            {/* Action Buttons */}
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
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl shadow-2xs flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Issuing Prescription...' : 'Confirm & Issue Prescription'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
