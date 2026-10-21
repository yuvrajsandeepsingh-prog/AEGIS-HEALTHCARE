import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingDown,
  CreditCard,
  Building2,
  Calendar,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  FileCheck2,
  AlertTriangle,
  Users,
  CheckCircle2,
  PieChart,
  BarChart3,
  Layers,
  Sparkles,
  RefreshCw,
  Plus,
  FileText,
  RotateCcw
} from 'lucide-react';
import { healthStore } from '../../../services/healthStore';
import { PaymentMethod, Patient, HospitalReceipt, PatientInvoice } from '../../../types';
import { FinancialOverviewTab } from './FinancialOverviewTab';
import { AllPatientPaymentsTab } from './AllPatientPaymentsTab';
import { PatientBillingInvoicesTab } from './PatientBillingInvoicesTab';
import { TransactionsTab } from './TransactionsTab';
import { HospitalExpensesTab } from './HospitalExpensesTab';
import { InsuranceClaimsTab } from './InsuranceClaimsTab';
import { ReceiptsRefundsTab } from './ReceiptsRefundsTab';
import { FinancialReportsTab } from './FinancialReportsTab';
import { PatientFinancialProfile } from './PatientFinancialProfile';
import { ReceiptDetailModal } from './ReceiptDetailModal';

export type FinanceSectionId =
  | 'overview'
  | 'all_patient_payments'
  | 'billing_invoices'
  | 'transactions'
  | 'expenses'
  | 'insurance'
  | 'receipts_refunds'
  | 'reports';

export interface HospitalFinanceModuleProps {
  initialSection?: FinanceSectionId;
  initialFilter?: string;
}

export const HospitalFinanceModule: React.FC<HospitalFinanceModuleProps> = ({
  initialSection = 'overview',
  initialFilter = 'all'
}) => {
  // Navigation Section within Finance & Payments
  const [activeSection, setActiveSection] = useState<FinanceSectionId>(initialSection);

  // Selected Patient for Financial Profile Drill-down
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Selected Receipt for verification inspection modal
  const [inspectReceipt, setInspectReceipt] = useState<HospitalReceipt | null>(null);

  // Preset filter when navigating from summary cards
  const [patientFilterPreset, setPatientFilterPreset] = useState<string>(initialFilter);

  useEffect(() => {
    if (initialSection) setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialFilter) setPatientFilterPreset(initialFilter);
  }, [initialFilter]);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // State hook to trigger re-renders on healthStore updates
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = healthStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return () => unsubscribe();
  }, []);

  // Live state from healthStore
  const patients = healthStore.getPatients();
  const invoices = healthStore.getInvoices();
  const receipts = healthStore.getReceipts();
  const transactions = healthStore.getTransactions();
  const expenses = healthStore.getExpenses();
  const claims = healthStore.getInsuranceClaims();
  const advanceDeposits = healthStore.getAdvanceDeposits();
  const refundRecords = healthStore.getRefundRecords();
  const supplierPayables = healthStore.getSupplierPayables();
  const billingPolicy = healthStore.getBillingPolicy();
  const currentUser = healthStore.getCurrentUser();

  // Handlers for receipt verification
  const handleAcceptReceipt = (receiptId: string, reviewerName: string, notes?: string) => {
    const res = healthStore.acceptReceipt(receiptId, reviewerName, notes);
    if (res.success) {
      showToast('Receipt verified and accepted into institutional accounts.');
    } else {
      showToast(res.error || 'Failed to update receipt.');
    }
  };

  const handleRejectReceipt = (receiptId: string, reviewerName: string, reason: string) => {
    const res = healthStore.rejectReceipt(receiptId, reviewerName, reason);
    if (res.success) {
      showToast('Receipt verification rejected and auditable discrepancy logged.');
    } else {
      showToast(res.error || 'Failed to reject receipt.');
    }
  };

  const pendingReceiptsCount = receipts.filter((r) => r.reviewStatus === 'Pending Review').length;

  // 8 Specific Sections requested by user prompt
  const financeNavItems: Array<{ id: FinanceSectionId; label: string; icon: React.FC<any>; badge?: number }> = [
    { id: 'overview', label: 'Financial Overview', icon: DollarSign },
    { id: 'all_patient_payments', label: 'All Patient Payments', icon: Users, badge: patients.length },
    { id: 'billing_invoices', label: 'Patient Billing & Invoices', icon: FileText, badge: invoices.length },
    { id: 'transactions', label: 'Transactions', icon: CreditCard, badge: transactions.length },
    { id: 'expenses', label: 'Hospital Expenses', icon: TrendingDown, badge: expenses.length },
    { id: 'insurance', label: 'Insurance & Claims', icon: ShieldCheck, badge: claims.length },
    {
      id: 'receipts_refunds',
      label: 'Receipts & Refunds',
      icon: FileCheck2,
      badge: pendingReceiptsCount > 0 ? pendingReceiptsCount : undefined
    },
    { id: 'reports', label: 'Financial Reports', icon: BarChart3 }
  ];

  const handleNavigateFromOverview = (section: string, filter?: string) => {
    if (section === 'all_patient_payments' || section === 'patient_payments') {
      setActiveSection('all_patient_payments');
      if (filter) setPatientFilterPreset(filter);
    } else if (section === 'transactions') {
      setActiveSection('transactions');
    } else if (section === 'expenses') {
      setActiveSection('expenses');
    } else if (section === 'insurance') {
      setActiveSection('insurance');
    } else if (section === 'billing_invoices' || section === 'invoices_receipts') {
      setActiveSection('billing_invoices');
    } else if (section === 'receipts_refunds') {
      setActiveSection('receipts_refunds');
    } else if (section === 'reports') {
      setActiveSection('reports');
    }
    setSelectedPatient(null);
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-3">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          {toastMessage}
        </div>
      )}

      {/* Finance Navigation Header */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 leading-tight">
                  Hospital Finance & Payments
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Institutional Treasury Active
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Reconciled cash flow, patient stays, itemized bills, insurance receivables & operating expenses across St. Jude Metropolitan Medical Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Billing Rule:</span>
            <select
              value={billingPolicy}
              onChange={(e) => {
                healthStore.setBillingPolicy(e.target.value as any);
                showToast(`Billing rule updated to ${e.target.value.replace('_', ' ')} billing.`);
              }}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-bold text-indigo-700"
            >
              <option value="calendar_day">Calendar Day Billing (Standard)</option>
              <option value="night">Per Night Stay Billing</option>
              <option value="24_hour">24-Hour Rolling Stay Billing</option>
            </select>
          </div>
        </div>

        {/* 8 Section Navigation Tabs */}
        <div className="flex space-x-1 overflow-x-auto no-scrollbar border-t border-slate-100 pt-3">
          {financeNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id && !selectedPatient;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setSelectedPatient(null);
                  if (item.id === 'all_patient_payments') {
                    setPatientFilterPreset('all');
                  }
                }}
                className={`flex items-center gap-2 py-2.5 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-indigo-700 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Drill-down: Patient Financial Profile */}
      {selectedPatient ? (
        <PatientFinancialProfile
          patient={selectedPatient}
          invoice={invoices.find((inv) => inv.patientId === selectedPatient.id)}
          transactions={transactions.filter((t) => t.patientId === selectedPatient.id)}
          receipts={receipts.filter((r) => r.patientId === selectedPatient.id)}
          insuranceClaim={claims.find((c) => c.patientId === selectedPatient.id)}
          advanceDeposits={advanceDeposits.filter((a) => a.patientId === selectedPatient.id)}
          refundRecords={refundRecords.filter((ref) => ref.patientId === selectedPatient.id)}
          billingPolicy={billingPolicy}
          onBack={() => setSelectedPatient(null)}
          onOpenReceipt={(rcpt) => setInspectReceipt(rcpt)}
        />
      ) : (
        <>
          {/* 1. FINANCIAL OVERVIEW */}
          {activeSection === 'overview' && (
            <FinancialOverviewTab
              onNavigateSubsection={handleNavigateFromOverview}
              onSelectPatientId={(patId) => {
                const pat = patients.find((p) => p.id === patId);
                if (pat) setSelectedPatient(pat);
              }}
            />
          )}

          {/* 2. ALL PATIENT PAYMENTS (80+ Patients, 20 Columns, Search, Filter, Sort, CSV Export) */}
          {activeSection === 'all_patient_payments' && (
            <AllPatientPaymentsTab
              patients={patients}
              invoices={invoices}
              transactions={transactions}
              refundRecords={refundRecords}
              billingPolicy={billingPolicy}
              onSelectPatient={(p) => setSelectedPatient(p)}
              defaultFilter={patientFilterPreset}
            />
          )}

          {/* 3. PATIENT BILLING & INVOICES */}
          {activeSection === 'billing_invoices' && (
            <PatientBillingInvoicesTab
              invoices={invoices}
              patients={patients}
              onSelectPatient={(p) => setSelectedPatient(p)}
            />
          )}

          {/* 4. TRANSACTIONS */}
          {activeSection === 'transactions' && (
            <TransactionsTab transactions={transactions} />
          )}

          {/* 5. HOSPITAL EXPENSES */}
          {activeSection === 'expenses' && (
            <HospitalExpensesTab
              expenses={expenses}
              supplierPayables={supplierPayables}
              onAddExpense={(exp) => {
                healthStore.addHospitalExpense(exp);
                showToast('Operating expense recorded successfully.');
              }}
              onRecordSupplierPayment={(id, amt) => {
                healthStore.recordSupplierPayment(id, amt);
                showToast('Supplier payment recorded and settled.');
              }}
              recordedByName={currentUser.name}
            />
          )}

          {/* 6. INSURANCE & CLAIMS */}
          {activeSection === 'insurance' && (
            <InsuranceClaimsTab
              claims={claims}
              onUpdateClaimStatus={(id, st, reviewer, notes, app, rec) => {
                healthStore.updateInsuranceClaimStatus(id, st, reviewer, notes, app, rec);
                showToast(`Insurance claim status updated to: ${st}`);
              }}
              reviewerName={currentUser.name}
            />
          )}

          {/* 7. RECEIPTS & REFUNDS */}
          {activeSection === 'receipts_refunds' && (
            <ReceiptsRefundsTab
              receipts={receipts}
              advanceDeposits={advanceDeposits}
              refundRecords={refundRecords}
              patients={patients}
              invoices={invoices}
              onOpenReceiptModal={(rcpt) => setInspectReceipt(rcpt)}
              reviewerName={currentUser.name}
              onShowToast={showToast}
            />
          )}

          {/* 8. FINANCIAL REPORTS */}
          {activeSection === 'reports' && (
            <FinancialReportsTab
              invoices={invoices}
              expenses={expenses}
              transactions={transactions}
              receipts={receipts}
              claims={claims}
              period="month"
            />
          )}
        </>
      )}

      {/* Inspect Receipt Modal */}
      {inspectReceipt && (
        <ReceiptDetailModal
          receipt={inspectReceipt}
          onClose={() => setInspectReceipt(null)}
          onAccept={handleAcceptReceipt}
          onReject={handleRejectReceipt}
          reviewerName={currentUser.name}
        />
      )}
    </div>
  );
};
