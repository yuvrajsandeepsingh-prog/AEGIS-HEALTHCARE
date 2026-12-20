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
  Layers
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';

export interface AdminSearchActionPayload {
  tabId: string;
  subId?: string;
  patientId?: string;
  doctorId?: string;
  nurseId?: string;
}

interface SearchResultItem {
  id: string;
  category:
    | 'patient'
    | 'doctor'
    | 'nurse'
    | 'department'
    | 'bed'
    | 'invoice'
    | 'transaction'
    | 'insurance'
    | 'expense';
  categoryLabel: string;
  title: string;
  subtitle: string;
  badge?: string;
  actionPayload: AdminSearchActionPayload;
}

interface AdminGlobalSearchProps {
  onSelectResult: (payload: AdminSearchActionPayload) => void;
}

const CATEGORY_ORDER: SearchResultItem['category'][] = [
  'patient',
  'doctor',
  'nurse',
  'department',
  'bed',
  'invoice',
  'insurance',
  'transaction',
  'expense'
];

const CATEGORY_TITLES: Record<SearchResultItem['category'], string> = {
  patient: 'Patients',
  doctor: 'Doctors',
  nurse: 'Nursing Staff',
  department: 'Departments',
  bed: 'Rooms & Beds',
  invoice: 'Invoices',
  insurance: 'Insurance Claims',
  transaction: 'Transactions & Receipts',
  expense: 'Expenses'
};

export const AdminGlobalSearch: React.FC<AdminGlobalSearchProps> = ({ onSelectResult }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results: SearchResultItem[] = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q || q.length < 2) return [];

    const items: SearchResultItem[] = [];
    const patients = healthStore.getPatients();
    const doctors = healthStore.getDoctors();
    const nurses = healthStore.getNurses();
    const departments = healthStore.getDepartments();
    const beds = healthStore.getBeds();
    const invoices = healthStore.getInvoices();
    const transactions = healthStore.getTransactions();
    const claims = healthStore.getInsuranceClaims();
    const expenses = healthStore.getExpenses();

    // Patients (administrative fields only — no unnecessary clinical narrative)
    patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.mrn.toLowerCase().includes(q) ||
          p.roomNumber.toLowerCase().includes(q) ||
          p.currentEncounterId.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .forEach((p) => {
        const statusLabel =
          p.admissionStatus === 'admitted'
            ? 'Inpatient'
            : p.admissionStatus === 'observation'
            ? 'Observation'
            : p.admissionStatus === 'post_discharge'
            ? 'Discharged'
            : 'Outpatient';
        items.push({
          id: `pat_${p.id}`,
          category: 'patient',
          categoryLabel: 'Patient',
          title: p.name,
          subtitle: `MRN #${p.mrn.replace(/^#+/, '')} · ${p.roomNumber || 'Outpatient'} · ${p.currentEncounterId}`,
          badge: statusLabel,
          actionPayload: { tabId: 'patients', patientId: p.id }
        });
      });

    // Doctors
    doctors
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.department.toLowerCase().includes(q) ||
          d.licenseNumber.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((d) => {
        items.push({
          id: `doc_${d.id}`,
          category: 'doctor',
          categoryLabel: 'Doctor',
          title: d.name,
          subtitle: `${d.specialty} · ${d.department}`,
          badge: d.verificationStatus === 'verified' ? 'Verified' : 'Review',
          actionPayload: { tabId: 'doctors', doctorId: d.id }
        });
      });

    // Nurses
    nurses
      .filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.department.toLowerCase().includes(q) ||
          n.ward.toLowerCase().includes(q) ||
          n.licenseNumber.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((n) => {
        items.push({
          id: `nur_${n.id}`,
          category: 'nurse',
          categoryLabel: 'Nurse',
          title: n.name,
          subtitle: `${n.designation} · ${n.ward}`,
          badge: n.verificationStatus === 'verified' ? 'Verified' : 'Review',
          actionPayload: { tabId: 'nurses', nurseId: n.id }
        });
      });

    // Departments
    departments
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.code.toLowerCase().includes(q) ||
          d.location.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((d) => {
        items.push({
          id: `dept_${d.id}`,
          category: 'department',
          categoryLabel: 'Department',
          title: d.name,
          subtitle: `${d.code} · ${d.location} · ${d.activePatientsCount} active patients`,
          actionPayload: { tabId: 'departments', subId: d.id }
        });
      });

    // Beds
    beds
      .filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.roomNumber.toLowerCase().includes(q) ||
          b.wardName.toLowerCase().includes(q) ||
          (b.patientName && b.patientName.toLowerCase().includes(q))
      )
      .slice(0, 3)
      .forEach((b) => {
        items.push({
          id: `bed_${b.id}`,
          category: 'bed',
          categoryLabel: 'Bed',
          title: `${b.id} · ${b.roomNumber}`,
          subtitle: `${b.wardName}${b.patientName ? ` · Assigned: ${b.patientName}` : ''}`,
          badge: b.status.replace(/_/g, ' '),
          actionPayload: { tabId: 'rooms_beds', subId: b.id }
        });
      });

    // Invoices
    invoices
      .filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.patientName.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((inv) => {
        items.push({
          id: `inv_${inv.id}`,
          category: 'invoice',
          categoryLabel: 'Invoice',
          title: inv.invoiceNumber,
          subtitle: `${inv.patientName} · Net ₹${Math.round(inv.netAmount).toLocaleString('en-IN')} · Due ₹${Math.round(inv.outstandingBalance).toLocaleString('en-IN')}`,
          badge: inv.status,
          actionPayload: { tabId: 'finance_invoices', subId: inv.id }
        });
      });

    // Insurance Claims
    claims
      .filter(
        (c) =>
          c.claimNumber.toLowerCase().includes(q) ||
          c.patientName.toLowerCase().includes(q) ||
          c.insurerName.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((c) => {
        items.push({
          id: `clm_${c.id}`,
          category: 'insurance',
          categoryLabel: 'Claim',
          title: `${c.claimNumber} · ${c.insurerName}`,
          subtitle: `${c.patientName} · Claimed ₹${Math.round(c.claimAmount).toLocaleString('en-IN')}`,
          badge: c.status,
          actionPayload: { tabId: 'finance_insurance', subId: c.id }
        });
      });

    // Transactions
    transactions
      .filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          (t.receiptNumber && t.receiptNumber.toLowerCase().includes(q)) ||
          (t.patientName && t.patientName.toLowerCase().includes(q))
      )
      .slice(0, 2)
      .forEach((t) => {
        items.push({
          id: `txn_${t.id}`,
          category: 'transaction',
          categoryLabel: 'Transaction',
          title: `${t.receiptNumber || t.id} (₹${Math.round(t.amount).toLocaleString('en-IN')})`,
          subtitle: `${t.transactionType} · ${t.paymentMethod}`,
          badge: t.status,
          actionPayload: { tabId: 'finance_transactions', subId: t.id }
        });
      });

    // Expenses
    expenses
      .filter(
        (e) =>
          e.supplierOrPayee.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .forEach((e) => {
        items.push({
          id: `exp_${e.id}`,
          category: 'expense',
          categoryLabel: 'Expense',
          title: `${e.category}: ${e.supplierOrPayee}`,
          subtitle: `₹${Math.round(e.amount).toLocaleString('en-IN')} · ${e.expenseDate}`,
          badge: e.status,
          actionPayload: { tabId: 'finance_expenses', subId: e.id }
        });
      });

    return items;
  }, [query]);

  // Order grouped results consistently for keyboard indexing
  const groupedSections = useMemo(() => {
    const groups: Array<{ category: SearchResultItem['category']; label: string; items: SearchResultItem[] }> = [];
    CATEGORY_ORDER.forEach((cat) => {
      const catItems = results.filter((r) => r.category === cat);
      if (catItems.length > 0) {
        groups.push({ category: cat, label: CATEGORY_TITLES[cat], items: catItems });
      }
    });
    return groups;
  }, [results]);

  const flatOrdered = useMemo(() => groupedSections.flatMap((g) => g.items), [groupedSections]);

  const handleSelect = (item: SearchResultItem) => {
    onSelectResult(item.actionPayload);
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || flatOrdered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % flatOrdered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + flatOrdered.length) % flatOrdered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flatOrdered[selectedIndex]) {
        handleSelect(flatOrdered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const getCategoryIcon = (category: SearchResultItem['category']) => {
    const cls = 'w-4 h-4 text-[#287C73]';
    switch (category) {
      case 'patient':
        return <Users className={cls} />;
      case 'doctor':
        return <Stethoscope className={cls} />;
      case 'nurse':
        return <HeartPulse className={cls} />;
      case 'department':
        return <Layers className={cls} />;
      case 'bed':
        return <Bed className={cls} />;
      case 'invoice':
        return <FileText className={cls} />;
      case 'transaction':
        return <CreditCard className={cls} />;
      case 'insurance':
        return <ShieldCheck className={cls} />;
      case 'expense':
        return <TrendingDown className={cls} />;
      default:
        return <Search className={cls} />;
    }
  };

  let runningIdx = -1;

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#626B73] pointer-events-none" />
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
          placeholder="Search patients, staff, departments, beds, invoices, claims..."
          aria-label="Global administrative search"
          className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#F5F5F7] border border-[#E2E8ED] text-sm text-[#1D1D1F] placeholder:text-[#626B73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#287C73]/25 focus:border-[#287C73] transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#626B73] hover:text-[#1D1D1F] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && query.trim().length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lg border border-[#E2E8ED] overflow-hidden z-50 max-h-[460px] overflow-y-auto">
          <div className="px-3 py-2 bg-[#F5F5F7] border-b border-[#E2E8ED] flex items-center justify-between text-[11px] text-[#626B73] font-medium">
            <span>Results for &ldquo;{query.trim()}&rdquo;</span>
            <span className="tabular-nums">{flatOrdered.length} matches</span>
          </div>

          {groupedSections.length > 0 ? (
            <div className="p-2 space-y-2.5">
              {groupedSections.map((group) => (
                <div key={group.category} className="space-y-1">
                  <div className="px-2 py-0.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-[#626B73]">
                    <span>{group.label}</span>
                    <span className="tabular-nums">{group.items.length}</span>
                  </div>
                  {group.items.map((item) => {
                    runningIdx += 1;
                    const idx = runningIdx;
                    const isActive = selectedIndex === idx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isActive ? 'bg-[#E7F2EE]/80' : 'hover:bg-[#F5F5F7]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-[#F5F5F7] border border-[#E2E8ED] flex items-center justify-center shrink-0">
                            {getCategoryIcon(item.category)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#1D1D1F] truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#626B73] truncate">{item.subtitle}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.badge && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[#F5F5F7] text-[#626B73] border border-[#E2E8ED] capitalize">
                              {item.badge}
                            </span>
                          )}
                          <ChevronRight className="w-3.5 h-3.5 text-[#626B73]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#626B73]">
              <p className="font-semibold text-[#1D1D1F]">No matching authorized records</p>
              <p className="text-[11px] mt-1">
                Try searching by patient name, MRN, staff, department, bed ID, invoice #, or claim #.
              </p>
            </div>
          )}

          <div className="px-3 py-1.5 bg-[#F5F5F7] border-t border-[#E2E8ED] flex items-center justify-between text-[10px] text-[#626B73]">
            <span>↑ ↓ to navigate · Enter to open</span>
            <span>Esc to close</span>
          </div>
        </div>
      )}
    </div>
  );
};
