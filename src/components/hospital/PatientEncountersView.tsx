import React, { useState } from 'react';
import {
  Calendar,
  Search,
  Filter,
  Users,
  Bed,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileText,
  DollarSign
} from 'lucide-react';
import { Patient, PatientInvoice } from '../../types';

interface PatientEncountersViewProps {
  patients: Patient[];
  invoices: PatientInvoice[];
  onSelectPatient: (patient: Patient) => void;
  onOpenDischargeModal: (patient: Patient) => void;
}

export const PatientEncountersView: React.FC<PatientEncountersViewProps> = ({
  patients,
  invoices,
  onSelectPatient,
  onOpenDischargeModal
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'admitted' | 'post_discharge' | 'observation'>('all');

  const invoiceMap = new Map<string, PatientInvoice>();
  invoices.forEach((inv) => invoiceMap.set(inv.patientId, inv));

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase().trim();
    const inv = invoiceMap.get(p.id);
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.currentEncounterId.toLowerCase().includes(q) ||
      p.mrn.toLowerCase().includes(q) ||
      p.primaryDoctorName.toLowerCase().includes(q) ||
      p.roomNumber.toLowerCase().includes(q) ||
      (inv && inv.invoiceNumber.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'all' || p.admissionStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Patient Encounters & Clinical Stay History
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {patients.length} Historical Encounters
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Chronological audit of institutional inpatient stays, emergency admissions, attending clinician pairings & billing linkages
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by encounter ID (e.g. enc_stjude_2026), patient name, doctor, or invoice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
          >
            <option value="all">All Encounter States</option>
            <option value="admitted">Currently Admitted (Active Inpatient)</option>
            <option value="post_discharge">Discharged Encounters</option>
            <option value="observation">Observation & Triage</option>
          </select>
        </div>
      </div>

      {/* Encounters Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Encounter ID</th>
                <th className="py-3 px-4">Patient / MRN</th>
                <th className="py-3 px-4">Admission Date</th>
                <th className="py-3 px-4">Discharge Date</th>
                <th className="py-3 px-4">Ward / Bed</th>
                <th className="py-3 px-4">Attending Doctor</th>
                <th className="py-3 px-4">Assigned Nurse</th>
                <th className="py-3 px-4 text-right">Net Bill</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((p) => {
                const inv = invoiceMap.get(p.id);

                return (
                  <tr
                    key={p.currentEncounterId}
                    onClick={() => onSelectPatient(p)}
                    className="hover:bg-indigo-50/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {p.currentEncounterId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <span className="font-mono text-[10px] text-slate-400">{p.mrn}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {p.admissionDate.split('T')[0]}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {p.dischargeDate ? (
                        <span className="text-slate-600">{p.dischargeDate.split('T')[0]}</span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active Stay
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{p.roomNumber}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-800 font-medium">{p.primaryDoctorName}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-600">{p.assignedNurseName}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      {inv ? formatCurrency(inv.netAmount) : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.admissionStatus === 'admitted'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {p.admissionStatus === 'admitted' ? 'Admitted' : 'Discharged'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        {p.admissionStatus === 'admitted' && (
                          <button
                            onClick={() => onOpenDischargeModal(p)}
                            className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[10px] border border-rose-200"
                          >
                            Discharge
                          </button>
                        )}
                        <button
                          onClick={() => onSelectPatient(p)}
                          className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-bold"
                        >
                          Profile
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
