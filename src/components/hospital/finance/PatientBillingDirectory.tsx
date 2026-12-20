import React, { useState } from 'react';
import {
  Search,
  Filter,
  DollarSign,
  Download,
  Users,
  ChevronRight,
  ArrowUpDown,
  Building2,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { Patient, PatientInvoice } from '../../../types';
import { healthStore } from '../../../services/healthStore';

interface PatientBillingDirectoryProps {
  patients: Patient[];
  invoices: PatientInvoice[];
  billingPolicy: 'calendar_day' | 'night' | '24_hour';
  onSelectPatient: (patient: Patient) => void;
}

export const PatientBillingDirectory: React.FC<PatientBillingDirectoryProps> = ({
  patients,
  invoices,
  billingPolicy,
  onSelectPatient
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [admissionFilter, setAdmissionFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const formatCurrency = (val: number) => '₹' + val.toLocaleString('en-IN');

  const invoiceMap = new Map<string, PatientInvoice>();
  invoices.forEach((inv) => invoiceMap.set(inv.patientId, inv));

  const filteredPatients = patients.filter((patient) => {
    const inv = invoiceMap.get(patient.id);
    const matchesSearch =
      patient.name.toLowerCase().includes(search.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(search.toLowerCase()) ||
      patient.currentEncounterId.toLowerCase().includes(search.toLowerCase()) ||
      (inv && inv.invoiceNumber.toLowerCase().includes(search.toLowerCase())) ||
      (inv && inv.receiptIds.some((r) => r.toLowerCase().includes(search.toLowerCase())));

    const matchesStatus =
      statusFilter === 'all' || (inv && inv.status === statusFilter);

    const matchesAdmission =
      admissionFilter === 'all' ||
      (admissionFilter === 'admitted' && patient.admissionStatus === 'admitted') ||
      (admissionFilter === 'discharged' && patient.admissionStatus === 'post_discharge');

    return matchesSearch && matchesStatus && matchesAdmission;
  });

  const totalPages = Math.ceil(filteredPatients.length / pageSize);
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleExportCSV = () => {
    const headers = [
      'Patient ID',
      'Name',
      'MRN',
      'Encounter ID',
      'Status',
      'Admission Date',
      'Discharge Date',
      'Length of Stay (Days)',
      'Room Rate',
      'Net Bill',
      'Insurance Resp',
      'Paid by Patient',
      'Paid by Insurance',
      'Outstanding Balance',
      'Settlement Status'
    ];

    const rows = filteredPatients.map((p) => {
      const inv = invoiceMap.get(p.id);
      const admDate = new Date(p.admissionDate);
      const disDate = p.dischargeDate ? new Date(p.dischargeDate) : healthStore.getSimulatedNow();
      const stayDays = Math.max(1, Math.ceil((disDate.getTime() - admDate.getTime()) / (1000 * 60 * 60 * 24)));
      return [
        p.id,
        `"${p.name}"`,
        p.mrn,
        p.currentEncounterId,
        p.admissionStatus,
        p.admissionDate.split('T')[0],
        p.dischargeDate ? p.dischargeDate.split('T')[0] : 'Inpatient',
        stayDays,
        p.roomNumber.includes('ICU') ? 12000 : 4500,
        inv ? inv.netAmount : 0,
        inv ? inv.insuranceResponsibility : 0,
        inv ? inv.amountPaidByPatient : 0,
        inv ? inv.amountPaidByInsurance : 0,
        inv ? inv.outstandingBalance : 0,
        inv ? inv.status : 'Provisional'
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AegisHealth_Patient_Billing_Directory_${healthStore.getSimulatedDate()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-indigo-600" />
            Patient Billing Directory & Stay Accrual Register
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified dataset across {patients.length} admitted, observation, and discharged encounters with linked invoices
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-colors self-start md:self-auto shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          Export Billing CSV ({filteredPatients.length})
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name, MRN, encounter ID, invoice, or receipt reference..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={admissionFilter}
            onChange={(e) => {
              setAdmissionFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-700 font-medium"
          >
            <option value="all">All Stay Types</option>
            <option value="admitted">Currently Admitted</option>
            <option value="discharged">Discharged</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-slate-700 font-medium"
          >
            <option value="all">All Payment States</option>
            <option value="Paid">Paid in Full</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
            <option value="Insurance Pending">Insurance Pending</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-3">Patient / MRN</th>
                <th className="py-3 px-3">Encounter</th>
                <th className="py-3 px-3">Stay Days</th>
                <th className="py-3 px-3">Room Category</th>
                <th className="py-3 px-3 text-right">Net Bill</th>
                <th className="py-3 px-3 text-right">Patient Paid</th>
                <th className="py-3 px-3 text-right">Insurance Paid</th>
                <th className="py-3 px-3 text-right">Outstanding</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPatients.map((patient) => {
                const inv = invoiceMap.get(patient.id);
                const admDate = new Date(patient.admissionDate);
                const disDate = patient.dischargeDate ? new Date(patient.dischargeDate) : healthStore.getSimulatedNow();
                const diffDays = Math.max(1, Math.ceil((disDate.getTime() - admDate.getTime()) / (1000 * 60 * 60 * 24)));
                const billableDays = billingPolicy === 'night' ? Math.max(1, diffDays - 1) : diffDays;

                return (
                  <tr
                    key={patient.id}
                    onClick={() => onSelectPatient(patient)}
                    className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{patient.name}</div>
                      <div className="font-mono text-[11px] text-slate-400">{patient.mrn}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-mono text-slate-700">{patient.currentEncounterId}</div>
                      <div className="text-[10px] text-slate-400">{patient.roomNumber}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-800">{billableDays} days</span>
                      <span className="block text-[10px] text-slate-400">
                        {patient.admissionStatus === 'admitted' ? 'Active' : 'Discharged'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="text-slate-700">{patient.roomNumber.split('-')[0].trim()}</span>
                      <span className="block text-[10px] text-slate-400">
                        {patient.roomNumber.includes('ICU') ? '₹12,000/d' : '₹4,500/d'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-slate-900">
                      {inv ? formatCurrency(inv.netAmount) : '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-emerald-700 font-bold">
                      {inv ? formatCurrency(inv.amountPaidByPatient) : '—'}
                    </td>
                    <td className="py-3 px-3 text-right text-blue-700 font-bold">
                      {inv ? formatCurrency(inv.amountPaidByInsurance) : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-black text-amber-900">
                      {inv ? formatCurrency(inv.outstandingBalance) : '—'}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv?.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : inv?.status === 'Partially Paid'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : inv?.status === 'Overdue'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {inv?.status || 'Provisional'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="text-indigo-600 hover:text-indigo-800 font-bold inline-flex items-center gap-1">
                        Profile <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                );
              })}

              {paginatedPatients.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    No billing records found matching your query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <strong>{(currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong>{Math.min(currentPage * pageSize, filteredPatients.length)}</strong> of{' '}
            <strong>{filteredPatients.length}</strong> patient records
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="px-3 py-1 font-bold">
              {currentPage} / {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 bg-white border border-slate-200 rounded-lg font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
