import React, { useState } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Eye,
  User,
  Building2,
  Award
} from 'lucide-react';
import { DoctorProfile, NurseProfile, StaffDocument, DocumentReviewStatus } from '../../types';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface CredentialVerificationTabProps {
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  onUpdateDoctorDocument: (
    doctorId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ) => void;
  onUpdateNurseDocument: (
    nurseId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ) => void;
  onSelectDoctor?: (doctorId: string) => void;
  onSelectNurse?: (nurseId: string) => void;
}

export const CredentialVerificationTab: React.FC<CredentialVerificationTabProps> = ({
  doctors,
  nurses,
  onUpdateDoctorDocument,
  onUpdateNurseDocument,
  onSelectDoctor,
  onSelectNurse
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Pending Review' | 'Rejected — Changes Required' | 'Verified'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'doctor' | 'nurse'>('all');

  // Modal state
  const [previewDoc, setPreviewDoc] = useState<{
    document: StaffDocument;
    practitionerName: string;
    practitionerRole: string;
    isDoctor: boolean;
    practitionerId: string;
  } | null>(null);

  // Flatten documents with practitioner info
  const allCredentials: Array<{
    document: StaffDocument;
    practitionerId: string;
    practitionerName: string;
    practitionerRole: 'doctor' | 'nurse';
    department: string;
    designation: string;
  }> = [];

  doctors.forEach((doc) => {
    doc.documents.forEach((d) => {
      allCredentials.push({
        document: d,
        practitionerId: doc.id,
        practitionerName: doc.name,
        practitionerRole: 'doctor',
        department: doc.department,
        designation: doc.designation
      });
    });
  });

  nurses.forEach((nurse) => {
    nurse.documents.forEach((d) => {
      allCredentials.push({
        document: d,
        practitionerId: nurse.id,
        practitionerName: nurse.name,
        practitionerRole: 'nurse',
        department: nurse.department,
        designation: nurse.designation
      });
    });
  });

  const totalCredentialsCount = allCredentials.length;
  const verifiedCount = allCredentials.filter((c) => c.document.status === 'Verified').length;
  const pendingCount = allCredentials.filter((c) => c.document.status === 'Pending Review' || c.document.status === 'Submitted').length;
  const rejectedCount = allCredentials.filter((c) => c.document.status === 'Rejected — Changes Required').length;
  const complianceRate = Math.round((verifiedCount / Math.max(1, totalCredentialsCount)) * 100);

  const filteredCredentials = allCredentials.filter((c) => {
    const matchesSearch =
      c.document.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.practitionerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.document.issuingAuthority.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'Pending Review'
        ? c.document.status === 'Pending Review' || c.document.status === 'Submitted'
        : c.document.status === statusFilter;

    const matchesRole =
      roleFilter === 'all' || c.practitionerRole === roleFilter;

    return matchesSearch && matchesStatus && matchesRole;
  });

  const getStatusBadge = (status: DocumentReviewStatus) => {
    switch (status) {
      case 'Verified':
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Verified</span>
          </span>
        );
      case 'Pending Review':
      case 'Submitted':
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pending Review</span>
          </span>
        );
      case 'Rejected — Changes Required':
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            <span>Changes Required</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Compliance Scorecard */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-700" />
              <span>Medical Staff Professional Credential Governance</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Primary source verification queue, state medical board licenses, and hospital privileges
            </p>
          </div>

          <div className="px-3.5 py-1.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-mono font-bold">
            Hospital Compliance: {complianceRate}% Verified
          </div>
        </div>

        {/* Scorecard Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Staff Credentials</span>
            <span className="font-extrabold text-slate-900 text-lg mt-0.5 block">{totalCredentialsCount}</span>
            <span className="text-[10px] text-slate-500">Across physicians & RNs</span>
          </div>

          <div className="p-3 bg-emerald-50/60 rounded-2xl border border-emerald-100">
            <span className="text-emerald-800 block text-[10px] uppercase font-bold">Fully Verified</span>
            <span className="font-extrabold text-emerald-950 text-lg mt-0.5 block">{verifiedCount}</span>
            <span className="text-[10px] text-emerald-800/70">Authenticated by board</span>
          </div>

          <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-100">
            <span className="text-amber-800 block text-[10px] uppercase font-bold">Pending Review Queue</span>
            <span className="font-extrabold text-amber-950 text-lg mt-0.5 block">{pendingCount}</span>
            <span className="text-[10px] text-amber-800/70">Awaiting clearance</span>
          </div>

          <div className="p-3 bg-rose-50/60 rounded-2xl border border-rose-100">
            <span className="text-rose-800 block text-[10px] uppercase font-bold">Changes Required</span>
            <span className="font-extrabold text-rose-950 text-lg mt-0.5 block">{rejectedCount}</span>
            <span className="text-[10px] text-rose-800/70">Clarification requested</span>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by staff name, document, authority..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs text-slate-800 pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
            className="text-xs text-slate-800 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
          >
            <option value="all">All Practitioners (Doctors & Nurses)</option>
            <option value="doctor">Doctors Only</option>
            <option value="nurse">Nurses Only</option>
          </select>

          {/* Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'Pending Review', label: 'Pending' },
                { id: 'Rejected — Changes Required', label: 'Action Req' },
                { id: 'Verified', label: 'Verified' }
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`flex-1 px-2.5 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap text-center ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Credentials Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filteredCredentials.map((item, idx) => (
            <div
              key={`${item.practitionerId}_${item.document.id}_${idx}`}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900">{item.document.title}</h4>
                    {getStatusBadge(item.document.status)}
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-slate-100 text-slate-600">
                      {item.practitionerRole}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1">
                    Staff Member:{' '}
                    <strong className="text-slate-900 hover:underline cursor-pointer" onClick={() => {
                      if (item.practitionerRole === 'doctor' && onSelectDoctor) onSelectDoctor(item.practitionerId);
                      if (item.practitionerRole === 'nurse' && onSelectNurse) onSelectNurse(item.practitionerId);
                    }}>
                      {item.practitionerName}
                    </strong>{' '}
                    ({item.designation}) · {item.department}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 pt-1">
                    <span>Authority: <strong>{item.document.issuingAuthority}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Ref: <strong className="font-mono">{item.document.fileNumber}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Issued: {item.document.issueDate}</span>
                    {item.document.expiryDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Expires: {item.document.expiryDate}</span>
                      </>
                    )}
                  </div>

                  {item.document.reviewNotes && (
                    <p className="text-xs text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200 mt-2">
                      Reviewer Note: {item.document.reviewNotes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                <button
                  onClick={() =>
                    setPreviewDoc({
                      document: item.document,
                      practitionerName: item.practitionerName,
                      practitionerRole: item.designation,
                      isDoctor: item.practitionerRole === 'doctor',
                      practitionerId: item.practitionerId
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Review & Audit</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredCredentials.length === 0 && (
          <div className="p-12 text-center text-slate-500">
            <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-sm text-slate-700">No credentials match your filter criteria.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {previewDoc && (
        <DocumentPreviewModal
          document={previewDoc.document}
          practitionerName={previewDoc.practitionerName}
          practitionerRole={previewDoc.practitionerRole}
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          onUpdateStatus={(docId, newStatus, notes) => {
            if (previewDoc.isDoctor) {
              onUpdateDoctorDocument(previewDoc.practitionerId, docId, newStatus, notes);
            } else {
              onUpdateNurseDocument(previewDoc.practitionerId, docId, newStatus, notes);
            }
            setPreviewDoc((prev) =>
              prev ? { ...prev, document: { ...prev.document, status: newStatus, reviewNotes: notes } } : null
            );
          }}
        />
      )}
    </div>
  );
};
