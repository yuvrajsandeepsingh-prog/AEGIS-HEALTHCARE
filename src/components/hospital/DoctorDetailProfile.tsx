import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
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
  Lock,
  ChevronRight,
  Award,
  BarChart3,
  Users
} from 'lucide-react';
import { DoctorProfile, StaffDocument, DocumentReviewStatus } from '../../types';
import { DoctorAnalyticsCharts } from './DoctorAnalyticsCharts';
import { DocumentPreviewModal } from './DocumentPreviewModal';

interface DoctorDetailProfileProps {
  doctor: DoctorProfile;
  onBack: () => void;
  onUpdateDocumentStatus: (
    doctorId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ) => void;
}

export const DoctorDetailProfile: React.FC<DoctorDetailProfileProps> = ({
  doctor,
  onBack,
  onUpdateDocumentStatus
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'education' | 'employment' | 'experience' | 'analytics' | 'credentials'
  >('overview');
  const [showHrSection, setShowHrSection] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<StaffDocument | null>(null);

  const getVerificationBadge = (status: DoctorProfile['verificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fully Credentialed & Verified</span>
          </span>
        );
      case 'pending_review':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>Credentialing In Review</span>
          </span>
        );
      case 'changes_required':
        return (
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            <span>Re-Credentialing Action Required</span>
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

  const getDocStatusBadge = (status: DocumentReviewStatus) => {
    switch (status) {
      case 'Verified':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Pending Review':
      case 'Submitted':
        return 'text-amber-800 bg-amber-50 border-amber-200';
      case 'Rejected — Changes Required':
        return 'text-rose-800 bg-rose-50 border-rose-200';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Navigation & Back Button */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Doctor Directory</span>
        </button>

        <div className="flex items-center gap-2">
          {getVerificationBadge(doctor.verificationStatus)}
        </div>
      </div>

      {/* Doctor Header Profile Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={doctor.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'}
                alt={doctor.name}
                className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-sm"
              />
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white" title="Active Medical Staff">
                ✓
              </span>
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {doctor.name}
                </h2>
                <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                  {doctor.staffId}
                </span>
              </div>

              <p className="text-sm font-semibold text-teal-800 mt-0.5">
                {doctor.designation}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5">
                <span>{doctor.department}</span>
                <span aria-hidden="true">·</span>
                <span>{doctor.currentHospital}</span>
                <span aria-hidden="true">·</span>
                <span>{doctor.yearsOfExperience} Years Clinical Experience</span>
              </div>
            </div>
          </div>

          {/* Quick Workload & Contact Summary */}
          <div className="flex flex-wrap items-center gap-3 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-6 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl min-w-[120px]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Inpatients</span>
              <span className="font-extrabold text-slate-900 text-lg">{doctor.metrics.currentlyAssignedPatients}</span>
              <span className="text-[10px] text-slate-500 block">Active bed workload</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl min-w-[120px]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Service Quality</span>
              <span className="font-extrabold text-teal-700 text-lg">{doctor.metrics.serviceQualityScore} / 10</span>
              <span className="text-[10px] text-slate-500 block">{doctor.metrics.serviceQualityScorePct}% compliance</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation (Segmented Interactive Buttons) */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 pt-5 mt-5 text-xs">
          {[
            { id: 'overview', label: 'Professional Overview', icon: Building2 },
            { id: 'education', label: 'Education & Qualifications', icon: GraduationCap },
            { id: 'employment', label: 'Employment History & Career', icon: Briefcase },
            { id: 'experience', label: 'Patient Experience', icon: Users },
            { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
            { id: 'credentials', label: `Credentials & Documents (${doctor.documents.length})`, icon: FileCheck2 }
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

      {/* Tab 1: Professional Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {/* Clinical Biography */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
                <h4 className="text-sm font-bold text-slate-900">Clinical Background & Practice Scope</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {doctor.bio}
                </p>
              </div>

              {/* Institutional Details */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                <h4 className="text-sm font-bold text-slate-900">Institutional Governance & Registration</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Medical Council Registration</span>
                    <span className="font-bold text-slate-900 text-sm mt-0.5 block">{doctor.registrationStatus}</span>
                    <span className="text-[11px] font-mono text-slate-500 mt-0.5 block">State License: {doctor.licenseNumber}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">National Provider Identifier (NPI)</span>
                    <span className="font-mono font-bold text-slate-900 text-sm mt-0.5 block">{doctor.npiNumber}</span>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">NPPES Verified Registry</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Primary Hospital Affiliation</span>
                    <span className="font-bold text-slate-900 text-sm mt-0.5 block">{doctor.currentHospital}</span>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">Since {doctor.joiningDate} ({doctor.tenure})</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Secondary Ambulatory Affiliation</span>
                    <span className="font-bold text-slate-900 text-sm mt-0.5 block">{doctor.secondaryAffiliation || 'None (Hospital Only)'}</span>
                    <span className="text-[11px] text-slate-500 mt-0.5 block">Outpatient Specialty Coverage</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact & Consultation Suite */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
                <h4 className="text-sm font-bold text-slate-900">Contact & Clinic Suite</h4>
                <div className="space-y-3 text-xs">
                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Consultation Office</span>
                      <span className="font-medium">{doctor.consultationRoom}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Institutional Email</span>
                      <span className="font-medium font-mono">{doctor.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-slate-700">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Direct Clinic Line</span>
                      <span className="font-medium font-mono">{doctor.workPhone}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Administrative Quick Actions */}
              <div className="p-5 bg-gradient-to-br from-indigo-50 to-slate-50 rounded-3xl border border-indigo-100 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-900 block">
                  Credential Verification Status
                </span>
                <p className="text-xs text-indigo-950">
                  {doctor.documents.filter((d) => d.status === 'Verified').length} of {doctor.documents.length} verified credentials on file.
                </p>
                <button
                  onClick={() => setActiveTab('credentials')}
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs transition-colors"
                >
                  <FileCheck2 className="w-4 h-4" />
                  <span>Inspect Credentials Dossier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Education and Qualifications */}
      {activeTab === 'education' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Medical Degree & Postgraduate Qualifications</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Primary-source verified diplomas, residencies, and subspecialty fellowships
              </p>
            </div>

            <div className="space-y-4">
              {doctor.education.map((edu, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="font-bold text-sm text-slate-900">{edu.degree}</h5>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {edu.institution} · {edu.location}
                      </p>
                      {edu.specialization && (
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Specialization: <strong className="text-slate-700">{edu.specialization}</strong>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1 shrink-0 text-xs">
                    <span className="font-mono font-semibold text-slate-700">Class of {edu.graduationYear}</span>
                    {edu.isIndependentlyVerified ? (
                      <span className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Independently Verified ({edu.verificationAgency || 'FSMB'})</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-amber-800 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>Self-Claimed · Verification Pending</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Optional Restricted HR Section */}
            {doctor.confidentialHr && (
              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-600" />
                    <h5 className="text-xs font-bold text-slate-900">
                      Restricted HR Credential Records (Higher-Secondary History)
                    </h5>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                      Internal HR Only
                    </span>
                  </div>

                  <button
                    onClick={() => setShowHrSection(!showHrSection)}
                    className="text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    {showHrSection ? 'Hide Confidential HR Section' : 'Show Confidential HR Section'}
                  </button>
                </div>

                <p className="text-[11px] text-slate-500 mt-1">
                  Higher-secondary education history is maintained exclusively for compliance background audits and strictly separated from clinical performance metrics.
                </p>

                {showHrSection && (
                  <div className="mt-4 p-5 rounded-2xl bg-amber-50/50 border border-amber-200 text-xs space-y-3 animate-in fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-900 block">Higher Secondary School</span>
                        <span className="font-semibold text-slate-900 mt-0.5 block">{doctor.confidentialHr.higherSecondarySchool}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-900 block">Examination Board</span>
                        <span className="font-semibold text-slate-900 mt-0.5 block">{doctor.confidentialHr.boardName} ({doctor.confidentialHr.graduationYear})</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-900 block">Academic Marks Percentage</span>
                        <span className="font-bold text-emerald-800 mt-0.5 block">{doctor.confidentialHr.marksPercentage}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-amber-900 block">HR Clearance Level</span>
                        <span className="font-semibold text-slate-900 mt-0.5 block">{doctor.confidentialHr.hrClearanceLevel}</span>
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-600 pt-2 border-t border-amber-200/60 flex items-center justify-between">
                      <span>Compliance Officer: <strong>{doctor.confidentialHr.complianceOfficer}</strong></span>
                      <span>Verified: {doctor.confidentialHr.backgroundCheckDate}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Employment History & Interactive Career Timeline */}
      {activeTab === 'employment' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Career Timeline & Previous Institutional Affiliations</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Complete longitudinal employment history, hospital appointments, and clinical leadership milestones
              </p>
            </div>

            {/* Interactive Career Timeline */}
            <div className="relative pl-6 sm:pl-8 border-l-2 border-indigo-200 space-y-8 my-4">
              {doctor.employmentHistory.map((emp, idx) => {
                const isCurrent = emp.endYear === 'Present' || emp.period.includes('Present');
                return (
                  <div key={idx} className="relative group">
                    {/* Timeline Node */}
                    <div
                      className={`absolute -left-[31px] sm:-left-[39px] top-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px] shadow-xs ${
                        isCurrent ? 'bg-indigo-600 text-white ring-4 ring-indigo-100' : 'bg-slate-400 text-white'
                      }`}
                    >
                      {idx + 1}
                    </div>

                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 hover:bg-slate-50/80 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-sm text-slate-900">{emp.designation}</h5>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900">
                              Current Affiliation
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-600 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 self-start sm:self-auto">
                          {emp.period}
                        </span>
                      </div>

                      <p className="text-xs font-medium text-teal-800">
                        {emp.hospitalName} · {emp.city} ({emp.department})
                      </p>

                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {emp.highlights}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Patient Experience */}
      {activeTab === 'experience' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Clinical Patient Volume & Workload Experience</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Clearly differentiated encounter metrics derived from consistent institutional records
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 block">Total Recorded Patient Encounters</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">
                  {doctor.metrics.totalEncounters.toLocaleString()}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  Lifetime documented patient interactions across inpatient rounds, OR cases, and clinic consultations.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-teal-50/60 border border-teal-200">
                <span className="text-xs font-bold text-teal-800 block">Unique Patients Handled</span>
                <span className="text-2xl font-black text-teal-950 mt-1 block">
                  {doctor.metrics.uniquePatients.toLocaleString()}
                </span>
                <p className="text-[11px] text-teal-900/80 mt-1">
                  Distinct individuals managed under primary or consulting surgical care.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200">
                <span className="text-xs font-bold text-indigo-800 block">Currently Assigned Inpatients</span>
                <span className="text-2xl font-black text-indigo-950 mt-1 block">
                  {doctor.metrics.currentlyAssignedPatients}
                </span>
                <p className="text-[11px] text-indigo-900/80 mt-1">
                  Active bed census under this physician at St. Jude Hospital.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 block">Completed Consultations</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">
                  {doctor.metrics.completedConsultations.toLocaleString()}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  Initial clinical diagnostic and preoperative evaluations documented.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold text-slate-500 block">Follow-Up Appointments</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">
                  {doctor.metrics.followUpAppointments.toLocaleString()}
                </span>
                <p className="text-[11px] text-slate-500 mt-1">
                  Post-discharge reviews and wound evaluation appointments completed.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200">
                <span className="text-xs font-bold text-amber-800 block">Pending Care Tasks</span>
                <span className="text-2xl font-black text-amber-950 mt-1 block">
                  {doctor.metrics.pendingCareTasks}
                </span>
                <p className="text-[11px] text-amber-900/80 mt-1">
                  Outstanding orders, medication sign-offs, or discharge summaries requiring signature.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Performance Analytics Charts */}
      {activeTab === 'analytics' && (
        <div className="animate-in fade-in">
          <DoctorAnalyticsCharts metrics={doctor.metrics} doctorName={doctor.name} />
        </div>
      )}

      {/* Tab 6: Document and Credential Verification */}
      {activeTab === 'credentials' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Institutional Credentialing & Verification Dossier
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review primary source qualifications, licenses, and hospital privileges
                </p>
              </div>

              <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 font-mono">
                {doctor.documents.filter((d) => d.status === 'Verified').length} / {doctor.documents.length} Verified
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {doctor.documents.map((doc) => (
                <div key={doc.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="font-bold text-sm text-slate-900">{doc.title}</h5>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getDocStatusBadge(doc.status)}`}>
                          {doc.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Issuing Authority: <strong className="text-slate-800">{doc.issuingAuthority}</strong> · Ref: <span className="font-mono">{doc.fileNumber}</span>
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 text-[11px] text-slate-400 mt-1">
                        <span>Issued: {doc.issueDate}</span>
                        {doc.expiryDate && (
                          <>
                            <span>·</span>
                            <span>Expires: {doc.expiryDate}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>Size: {doc.fileSize}</span>
                        {doc.verifiedBy && (
                          <>
                            <span>·</span>
                            <span className="text-teal-700 font-medium">Verified by: {doc.verifiedBy}</span>
                          </>
                        )}
                      </div>
                      {doc.reviewNotes && (
                        <p className="text-xs text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200 mt-2">
                          Reviewer Note: {doc.reviewNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview & Audit Document</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <DocumentPreviewModal
          document={previewDoc}
          practitionerName={doctor.name}
          practitionerRole={doctor.designation}
          isOpen={!!previewDoc}
          onClose={() => setPreviewDoc(null)}
          onUpdateStatus={(docId, newStatus, notes) => {
            onUpdateDocumentStatus(doctor.id, docId, newStatus, notes);
            setPreviewDoc((prev) => (prev ? { ...prev, status: newStatus, reviewNotes: notes } : null));
          }}
        />
      )}
    </div>
  );
};
