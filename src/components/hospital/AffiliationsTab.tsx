import React from 'react';
import {
  Building2,
  MapPin,
  Phone,
  Calendar,
  Award,
  Users,
  Bed,
  ShieldCheck,
  Stethoscope,
  Briefcase
} from 'lucide-react';
import { HospitalAffiliationInfo } from '../../types';

interface AffiliationsTabProps {
  affiliations: HospitalAffiliationInfo[];
}

export const AffiliationsTab: React.FC<AffiliationsTabProps> = ({ affiliations }) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
        <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Building2 className="w-5 h-5 text-indigo-700" />
          <span>Hospital & Ambulatory Clinic Institutional Affiliations</span>
        </h3>
        <p className="text-xs text-slate-500">
          Accredited health system campuses, primary clinical facilities, and inter-facility transfer network
        </p>
      </div>

      {/* Affiliation Facility Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {affiliations.map((aff) => (
          <div
            key={aff.id}
            className="bg-white p-7 rounded-3xl border border-slate-200 shadow-2xs space-y-6 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900">{aff.name}</h4>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 mt-1 inline-block">
                      {aff.type}
                    </span>
                  </div>
                </div>

                <div className="text-right text-[11px] text-slate-400 font-mono">
                  Est. {aff.establishedYear}
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {aff.description}
              </p>

              {/* Accreditation Badge */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5 text-xs text-slate-700">
                <Award className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Accreditation: <strong>{aff.accreditation}</strong>
                </span>
              </div>

              {/* Facility Metrics */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                {aff.totalBeds && (
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Licensed Beds</span>
                    <span className="font-bold text-slate-900 text-base mt-0.5 block">{aff.totalBeds} beds</span>
                  </div>
                )}
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Medical Staff</span>
                  <span className="font-bold text-teal-800 text-base mt-0.5 block">{aff.activeStaffCount} personnel</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Patient Census</span>
                  <span className="font-bold text-indigo-900 text-base mt-0.5 block">{aff.activePatientsCount} active</span>
                </div>
              </div>

              {/* Leadership & Location */}
              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{aff.address}, {aff.city}, {aff.state}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-mono">{aff.phone}</span>
                </div>
              </div>
            </div>

            {/* Leadership Row */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Chief Medical Officer</span>
                <span className="font-bold text-slate-900 mt-0.5 block">{aff.chiefMedicalOfficer}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Administrative Director</span>
                <span className="font-bold text-slate-900 mt-0.5 block">{aff.administrativeDirector}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
