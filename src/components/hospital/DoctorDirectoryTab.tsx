import React, { useState } from 'react';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronRight,
  Stethoscope,
  Building2,
  Users,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { DoctorProfile, DocumentReviewStatus } from '../../types';
import { DoctorDetailProfile } from './DoctorDetailProfile';

interface DoctorDirectoryTabProps {
  doctors: DoctorProfile[];
  onUpdateDocumentStatus: (
    doctorId: string,
    documentId: string,
    status: DocumentReviewStatus,
    notes?: string
  ) => void;
  selectedDoctorId?: string | null;
  onSelectDoctor?: (doctorId: string | null) => void;
}

export const DoctorDirectoryTab: React.FC<DoctorDirectoryTabProps> = ({
  doctors,
  onUpdateDocumentStatus,
  selectedDoctorId: externalSelectedDoctorId,
  onSelectDoctor
}) => {
  const [internalSelectedDoctorId, setInternalSelectedDoctorId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'verified' | 'pending_review' | 'changes_required'>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');

  const selectedDoctorId = externalSelectedDoctorId !== undefined ? externalSelectedDoctorId : internalSelectedDoctorId;
  const setSelectedDoctorId = (id: string | null) => {
    if (onSelectDoctor) {
      onSelectDoctor(id);
    } else {
      setInternalSelectedDoctorId(id);
    }
  };

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);

  if (selectedDoctor) {
    return (
      <DoctorDetailProfile
        doctor={selectedDoctor}
        onBack={() => setSelectedDoctorId(null)}
        onUpdateDocumentStatus={onUpdateDocumentStatus}
      />
    );
  }

  // Extract unique departments
  const uniqueDepartments = Array.from(new Set(doctors.map((d) => d.department)));

  const filteredDoctors = doctors.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.staffId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || doc.verificationStatus === statusFilter;

    const matchesDept =
      departmentFilter === 'all' || doc.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const getStatusBadge = (status: DoctorProfile['verificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Verified</span>
          </span>
        );
      case 'pending_review':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 shrink-0">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pending Review</span>
          </span>
        );
      case 'changes_required':
        return (
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 flex items-center gap-1 shrink-0">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            <span>Changes Required</span>
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
            Not Submitted
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-indigo-700" />
              <span>Medical Staff & Attending Physician Directory</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Compact institutional staff roster · Click any doctor card to open full clinical profile & analytics
            </p>
          </div>
          <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 font-mono">
            Showing {filteredDoctors.length} of {doctors.length} Physicians
          </div>
        </div>

        {/* Filter Controls (Segmented anti-slop controls) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, specialty, staff ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs text-slate-800 pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
            />
          </div>

          {/* Department Filter */}
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="text-xs text-slate-800 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white outline-none"
          >
            <option value="all">All Departments ({doctors.length})</option>
            {uniqueDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          {/* Verification Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'verified', label: 'Verified' },
                { id: 'pending_review', label: 'Pending' },
                { id: 'changes_required', label: 'Action Req' }
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setStatusFilter(item.id)}
                className={`flex-1 px-2.5 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap text-center ${
                  statusFilter === item.id
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Doctor Directory Grid / List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDoctors.map((doc) => (
          <div
            key={doc.id}
            onClick={() => setSelectedDoctorId(doc.id)}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={doc.avatarUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'}
                    alt={doc.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {doc.name}
                    </h4>
                    <span className="text-[11px] font-mono text-slate-400 block">
                      {doc.staffId}
                    </span>
                  </div>
                </div>

                {getStatusBadge(doc.verificationStatus)}
              </div>

              <div className="mt-3 space-y-1">
                <p className="text-xs font-semibold text-teal-800 line-clamp-1">
                  {doc.specialty}
                </p>
                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {doc.designation} · {doc.department}
                </p>
              </div>

              {/* Zero-Pill Unboxed Metadata with Typographic Separators */}
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 pt-2 border-t border-slate-100 mt-3">
                <span>{doc.yearsOfExperience} yrs exp</span>
                <span aria-hidden="true">·</span>
                <span className="truncate max-w-[150px]">{doc.currentHospital}</span>
              </div>
            </div>

            {/* Bottom Workload & Action Row */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-slate-600">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Workload: <strong className="text-slate-900">{doc.metrics.currentlyAssignedPatients}</strong> inpatients</span>
              </div>

              <div className="flex items-center gap-1 text-indigo-600 font-semibold text-xs group-hover:translate-x-0.5 transition-transform">
                <span>View Profile</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500">
          <Stethoscope className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="font-semibold text-sm text-slate-700">No doctors match your search or filter criteria.</p>
          <p className="text-xs text-slate-400 mt-1">Try clearing your search term or selecting "All Departments".</p>
        </div>
      )}
    </div>
  );
};
