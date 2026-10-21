import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  Users,
  Stethoscope,
  HeartPulse,
  Bed,
  FileText,
  CreditCard,
  ShieldCheck,
  TrendingDown,
  ChevronRight,
  ArrowRight,
  Building2,
  Calendar
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { Patient, DoctorProfile, NurseProfile, PatientInvoice, FinancialTransaction, InsuranceClaim, HospitalExpense } from '../../types';

interface SearchResultItem {
  id: string;
  category: 'patient' | 'doctor' | 'nurse' | 'admission' | 'invoice' | 'transaction' | 'insurance' | 'expense';
  categoryLabel: string;
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  actionPayload: {
    tabId: string;
    subId?: string;
    patientId?: string;
    doctorId?: string;
    nurseId?: string;
  };
}

interface AdminGlobalSearchProps {
  onSelectResult: (payload: SearchResultItem['actionPayload']) => void;
}

export const AdminGlobalSearch: React.FC<AdminGlobalSearchProps> = ({ onSelectResult }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const patients = healthStore.getPatients();
  const doctors = healthStore.getDoctors();
  const nurses = healthStore.getNurses();
  const invoices = healthStore.getInvoices();
  const transactions = healthStore.getTransactions();
  const claims = healthStore.getInsuranceClaims();
  const expenses = healthStore.getExpenses();

  const results: SearchResultItem[] = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q || q.length < 2) return [];

    const items: SearchResultItem[] = [];

    // 1. Patients
    patients.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.roomNumber.toLowerCase().includes(q)
      ) {
        items.push({
          id: `pat_${p.id}`,
          category: 'patient',
          categoryLabel: 'Patient',
          title: p.name,
          subtitle: `${p.mrn} · ${p.roomNumber} · ${p.admissionStatus === 'admitted' ? 'Admitted' : 'Discharged'}`,
          badge: p.admissionStatus === 'admitted' ? 'Inpatient' : 'Discharged',
          badgeColor: p.admissionStatus === 'admitted' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700',
          actionPayload: { tabId: 'patients', patientId: p.id }
        });
      }
    });

    // 2. Admissions / Encounters
    patients.forEach((p) => {
      if (p.currentEncounterId.toLowerCase().includes(q)) {
        items.push({
          id: `enc_${p.currentEncounterId}`,
          category: 'admission',
          categoryLabel: 'Encounter / Admission',
          title: `Encounter ${p.currentEncounterId}`,
          subtitle: `Patient: ${p.name} · Ward: ${p.roomNumber} · Attending: ${p.primaryDoctorName}`,
          badge: p.admissionStatus,
          badgeColor: 'bg-indigo-50 text-indigo-700',
          actionPayload: { tabId: 'admissions_current', patientId: p.id }
        });
      }
    });

    // 3. Doctors
    doctors.forEach((d) => {
      if (
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q)
      ) {
        items.push({
          id: `doc_${d.id}`,
          category: 'doctor',
          categoryLabel: 'Doctor / Medical Staff',
          title: d.name,
          subtitle: `${d.specialty} · ${d.department} · ${d.licenseNumber}`,
          badge: d.verificationStatus,
          badgeColor: d.verificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
          actionPayload: { tabId: 'doctors', doctorId: d.id }
        });
      }
    });

    // 4. Nurses
    nurses.forEach((n) => {
      if (
        n.name.toLowerCase().includes(q) ||
        n.qualification.toLowerCase().includes(q) ||
        n.department.toLowerCase().includes(q) ||
        n.id.toLowerCase().includes(q)
      ) {
        items.push({
          id: `nur_${n.id}`,
          category: 'nurse',
          categoryLabel: 'Nurse / Care Staff',
          title: n.name,
          subtitle: `${n.designation} · ${n.department} · ${n.licenseNumber}`,
          badge: n.verificationStatus,
          badgeColor: n.verificationStatus === 'verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
          actionPayload: { tabId: 'nurses', nurseId: n.id }
        });
      }
    });

    // 5. Invoices
    invoices.forEach((inv) => {
      if (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q)
      ) {
        items.push({
          id: `inv_${inv.id}`,
          category: 'invoice',
          categoryLabel: 'Billing Invoice',
          title: inv.invoiceNumber,
          subtitle: `Patient: ${inv.patientName} · Net: ₹${inv.netAmount.toLocaleString()} · Due: ₹${inv.outstandingBalance.toLocaleString()}`,
          badge: inv.status,
          badgeColor: inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700',
          actionPayload: { tabId: 'finance_invoices', subId: inv.id }
        });
      }
    });

    // 6. Transactions & Receipts
    transactions.forEach((t) => {
      if (
        t.id.toLowerCase().includes(q) ||
        (t.receiptNumber && t.receiptNumber.toLowerCase().includes(q)) ||
        (t.paymentReference && t.paymentReference.toLowerCase().includes(q)) ||
        (t.patientName && t.patientName.toLowerCase().includes(q))
      ) {
        items.push({
          id: `txn_${t.id}`,
          category: 'transaction',
          categoryLabel: 'Transaction / Receipt',
          title: `${t.receiptNumber || t.id} (₹${t.amount.toLocaleString()})`,
          subtitle: `${t.transactionType} · ${t.paymentMethod} · Payer: ${t.payerOrPayee}`,
          badge: t.status,
          badgeColor: t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700',
          actionPayload: { tabId: 'finance_transactions', subId: t.id }
        });
      }
    });

    // 7. Insurance Claims
    claims.forEach((c) => {
      if (
        c.claimNumber.toLowerCase().includes(q) ||
        c.patientName.toLowerCase().includes(q) ||
        c.insurerName.toLowerCase().includes(q) ||
        c.policyNumberMasked.toLowerCase().includes(q)
      ) {
        items.push({
          id: `clm_${c.id}`,
          category: 'insurance',
          categoryLabel: 'Insurance Claim',
          title: `${c.claimNumber} · ${c.insurerName}`,
          subtitle: `Patient: ${c.patientName} · Claimed: ₹${c.claimAmount.toLocaleString()}`,
          badge: c.status,
          badgeColor: c.status === 'Settled' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700',
          actionPayload: { tabId: 'finance_insurance', subId: c.id }
        });
      }
    });

    // 8. Hospital Expenses
    expenses.forEach((e) => {
      if (
        e.id.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.supplierOrPayee.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      ) {
        items.push({
          id: `exp_${e.id}`,
          category: 'expense',
          categoryLabel: 'Hospital Expense',
          title: `${e.category}: ${e.supplierOrPayee} (₹${e.amount.toLocaleString()})`,
          subtitle: `${e.description} · Paid: ${e.expenseDate}`,
          badge: e.status,
          badgeColor: 'bg-rose-50 text-rose-700',
          actionPayload: { tabId: 'finance_expenses', subId: e.id }
        });
      }
    });

    return items.slice(0, 15);
  }, [query, patients, doctors, nurses, invoices, transactions, claims, expenses]);

  const handleSelect = (item: SearchResultItem) => {
    onSelectResult(item.actionPayload);
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const getCategoryIcon = (category: SearchResultItem['category']) => {
    switch (category) {
      case 'patient':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'admission':
        return <Bed className="w-4 h-4 text-teal-600" />;
      case 'doctor':
        return <Stethoscope className="w-4 h-4 text-purple-600" />;
      case 'nurse':
        return <HeartPulse className="w-4 h-4 text-rose-600" />;
      case 'invoice':
        return <FileText className="w-4 h-4 text-indigo-600" />;
      case 'transaction':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'insurance':
        return <ShieldCheck className="w-4 h-4 text-blue-600" />;
      case 'expense':
        return <TrendingDown className="w-4 h-4 text-amber-600" />;
      default:
        return <Search className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(0);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Global Search (Patients, Staff, Encounters, Invoices, Txns)..."
          className="w-full pl-9 pr-8 py-2 bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 transition-all focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-2xs"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Results */}
      {isOpen && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 max-h-[460px] overflow-y-auto">
          <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
            <span>Search Results for "{query}"</span>
            <span>{results.length} matched records</span>
          </div>

          {results.length > 0 ? (
            <div className="p-1.5 divide-y divide-slate-100">
              {results.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between transition-colors ${
                    selectedIndex === idx ? 'bg-indigo-50/70 text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">{item.title}</span>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    {item.badge && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-400">
              <p className="font-semibold text-slate-600">No matching hospital records found</p>
              <p className="text-[11px] mt-1">Try searching by Patient Name, MRN, Doctor Name, Invoice #, or Claim ID.</p>
            </div>
          )}

          <div className="p-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
            <span>Use ↑ ↓ to navigate, Enter to open</span>
            <span>Esc to close</span>
          </div>
        </div>
      )}
    </div>
  );
};
