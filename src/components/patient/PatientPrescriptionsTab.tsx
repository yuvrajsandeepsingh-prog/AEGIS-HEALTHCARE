import React, { useState } from 'react';
import {
  FileCheck2,
  Pill,
  Clock,
  Package,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  Eye
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { PrescriptionMedication } from '../../types';
import { formatShortClinicalDate, isPrescriptionActiveOnDate } from '../../utils/clinicalDate';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { StockUpdateModal } from './StockUpdateModal';

export const PatientPrescriptionsTab: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const simulatedDate = healthStore.getSimulatedDate();
  const allMeds = healthStore.getMedications(patient.id);
  const activeMeds = allMeds.filter((m) => isPrescriptionActiveOnDate(m, simulatedDate));

  const [filter, setFilter] = useState<'active' | 'all' | 'completed'>('active');
  const [rxModalMed, setRxModalMed] = useState<PrescriptionMedication | null>(null);
  const [detailModalMed, setDetailModalMed] = useState<PrescriptionMedication | null>(null);
  const [stockModalMed, setStockModalMed] = useState<PrescriptionMedication | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const visibleMeds =
    filter === 'active'
      ? activeMeds
      : filter === 'completed'
      ? allMeds.filter((m) => !isPrescriptionActiveOnDate(m, simulatedDate))
      : allMeds;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1D1D1F]">
            Digital Prescriptions
          </h1>
          <p className="text-[15px] text-[#626B73]">
            Review your active and past prescriptions, dosing instructions, and verified refill supplies.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E2E8ED]">
            {(
              [
                { id: 'active', label: `Active (${activeMeds.length})` },
                { id: 'all', label: `All (${allMeds.length})` },
                { id: 'completed', label: `Past (${allMeds.length - activeMeds.length})` }
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  filter === item.id
                    ? 'bg-[#287C73] text-white'
                    : 'text-[#626B73] hover:text-[#1D1D1F]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {activeMeds.length > 0 && (
            <button
              type="button"
              onClick={() => setRxModalMed(activeMeds[0])}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Full Prescription</span>
            </button>
          )}
        </div>
      </div>

      {toast && (
        <div className="p-4 rounded-2xl bg-[#E7F2EE] border border-[#D5E8DF] text-[#1D1D1F] text-sm font-medium flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#287C73] shrink-0" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs font-semibold text-[#287C73] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {visibleMeds.length === 0 ? (
        <div className="bg-white rounded-[20px] border border-[#E2E8ED] p-10 text-center space-y-2">
          <Pill className="w-8 h-8 text-[#287C73] mx-auto" />
          <h2 className="text-base font-semibold text-[#1D1D1F]">No prescriptions in this view</h2>
          <p className="text-sm text-[#626B73]">
            Prescriptions issued by your care team will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleMeds.map((med) => {
            const stock = calculateMedicationStock(med);
            const isActiveToday = isPrescriptionActiveOnDate(med, simulatedDate);
            const isExpiredDate = med.status === 'active' && !isActiveToday;
            return (
              <div
                key={med.id}
                className="bg-white rounded-[20px] border border-[#E2E8ED] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-medium text-[#626B73]">
                          {med.rxNumber}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${
                            isActiveToday
                              ? 'bg-[#E7F2EE] text-[#287C73] border-[#D5E8DF]'
                              : isExpiredDate
                              ? 'bg-amber-50 text-amber-900 border-amber-200'
                              : 'bg-[#F5F5F7] text-[#626B73] border-[#E2E8ED]'
                          }`}
                        >
                          {isActiveToday
                            ? 'Active'
                            : isExpiredDate
                            ? 'Expired'
                            : med.status === 'completed'
                            ? 'Completed'
                            : 'Discontinued'}
                        </span>
                      </div>
                      <h2 className="text-lg font-semibold text-[#1D1D1F] leading-snug">
                        {med.name} <span className="font-normal text-[#626B73]">{med.dosage}</span>
                      </h2>
                      <p className="text-xs text-[#626B73] tabular-nums">
                        {formatShortClinicalDate(med.startDate)} – {formatShortClinicalDate(med.endDate)}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-[#E7F2EE] text-[#287C73] flex items-center justify-center shrink-0">
                      <Pill className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-sm text-[#626B73] leading-relaxed">{med.instructions}</p>

                  <div className="space-y-1.5 text-sm text-[#1D1D1F] pt-1">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#287C73] shrink-0" />
                      <span>{med.frequencyDescription}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-[#626B73] shrink-0" />
                      <span className="text-[#626B73]">{med.prescribingDoctor.name}</span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      {stock.isLowStock ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      ) : (
                        <Package className="w-4 h-4 text-[#626B73] shrink-0" />
                      )}
                      <span className={stock.isLowStock ? 'text-amber-800 font-medium' : 'text-[#626B73]'}>
                        {stock.currentStock} {med.unitLabel} left · ~{stock.daysRemaining} days supply
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8ED] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRxModalMed(med)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>View Digital Rx</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailModalMed(med)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F5F5F7] hover:bg-[#E7F2EE] text-[#1D1D1F] text-sm font-medium transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-[#626B73]" />
                    <span>Details</span>
                  </button>
                  {med.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => setStockModalMed(med)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E8ED] hover:bg-[#F5F5F7] text-[#1D1D1F] text-sm font-medium transition-colors cursor-pointer ml-auto"
                    >
                      <Package className="w-4 h-4 text-[#626B73]" />
                      <span>Update Stock</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rxModalMed && (
        <PrescriptionModal
          medication={rxModalMed}
          allMedications={activeMeds.length > 0 ? activeMeds : allMeds}
          patient={patient}
          isOpen={true}
          onClose={() => setRxModalMed(null)}
        />
      )}

      {detailModalMed && (
        <MedicationDetailModal
          medication={detailModalMed}
          isOpen={true}
          onClose={() => setDetailModalMed(null)}
          onOpenStockModal={() => {
            const med = detailModalMed;
            setDetailModalMed(null);
            setStockModalMed(med);
          }}
          onOpenPrescriptionModal={() => {
            const med = detailModalMed;
            setDetailModalMed(null);
            setRxModalMed(med);
          }}
        />
      )}

      {stockModalMed && (
        <StockUpdateModal
          medication={stockModalMed}
          isOpen={true}
          onClose={() => {
            setStockModalMed(null);
            setToast('Medication stock updated successfully.');
            window.setTimeout(() => setToast(null), 3500);
          }}
        />
      )}
    </div>
  );
};
