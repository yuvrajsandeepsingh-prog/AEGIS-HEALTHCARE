import React, { useState } from 'react';
import {
  Pill,
  Clock,
  Package,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Check,
  Plus
} from 'lucide-react';
import { healthStore, calculateMedicationStock } from '../../services/healthStore';
import { PrescriptionMedication } from '../../types';
import { StockUpdateModal } from './StockUpdateModal';
import { PrescriptionModal } from './PrescriptionModal';
import { MedicationDetailModal } from './MedicationDetailModal';
import { MedicationThumbnail } from '../common/MedicationThumbnail';

export const PatientMedicationsTab: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const allMeds = healthStore.getMedications(patient.id);
  const [tabFilter, setTabFilter] = useState<'active' | 'completed' | 'all'>('active');
  const [search, setSearch] = useState('');

  const [selectedStockMed, setSelectedStockMed] = useState<PrescriptionMedication | null>(null);
  const [selectedRxMed, setSelectedRxMed] = useState<PrescriptionMedication | null>(null);
  const [selectedDetailMed, setSelectedDetailMed] = useState<PrescriptionMedication | null>(null);

  const displayedMeds = allMeds.filter((m) => {
    if (tabFilter !== 'all' && m.status !== tabFilter) return false;
    if (
      search &&
      !m.name.toLowerCase().includes(search.toLowerCase()) &&
      !m.genericName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <span>Comprehensive Pharmaceutical Record</span>
          <span>·</span>
          <span className="font-medium text-teal-700">Digital Formulary</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Prescriptions & Medications
        </h1>
        <p className="text-xs text-slate-600">
          Manage active schedules, review physical stock counts, and inspect historical completed antimicrobial regimens
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search all medications..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 outline-none w-56 sm:w-64"
          />
        </div>

        <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs">
          <button
            onClick={() => setTabFilter('active')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              tabFilter === 'active' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
            }`}
          >
            Active ({allMeds.filter((m) => m.status === 'active').length})
          </button>
          <button
            onClick={() => setTabFilter('completed')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              tabFilter === 'completed' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
            }`}
          >
            Completed ({allMeds.filter((m) => m.status === 'completed').length})
          </button>
          <button
            onClick={() => setTabFilter('all')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              tabFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'text-slate-600'
            }`}
          >
            All Prescriptions ({allMeds.length})
          </button>
        </div>
      </div>

      {/* Medications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedMeds.map((med) => {
          const stockCalc = calculateMedicationStock(med);
          const isActive = med.status === 'active';

          return (
            <div
              key={med.id}
              className={`bg-white rounded-2xl border p-5 space-y-4 shadow-xs transition-shadow ${
                isActive ? 'border-slate-200 hover:shadow-md' : 'border-slate-200 opacity-80 bg-slate-50/50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3.5 min-w-0">
                  <MedicationThumbnail medication={med} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm text-slate-900 truncate">{med.name}</h3>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                        {med.dosage}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {med.genericName} · Form: {med.form}
                    </p>
                    <p className="text-[10px] text-slate-400 italic mt-0.5">
                      Generic illustrative rendering
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                    isActive
                      ? stockCalc.statusLabel === 'Refill Soon'
                        ? 'bg-amber-100 text-amber-950 border border-amber-300 font-extrabold'
                        : stockCalc.isLowStock
                        ? 'bg-amber-50 text-amber-900 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isActive ? stockCalc.statusLabel : 'Completed'}
                </span>
              </div>

              {/* Instructions */}
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Sig: </strong> {med.instructions}
              </p>

              {isActive && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Remaining Count:</span>
                    <span className="font-bold text-slate-900">
                      {stockCalc.currentStock} {med.unitLabel} (~{stockCalc.daysRemaining} days)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Prescription Duration:</span>
                    <span className="text-slate-700">{med.startDate} to {med.endDate}</span>
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                {isActive ? (
                  <>
                    <button
                      onClick={() => setSelectedStockMed(med)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1"
                    >
                      <Package className="w-3.5 h-3.5 text-teal-600" />
                      <span>Update Stock</span>
                    </button>
                    <button
                      onClick={() => setSelectedDetailMed(med)}
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      Details & History →
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-slate-400 italic">
                    Course concluded on {med.endDate}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modals */}
      <StockUpdateModal
        medication={selectedStockMed}
        isOpen={Boolean(selectedStockMed)}
        onClose={() => setSelectedStockMed(null)}
      />

      <PrescriptionModal
        medication={selectedRxMed}
        allMedications={allMeds}
        patient={patient}
        isOpen={Boolean(selectedRxMed)}
        onClose={() => setSelectedRxMed(null)}
      />

      <MedicationDetailModal
        medication={selectedDetailMed}
        isOpen={Boolean(selectedDetailMed)}
        onClose={() => setSelectedDetailMed(null)}
        onOpenStockModal={() => setSelectedStockMed(selectedDetailMed)}
        onOpenPrescriptionModal={() => setSelectedRxMed(selectedDetailMed)}
      />
    </div>
  );
};
