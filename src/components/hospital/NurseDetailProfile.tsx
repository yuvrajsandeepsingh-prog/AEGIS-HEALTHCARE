import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Briefcase,
  Activity,
  FileCheck2,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  Mail,
  Phone,
  MapPin,
  Award,
  Users,
  HeartPulse
} from 'lucide-react';
import { NurseProfile, StaffDocument, DocumentReviewStatus } from '../../types';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface NurseDetailProfileProps {
  nurse: NurseProfile;
  onBack: () => void;
  onUpdateDocumentStatus: (
    nurseId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ) => void;
}

export const NurseDetailProfile: React.FC<NurseDetailProfileProps> = ({
  nurse,
  onBack,
  onUpdateDocumentStatus
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'education' | 'career' | 'workload' | 'documents'>('overview');
  const [previewDoc, setPreviewDoc] = useState<StaffDocument | null>(null);

  const getVerificationBadge = (status: NurseProfile['verificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verified Nursing License</span>
          </span>
        );
      case 'pending_review':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Verification Pending</span>
          </span>
        );
      case 'changes_required':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Re-Credentialing Required</span>
          </span>
        );
      default:
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            Unverified
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Nursing & Care Staff Directory</span>
        </button>

        <div>{getVerificationBadge(nurse.verificationStatus)}</div>
      </div>

      {/* Header Profile Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={nurse.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
              alt={nurse.name}
              className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {nurse.name}
                </h2>
                <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {nurse.staffId}
                </span>
              </div>
              <p className="text-sm font-semibold text-teal-800 mt-0.5">
                {nurse.designation} · {nurse.qualification}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5">
                <span>{nurse.department}</span>
                <span aria-hidden="true">·</span>
                <span>{nurse.ward}</span>
                <span aria-hidden="true">·</span>
                <span>{nurse.yearsOfExperience} Years Clinical Service</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-6 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl min-w-[120px]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Inpatients</span>
              <span className="font-extrabold text-slate-900 text-lg">{nurse.metrics.assignedPatientsCount}</span>
              <span className="text-[10px] text-slate-500 block">Current shift workload</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl min-w-[120px]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Punctuality Rate</span>
              <span className="font-extrabold text-emerald-800 text-lg">{nurse.metrics.workflowPunctualityRate}%</span>
              <span className="text-[10px] text-slate-500 block">MAR timely delivery</span>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-5 mt-5 text-xs">
          {[
            { id: 'overview', label: 'Overview & Station', icon: Building2 },
            { id: 'education', label: `Certifications & Training (${nurse.additionalCertifications.length})`, icon: GraduationCap },
            { id: 'career', label: 'Career Timeline', icon: Briefcase },
            { id: 'workload', label: 'Clinical Workload & Adherence', icon: Activity },
            { id: 'documents', label: `Credentials & License (${nurse.documents.length})`, icon: FileCheck2 }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Clinical Station & Governance Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Nursing Station Location</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{nurse.nursingStation}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">{nurse.ward}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">State Board RN License</span>
                  <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">{nurse.licenseNumber}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Georgia Board of Nursing</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Hospital Tenure</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{nurse.tenure}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Joined: {nurse.joiningDate}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Institutional Affiliation</span>
                  <span className="font-bold text-slate-900 text-sm mt-0.5 block">{nurse.hospitalAffiliation}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Inpatient Ward Service</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
              <h4 className="text-sm font-bold text-slate-900">Staff Communications</h4>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Email</span>
                    <span className="font-medium font-mono">{nurse.email}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Direct Extension</span>
                    <span className="font-medium font-mono">{nurse.workPhone}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Education & Certifications */}
      {activeTab === 'education' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Academic Nursing Degrees</h4>
            <div className="space-y-3 mt-3">
              {nurse.education.map((edu, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">{edu.qualification}</h5>
                    <p className="text-slate-600 mt-0.5">{edu.institution} · {edu.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-slate-600 block">Class of {edu.graduationYear}</span>
                    <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block mt-0.5">
                      ✓ Degree Verified
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-sm font-bold text-slate-900">Clinical Certifications & Competencies</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs">
              {nurse.additionalCertifications.map((cert, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-teal-50/50 border border-teal-100 flex items-center gap-2.5">
                  <Award className="w-4 h-4 text-teal-700 shrink-0" />
                  <span className="font-semibold text-teal-950">{cert}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Career Timeline */}
      {activeTab === 'career' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Nursing Employment History & Leadership</h4>
            <p className="text-xs text-slate-500 mt-0.5">Prior hospital appointments and clinical progression</p>
          </div>

          <div className="relative pl-6 border-l-2 border-teal-200 space-y-6 my-4">
            {nurse.employmentHistory.map((emp, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-teal-600 border-2 border-white ring-2 ring-teal-100" />
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center justify-between text-xs">
                    <h5 className="font-bold text-sm text-slate-900">{emp.designation}</h5>
                    <span className="font-mono text-slate-500">{emp.period}</span>
                  </div>
                  <p className="text-xs font-semibold text-teal-800 mt-0.5">{emp.hospitalName} · {emp.city}</p>
                  <p className="text-xs text-slate-600 mt-2">{emp.highlights}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Workload & Adherence Metrics */}
      {activeTab === 'workload' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Clinical Workflow & Bedside Adherence Metrics</h4>
            <p className="text-xs text-slate-500 mt-0.5">Monitored task execution, patient confirmation rate, and MAR timely order fulfillment</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Tasks Assigned</span>
              <strong className="text-slate-900 text-xl block mt-1">{nurse.metrics.tasksAssigned}</strong>
              <span className="text-[10px] text-slate-400 block">Rolling 30 days</span>
            </div>
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200">
              <span className="text-emerald-800 block text-[11px]">Tasks Completed</span>
              <strong className="text-emerald-950 text-xl block mt-1">{nurse.metrics.tasksCompleted}</strong>
              <span className="text-[10px] text-emerald-800/70 block">({Math.round((nurse.metrics.tasksCompleted / Math.max(1, nurse.metrics.tasksAssigned)) * 100)}% completion)</span>
            </div>
            <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-200">
              <span className="text-teal-800 block text-[11px]">Patient Confirmation Rate</span>
              <strong className="text-teal-950 text-xl block mt-1">{nurse.metrics.patientConfirmationRate}%</strong>
              <span className="text-[10px] text-teal-800/70 block">{nurse.metrics.patientConfirmationsCount} confirmed</span>
            </div>
            <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-200">
              <span className="text-indigo-800 block text-[11px]">Shift Protocol Adherence</span>
              <strong className="text-indigo-950 text-xl block mt-1">{nurse.metrics.clinicalShiftAdherence}%</strong>
              <span className="text-[10px] text-indigo-800/70 block">Zero unlogged absences</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Documents */}
      {activeTab === 'documents' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6 animate-in fade-in">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Credentialing Documents & Nursing Board Verifications</h4>
            <p className="text-xs text-slate-500 mt-0.5">Primary source state license, ACLS/BLS certificates, and specialty diplomas</p>
          </div>

          <div className="divide-y divide-slate-100">
            {nurse.documents.map((doc) => (
              <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h5 className="font-bold text-sm text-slate-900">{doc.title}</h5>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {doc.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Authority: {doc.issuingAuthority} · Ref: <span className="font-mono">{doc.fileNumber}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Issued: {doc.issueDate} {doc.expiryDate && `· Expires: ${doc.expiryDate}`} · Size: {doc.fileSize}
                  </p>
                  {doc.reviewNotes && (
                    <p className="text-xs text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200 mt-2">
                      Reviewer Note: {doc.reviewNotes}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setPreviewDoc(doc)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Document</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <DocumentPreviewModal
          document={previewDoc}
          practitionerName={nurse.name}
          practitionerRole={nurse.designation}
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          onUpdateStatus={(docId, newStatus, notes) => {
            onUpdateDocumentStatus(nurse.id, docId, newStatus, notes);
            setPreviewDoc((prev) => (prev ? { ...prev, status: newStatus, reviewNotes: notes } : null));
          }}
        />
      )}
    </div>
  );
};
