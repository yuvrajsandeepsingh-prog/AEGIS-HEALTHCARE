import React, { useState } from 'react';
import {
  X,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Building2,
  User,
  Calendar,
  KeyRound,
  FileCheck2,
  Download,
  AlertOctagon,
  Award
} from 'lucide-react';
import { StaffDocument, DocumentReviewStatus } from '../../types';

interface DocumentPreviewModalProps {
  document: StaffDocument | null;
  practitionerName: string;
  practitionerRole: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (documentId: string, newStatus: DocumentReviewStatus, notes?: string) => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  document,
  practitionerName,
  practitionerRole,
  isOpen,
  onClose,
  onUpdateStatus
}) => {
  const [selectedStatus, setSelectedStatus] = useState<DocumentReviewStatus>(document?.status || 'Pending Review');
  const [reviewNotes, setReviewNotes] = useState(document?.reviewNotes || '');
  const [isSaved, setIsSaved] = useState(false);

  React.useEffect(() => {
    if (document) {
      setSelectedStatus(document.status);
      setReviewNotes(document.reviewNotes || '');
    }
  }, [document]);

  if (!isOpen || !document) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStatus(document.id, selectedStatus, reviewNotes);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  const getStatusBadge = (status: DocumentReviewStatus) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Pending Review':
      case 'Submitted':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Rejected — Changes Required':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Not Submitted':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden relative text-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{document.title}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(document.status)}`}>
                  {document.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Staff: <span className="font-semibold text-slate-800">{practitionerName}</span> ({practitionerRole})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Fictional Official Document Certificate Preview Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/20 to-slate-50 border border-indigo-100 relative shadow-inner overflow-hidden font-sans">
            {/* Watermark */}
            <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none">
              <Award className="w-48 h-48 text-indigo-900" />
            </div>

            <div className="flex items-start justify-between border-b border-indigo-100/80 pb-4 mb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-900/60 block">
                  Official Healthcare Credential Record
                </span>
                <h4 className="text-base font-extrabold text-slate-900 mt-0.5">
                  {document.issuingAuthority}
                </h4>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Certificate Ref: {document.fileNumber}
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-500 font-mono">
                <span className="block font-semibold text-slate-700">Issued: {document.issueDate}</span>
                {document.expiryDate && (
                  <span className="block text-amber-800">Expires: {document.expiryDate}</span>
                )}
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <p className="leading-relaxed">
                This document certifies that <strong>{practitionerName}</strong> has satisfied all statutory standards and primary-source educational or licensing criteria promulgated by <strong>{document.issuingAuthority}</strong>.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] border-t border-indigo-100/60">
                <div>
                  <span className="text-slate-400 block font-medium">Document Size & Format:</span>
                  <span className="font-mono text-slate-800">{document.fileSize}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Uploaded Timestamp:</span>
                  <span className="font-mono text-slate-800">{new Date(document.uploadedAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Cryptographic Checksum Banner */}
              <div className="p-2.5 rounded-xl bg-white/80 border border-slate-200 text-[10px] font-mono text-slate-600 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 truncate">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="truncate">{document.securityChecksum}</span>
                </div>
                <span className="text-emerald-700 font-bold shrink-0">DIGITALLY HASHED</span>
              </div>
            </div>
          </div>

          {/* Current Verification Review Trail */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <h5 className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Institutional Verification Log</span>
            </h5>
            {document.verifiedBy ? (
              <div className="space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Reviewer:</span>
                  <span className="font-medium text-slate-800">{document.verifiedBy}</span>
                </div>
                {document.verifiedAt && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Timestamp:</span>
                    <span className="font-mono text-slate-800">{new Date(document.verifiedAt).toLocaleString()}</span>
                  </div>
                )}
                {document.reviewNotes && (
                  <div className="pt-1.5 border-t border-slate-200/80">
                    <span className="text-slate-400 block text-[11px]">Audit / Review Notes:</span>
                    <p className="text-slate-800 italic mt-0.5">{document.reviewNotes}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 text-[11px]">
                No previous verification review has been logged for this document yet. It is currently awaiting review by the Hospital Administration Credentialing Office.
              </p>
            )}
          </div>

          {/* Verification Status Form */}
          <form onSubmit={handleSave} className="space-y-4 pt-2 border-t border-slate-200 text-left">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                Update Credential Review Decision:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Submitted', 'Pending Review', 'Verified', 'Rejected — Changes Required'] as DocumentReviewStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStatus(st)}
                    className={`p-2.5 rounded-xl border text-center transition-all text-xs font-semibold ${
                      selectedStatus === st
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {st === 'Verified' && <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />}
                    {st === 'Pending Review' && <Clock className="w-4 h-4 text-amber-600 mx-auto mb-1" />}
                    {st === 'Submitted' && <FileText className="w-4 h-4 text-slate-600 mx-auto mb-1" />}
                    {st === 'Rejected — Changes Required' && <AlertTriangle className="w-4 h-4 text-rose-600 mx-auto mb-1" />}
                    <span className="text-[11px] block">{st}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Credentialing Committee Review Notes:
              </label>
              <textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Enter notes on primary-source verification, state licensing portal confirmation, or reasons for rejection..."
                rows={3}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500">
                Action will be permanently recorded in institutional access audit logs.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaved}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
                >
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <span>Save Credential Decision</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
