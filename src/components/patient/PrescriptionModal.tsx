import React from 'react';
import {
  X,
  Printer,
  FileCheck2,
  Building2,
  Stethoscope,
  Shield,
  Download,
  AlertCircle
} from 'lucide-react';
import { PrescriptionMedication, Patient } from '../../types';

interface PrescriptionModalProps {
  medication?: PrescriptionMedication | null;
  allMedications: PrescriptionMedication[];
  patient: Patient;
  isOpen: boolean;
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({
  medication,
  allMedications,
  patient,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  // If a specific medication was passed, show that or show the full active Rx bundle
  const medsToDisplay = medication ? [medication] : allMedications.filter((m) => m.status === 'active');
  const prescriber = medsToDisplay[0]?.prescribingDoctor || {
    name: 'Dr. Alistair Chen, MD',
    specialty: 'General & Hepato-Pancreato-Biliary Surgery',
    hospital: 'St. Jude Metropolitan Medical Center',
    license: 'MD-849204-GA'
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Actions bar */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-teal-700" />
            <span className="font-semibold text-xs text-slate-800">
              Digital Medical Prescription (E-Prescription Record)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Prescription</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Prescription Paper Surface */}
        <div className="p-6 sm:p-8 space-y-6 text-slate-800 bg-white" id="printable-rx">
          {/* Clinic Header */}
          <div className="border-b-2 border-slate-900 pb-5">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-black tracking-tight text-slate-950 uppercase">
                  {prescriber.hospital}
                </h2>
                <p className="text-xs font-semibold text-slate-700">
                  Department of Surgery & Post-Operative Care
                </p>
                <p className="text-[11px] text-slate-500">
                  700 Hospital Way, Suite 400 · Phone: (555) 782-9900 · DEA: FC8891041
                </p>
              </div>
              <div className="text-right">
                <div className="font-bold text-sm text-slate-950">{prescriber.name}</div>
                <div className="text-xs text-slate-600">{prescriber.specialty}</div>
                <div className="text-[11px] font-mono text-slate-500">License: {prescriber.license}</div>
              </div>
            </div>
          </div>

          {/* Patient Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Patient Name</span>
              <span className="font-bold text-slate-900">{patient.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Medical Record #</span>
              <span className="font-mono font-bold text-slate-900">{patient.mrn}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">DOB / Age</span>
              <span className="text-slate-800">{patient.dob} ({patient.age}y / {patient.gender})</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Allergies</span>
              <span className="font-semibold text-rose-700">{patient.allergies.join(', ') || 'NKDA'}</span>
            </div>
          </div>

          {/* Rx Symbol & Medication List */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-serif font-black text-slate-950 italic">℞</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="space-y-5">
              {medsToDisplay.map((med, index) => (
                <div
                  key={med.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 relative"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-700">#{index + 1}</span>
                        <h4 className="font-bold text-sm text-slate-950">
                          {med.name} ({med.genericName})
                        </h4>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200">
                          {med.dosage}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        <span className="font-semibold">Sig: </span>
                        {med.instructions}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-mono font-bold text-slate-900">
                        Qty: {med.startingQuantity} {med.unitLabel}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Duration: {med.durationDays} days
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <div className="flex items-center gap-2">
                      <span>Frequency: <strong>{med.frequencyDescription}</strong></span>
                      <span>·</span>
                      <span>Food: <strong>{med.foodInteraction}</strong></span>
                    </div>
                    <span className="font-mono text-[10px] bg-slate-200/80 px-2 py-0.5 rounded text-slate-700">
                      Rx #{med.rxNumber}
                    </span>
                  </div>

                  {med.warnings && (
                    <p className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded-lg border border-amber-200/70">
                      <strong>Prescriber Precaution:</strong> {med.warnings}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Signature & Barcode footer */}
          <div className="pt-4 border-t-2 border-slate-900 flex items-end justify-between">
            <div className="space-y-1">
              <div className="font-mono text-[11px] text-slate-500">
                DISPENSE AS WRITTEN · ELECTRONICALLY SIGNED
              </div>
              <div className="text-xs font-bold text-slate-900 font-serif italic text-indigo-900">
                /s/ Alistair Chen, MD, FACS
              </div>
              <div className="text-[10px] text-slate-400">
                Signed on: {new Date().toLocaleDateString()} via St. Jude Health CPOE System
              </div>
            </div>

            {/* Fictional Barcode visual */}
            <div className="text-right">
              <div className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
                ||| | |||| | ||| || ||||| ||| |||
              </div>
              <div className="font-mono text-[9px] text-slate-400">
                {medsToDisplay[0]?.rxNumber || 'RX-SECURE-2026'}
              </div>
            </div>
          </div>

          {/* Disclaimer banner */}
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[11px]">
            <AlertCircle className="w-4 h-4 shrink-0 text-teal-600" />
            <span>
              <strong>Demonstration Prototype Record:</strong> Clinically realistic fictional data generated for user interface evaluation. Not a valid real-world prescription.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
