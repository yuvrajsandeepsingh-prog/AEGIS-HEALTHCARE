import React, { useState, useMemo } from 'react';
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
  CheckCircle2,
  ChevronLeft,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Patient, PatientInvoice, FinancialTransaction, PatientRefundRecord } from '../../../types';
import { healthStore } from '../../../services/healthStore';

interface AllPatientPaymentsTabProps {
  patients: Patient[];
  invoices: PatientInvoice[];
  transactions: FinancialTransaction[];
  refundRecords: PatientRefundRecord[];
  billingPolicy: 'calendar_day' | 'night' | '24_hour';
  onSelectPatient: (patient: Patient) => void;
  defaultFilter?: string;
}

type SortField =
  | 'patientName'
  | 'admissionDate'
  | 'dischargeDate'
  | 'totalBill'
  | 'amountPaid'
  | 'outstandingBalance';

export const AllPatientPaymentsTab: React.FC<AllPatientPaymentsTabProps> = ({
  patients,
  invoices,
  transactions,
  refundRecords,
  billingPolicy,
  onSelectPatient,
  defaultFilter = 'all'
}) => {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>(defaultFilter);
  const [pageSize, setPageSize] = useState<number>(15);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortField, setSortField] = useState<SortField>('admissionDate');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const formatCurrency = (val: number) => '₹' + Math.round(val).toLocaleString('en-IN');

  const invoiceMap = useMemo(() => {
    const map = new Map<string, PatientInvoice>();
    invoices.forEach((inv) => map.set(inv.patientId, inv));
    return map;
  }, [invoices]);

  const patientTxnsMap = useMemo(() => {
    const map = new Map<string, FinancialTransaction[]>();
    transactions.forEach((txn) => {
      if (txn.patientId) {
        const arr = map.get(txn.patientId) || [];
        arr.push(txn);
        map.set(txn.patientId, arr);
      }
    });
    return map;
  }, [transactions]);

  const patientRefundsMap = useMemo(() => {
    const map = new Map<string, PatientRefundRecord[]>();
    refundRecords.forEach((ref) => {
      if (ref.patientId) {
        const arr = map.get(ref.patientId) || [];
        arr.push(ref);
        map.set(ref.patientId, arr);
      }
    });
    return map;
  }, [refundRecords]);

  // Build unified patient financial view model for all 80+ patients
  const computedRecords = useMemo(() => {
    return patients.map((patient) => {
      const inv = invoiceMap.get(patient.id);
      const patTxns = patientTxnsMap.get(patient.id) || [];
      const patRefunds = patientRefundsMap.get(patient.id) || [];

      // Calculate stay days
      const admDate = new Date(patient.admissionDate);
      const disDate = patient.dischargeDate ? new Date(patient.dischargeDate) : healthStore.getSimulatedNow();
      const diffHours = Math.max(1, (disDate.getTime() - admDate.getTime()) / (1000 * 60 * 60));
      const rawDays = Math.max(1, Math.ceil(diffHours / 24));
      const lengthOfStay = billingPolicy === 'night' ? Math.max(1, rawDays - 1) : rawDays;

      // Room rate and charges
      const roomItem = inv?.items.find((item) => item.category === 'Room / Bed');
      const roomRatePerDay = roomItem
        ? roomItem.unitPrice
        : patient.roomNumber.includes('ICU')
        ? 12000
        : patient.roomNumber.includes('Ward 4B')
        ? 4500
        : patient.roomNumber.includes('Suite')
        ? 6000
        : 3500;
      const totalRoomCharges = roomItem ? roomItem.totalAmount : roomRatePerDay * lengthOfStay;

      // Bill amounts
      const grossBillAmount = inv ? inv.grossAmount : totalRoomCharges + 7500;
      const discountsOrAdjustments = inv ? inv.discountAmount : 0;
      const netBillAmount = inv ? inv.netAmount : grossBillAmount - discountsOrAdjustments;
      const additionalHospitalCharges = Math.max(0, grossBillAmount - totalRoomCharges);

      // Responsibilities and Payments
      const insuranceResponsibility = inv ? inv.insuranceResponsibility : 0;
      const patientPaymentsReceived = inv ? inv.amountPaidByPatient : 0;
      const insurancePaymentsReceived = inv ? inv.amountPaidByInsurance : 0;
      const refunds = inv ? inv.refundedAmount : 0;
      const totalPaid = patientPaymentsReceived + insurancePaymentsReceived;
      const outstandingBalance = inv ? inv.outstandingBalance : Math.max(0, netBillAmount - totalPaid);

      // Statuses
      const paymentStatus = inv?.status || (outstandingBalance === 0 ? 'Paid' : 'Pending');

      let financialSettlementStatus = 'Active Accrual';
      if (outstandingBalance === 0 && totalPaid > 0) {
        financialSettlementStatus = 'Fully Settled';
      } else if (refunds > 0) {
        financialSettlementStatus = 'Refund Processed';
      } else if (patient.admissionStatus === 'post_discharge' && outstandingBalance > 0) {
        financialSettlementStatus = 'Unsettled Post-Discharge';
      } else if (insuranceResponsibility > 0 && insurancePaymentsReceived === 0) {
        financialSettlementStatus = 'Insurance Pending';
      } else if (totalPaid > 0 && outstandingBalance > 0) {
        financialSettlementStatus = 'Partially Settled';
      } else if (totalPaid === 0) {
        financialSettlementStatus = 'Pending Settlement';
      }

      return {
        patient,
        patientId: patient.id,
        patientName: patient.name,
        mrn: patient.mrn,
        encounterId: patient.currentEncounterId,
        admissionDate: patient.admissionDate,
        dischargeDate: patient.dischargeDate || null,
        lengthOfStay,
        roomCategory: patient.roomNumber,
        roomRatePerDay,
        totalRoomCharges,
        additionalHospitalCharges,
        grossBillAmount,
        discountsOrAdjustments,
        netBillAmount,
        insuranceResponsibility,
        patientPaymentsReceived,
        insurancePaymentsReceived,
        refunds,
        outstandingBalance,
        paymentStatus,
        financialSettlementStatus,
        invoiceNumber: inv?.invoiceNumber || '',
        transactions: patTxns,
        refundRecords: patRefunds
      };
    });
  }, [patients, invoiceMap, patientTxnsMap, patientRefundsMap, billingPolicy]);

  // Filter logic
  const filteredRecords = useMemo(() => {
    return computedRecords.filter((record) => {
      // Search matching: patient name, patient ID, MRN, encounter ID, invoice number, transaction ID
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        record.patientName.toLowerCase().includes(q) ||
        record.patientId.toLowerCase().includes(q) ||
        record.mrn.toLowerCase().includes(q) ||
        record.encounterId.toLowerCase().includes(q) ||
        record.invoiceNumber.toLowerCase().includes(q) ||
        record.transactions.some(
          (t) =>
            t.id.toLowerCase().includes(q) ||
            t.receiptNumber?.toLowerCase().includes(q) ||
            t.paymentReference?.toLowerCase().includes(q)
        );

      if (!matchesSearch) return false;

      // Filter matching
      if (filterType === 'all') return true;
      if (filterType === 'admitted') return record.patient.admissionStatus === 'admitted';
      if (filterType === 'discharged') return record.patient.admissionStatus === 'post_discharge';
      if (filterType === 'fully_paid') return record.paymentStatus === 'Paid' || record.outstandingBalance === 0;
      if (filterType === 'partially_paid') return record.paymentStatus === 'Partially Paid';
      if (filterType === 'unpaid') return record.paymentStatus === 'Pending' || (record.patientPaymentsReceived === 0 && record.outstandingBalance > 0);
      if (filterType === 'overdue') return record.paymentStatus === 'Overdue';
      if (filterType === 'insurance_pending') {
        return (
          record.paymentStatus === 'Insurance Pending' ||
          (record.insuranceResponsibility > 0 && record.insurancePaymentsReceived === 0)
        );
      }
      if (filterType === 'refund_pending') {
        return record.refunds > 0 || record.refundRecords.length > 0;
      }

      return true;
    });
  }, [computedRecords, search, filterType]);

  // Sort logic
  const sortedRecords = useMemo(() => {
    const sorted = [...filteredRecords];
    sorted.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'patientName') {
        comparison = a.patientName.localeCompare(b.patientName);
      } else if (sortField === 'admissionDate') {
        comparison = new Date(a.admissionDate).getTime() - new Date(b.admissionDate).getTime();
      } else if (sortField === 'dischargeDate') {
        const timeA = a.dischargeDate ? new Date(a.dischargeDate).getTime() : 0;
        const timeB = b.dischargeDate ? new Date(b.dischargeDate).getTime() : 0;
        comparison = timeA - timeB;
      } else if (sortField === 'totalBill') {
        comparison = a.netBillAmount - b.netBillAmount;
      } else if (sortField === 'amountPaid') {
        const paidA = a.patientPaymentsReceived + a.insurancePaymentsReceived;
        const paidB = b.patientPaymentsReceived + b.insurancePaymentsReceived;
        comparison = paidA - paidB;
      } else if (sortField === 'outstandingBalance') {
        comparison = a.outstandingBalance - b.outstandingBalance;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return sorted;
  }, [filteredRecords, sortField, sortDirection]);

  // Pagination
  const effectivePageSize = pageSize === 0 ? sortedRecords.length : pageSize;
  const totalPages = Math.ceil(sortedRecords.length / effectivePageSize) || 1;
  const paginatedRecords = useMemo(() => {
    if (pageSize === 0) return sortedRecords;
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    const headers = [
      'Patient ID',
      'Patient Name',
      'MRN',
      'Encounter ID',
      'Admission Date',
      'Discharge Date',
      'Length of Stay (Days)',
      'Room or Ward Category',
      'Room Rate Per Day (INR)',
      'Total Room Charges (INR)',
      'Additional Hospital Charges (INR)',
      'Gross Bill Amount (INR)',
      'Discounts or Adjustments (INR)',
      'Net Bill Amount (INR)',
      'Insurance Responsibility (INR)',
      'Patient Payments Received (INR)',
      'Insurance Payments Received (INR)',
      'Refunds (INR)',
      'Outstanding Balance (INR)',
      'Payment Status',
      'Financial Settlement Status'
    ];

    const rows = sortedRecords.map((r) => [
      r.patientId,
      `"${r.patientName.replace(/"/g, '""')}"`,
      r.mrn,
      r.encounterId,
      r.admissionDate.split('T')[0],
      r.dischargeDate ? r.dischargeDate.split('T')[0] : 'Inpatient',
      r.lengthOfStay,
      `"${r.roomCategory}"`,
      r.roomRatePerDay,
      r.totalRoomCharges,
      r.additionalHospitalCharges,
      r.grossBillAmount,
      r.discountsOrAdjustments,
      r.netBillAmount,
      r.insuranceResponsibility,
      r.patientPaymentsReceived,
      r.insurancePaymentsReceived,
      r.refunds,
      r.outstandingBalance,
      `"${r.paymentStatus}"`,
      `"${r.financialSettlementStatus}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `AegisHealth_All_Patient_Payments_${healthStore.getSimulatedDate()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-indigo-600" />
              All Patient Payment Records
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {patients.length} Institutional Patient Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Reconciled patient ledger: Complete stay charges, itemized room accruals, discounts, insurance, received payments & outstanding balances
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" />
            Export Full Ledger CSV ({sortedRecords.length})
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Patient Name, Patient ID, MRN, Encounter ID, Invoice #, or Transaction UTR..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 font-semibold shrink-0">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 font-bold text-slate-700"
            >
              <option value={10}>10 per page</option>
              <option value={15}>15 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
              <option value={0}>All ({sortedRecords.length})</option>
            </select>
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 text-xs">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </span>
          {[
            { id: 'all', label: 'All Patients' },
            { id: 'admitted', label: 'Currently Admitted' },
            { id: 'discharged', label: 'Discharged' },
            { id: 'fully_paid', label: 'Fully Paid' },
            { id: 'partially_paid', label: 'Partially Paid' },
            { id: 'unpaid', label: 'Unpaid' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'insurance_pending', label: 'Insurance Pending' },
            { id: 'refund_pending', label: 'Refund Pending' }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setFilterType(item.id);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl font-medium transition-colors ${
                filterType === item.id
                  ? 'bg-indigo-600 text-white shadow-xs font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 20-Column Reconciled Patient Payments Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left min-w-[1700px]">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200 select-none">
              <tr>
                <th className="py-3 px-3">Patient ID</th>
                <th
                  onClick={() => handleSort('patientName')}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Patient Name</span>
                    {sortField === 'patientName' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3">Encounter ID</th>
                <th
                  onClick={() => handleSort('admissionDate')}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Admission Date</span>
                    {sortField === 'admissionDate' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('dischargeDate')}
                  className="py-3 px-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Discharge Date</span>
                    {sortField === 'dischargeDate' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Length of Stay</th>
                <th className="py-3 px-3">Room / Ward Category</th>
                <th className="py-3 px-3 text-right">Room Rate / Day</th>
                <th className="py-3 px-3 text-right">Total Room Charges</th>
                <th className="py-3 px-3 text-right">Additional Charges</th>
                <th className="py-3 px-3 text-right">Gross Bill</th>
                <th className="py-3 px-3 text-right">Discounts / Adj</th>
                <th
                  onClick={() => handleSort('totalBill')}
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Net Bill</span>
                    {sortField === 'totalBill' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3 text-right">Insurance Resp</th>
                <th
                  onClick={() => handleSort('amountPaid')}
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100 transition-colors text-emerald-800"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Patient Paid</span>
                    {sortField === 'amountPaid' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3 text-right text-blue-800">Insurance Paid</th>
                <th className="py-3 px-3 text-right text-rose-800">Refunds</th>
                <th
                  onClick={() => handleSort('outstandingBalance')}
                  className="py-3 px-3 text-right cursor-pointer hover:bg-slate-100 transition-colors text-amber-900"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Outstanding Balance</span>
                    {sortField === 'outstandingBalance' ? (
                      sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-indigo-600" /> : <ArrowDown className="w-3 h-3 text-indigo-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    )}
                  </div>
                </th>
                <th className="py-3 px-3 text-center">Payment Status</th>
                <th className="py-3 px-3 text-center">Settlement Status</th>
                <th className="py-3 px-3 text-right sticky right-0 bg-slate-50 shadow-xs">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedRecords.map((r) => {
                return (
                  <tr
                    key={r.patientId}
                    onClick={() => onSelectPatient(r.patient)}
                    className="hover:bg-indigo-50/50 cursor-pointer transition-colors group"
                  >
                    {/* 1. Patient ID */}
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      <span className="font-semibold text-slate-900">{r.mrn}</span>
                      <span className="block text-[10px] text-slate-400">{r.patientId}</span>
                    </td>

                    {/* 2. Patient Name */}
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {r.patientName}
                      </div>
                      <span className="text-[10px] text-slate-400">{r.patient.gender}, {r.patient.age}y</span>
                    </td>

                    {/* 3. Encounter ID */}
                    <td className="py-3 px-3 font-mono text-slate-700">
                      {r.encounterId}
                    </td>

                    {/* 4. Admission Date */}
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {r.admissionDate.split('T')[0]}
                    </td>

                    {/* 5. Discharge Date */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      {r.dischargeDate ? (
                        <span className="text-slate-600">{r.dischargeDate.split('T')[0]}</span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Inpatient
                        </span>
                      )}
                    </td>

                    {/* 6. Length of Stay */}
                    <td className="py-3 px-3 text-center font-bold text-slate-800">
                      {r.lengthOfStay}d
                    </td>

                    {/* 7. Room or Ward Category */}
                    <td className="py-3 px-3">
                      <span className="text-slate-900 font-semibold">{r.roomCategory}</span>
                    </td>

                    {/* 8. Room Rate Per Day */}
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {formatCurrency(r.roomRatePerDay)}
                    </td>

                    {/* 9. Total Room Charges */}
                    <td className="py-3 px-3 text-right font-mono text-slate-800 font-semibold">
                      {formatCurrency(r.totalRoomCharges)}
                    </td>

                    {/* 10. Additional Hospital Charges */}
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {formatCurrency(r.additionalHospitalCharges)}
                    </td>

                    {/* 11. Gross Bill Amount */}
                    <td className="py-3 px-3 text-right font-mono text-slate-600">
                      {formatCurrency(r.grossBillAmount)}
                    </td>

                    {/* 12. Discounts or Adjustments */}
                    <td className="py-3 px-3 text-right font-mono text-slate-500">
                      {r.discountsOrAdjustments > 0 ? (
                        <span className="text-rose-600">-{formatCurrency(r.discountsOrAdjustments)}</span>
                      ) : (
                        '—'
                      )}
                    </td>

                    {/* 13. Net Bill Amount */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(r.netBillAmount)}
                    </td>

                    {/* 14. Insurance Responsibility */}
                    <td className="py-3 px-3 text-right font-mono text-indigo-700 font-semibold">
                      {r.insuranceResponsibility > 0 ? formatCurrency(r.insuranceResponsibility) : '—'}
                    </td>

                    {/* 15. Patient Payments Received */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-700">
                      {r.patientPaymentsReceived > 0 ? formatCurrency(r.patientPaymentsReceived) : '—'}
                    </td>

                    {/* 16. Insurance Payments Received */}
                    <td className="py-3 px-3 text-right font-mono font-bold text-blue-700">
                      {r.insurancePaymentsReceived > 0 ? formatCurrency(r.insurancePaymentsReceived) : '—'}
                    </td>

                    {/* 17. Refunds */}
                    <td className="py-3 px-3 text-right font-mono text-rose-700 font-semibold">
                      {r.refunds > 0 ? `-${formatCurrency(r.refunds)}` : '—'}
                    </td>

                    {/* 18. Outstanding Balance */}
                    <td className="py-3 px-3 text-right font-mono font-black text-amber-900">
                      {formatCurrency(r.outstandingBalance)}
                    </td>

                    {/* 19. Payment Status */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : r.paymentStatus === 'Partially Paid'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : r.paymentStatus === 'Overdue'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : r.paymentStatus === 'Insurance Pending'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {r.paymentStatus}
                      </span>
                    </td>

                    {/* 20. Financial Settlement Status */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                          r.financialSettlementStatus === 'Fully Settled'
                            ? 'bg-slate-100 text-emerald-800'
                            : r.financialSettlementStatus === 'Unsettled Post-Discharge'
                            ? 'bg-rose-100 text-rose-900 font-bold'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {r.financialSettlementStatus}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-right sticky right-0 bg-white group-hover:bg-indigo-50/50 shadow-xs whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPatient(r.patient);
                        }}
                        className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-900 font-bold"
                      >
                        <span>Profile</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {paginatedRecords.length === 0 && (
                <tr>
                  <td colSpan={21} className="py-16 text-center text-slate-400">
                    <p className="text-sm font-semibold">No patient billing records found matching your filters.</p>
                    <p className="text-xs text-slate-400 mt-1">Try resetting the search terms or selecting a different status filter.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div>
            Showing <strong>{sortedRecords.length === 0 ? 0 : (currentPage - 1) * effectivePageSize + 1}</strong> to{' '}
            <strong>{Math.min(currentPage * effectivePageSize, sortedRecords.length)}</strong> of{' '}
            <strong>{sortedRecords.length}</strong> patient payment records
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-semibold disabled:opacity-40 hover:bg-slate-100"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <span className="px-3 py-1 font-bold text-slate-900">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-semibold disabled:opacity-40 hover:bg-slate-100"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
