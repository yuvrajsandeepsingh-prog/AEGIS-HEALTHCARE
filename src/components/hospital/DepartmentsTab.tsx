import React, { useState } from 'react';
import {
  Building2,
  Bed,
  Users,
  Stethoscope,
  HeartPulse,
  ChevronRight,
  Activity,
  X,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { DepartmentInfo, DoctorProfile, NurseProfile } from '../../types';

interface DepartmentsTabProps {
  departments: DepartmentInfo[];
  doctors: DoctorProfile[];
  nurses: NurseProfile[];
  onSelectDoctor?: (doctorId: string) => void;
  onSelectNurse?: (nurseId: string) => void;
}

export const DepartmentsTab: React.FC<DepartmentsTabProps> = ({
  departments,
  doctors,
  nurses,
  onSelectDoctor,
  onSelectNurse
}) => {
  const [selectedDept, setSelectedDept] = useState<DepartmentInfo | null>(null);

  const totalHospitalBeds = departments.reduce((acc, d) => acc + d.totalBeds, 0);
  const totalOccupiedBeds = departments.reduce((acc, d) => acc + d.occupiedBeds, 0);
  const overallOccupancyRate = Math.round((totalOccupiedBeds / Math.max(1, totalHospitalBeds)) * 100);

  return (
    <div className="space-y-6">
      {/* Header & Hospital Capacity Overview */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-700" />
              <span>Clinical Departments & Ward Bed Capacity</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time inpatient census, ward staffing rosters, and physical bed allocations
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <div className="px-3.5 py-1.5 bg-slate-50 rounded-xl border border-slate-200 font-mono">
              Total Institutional Beds: <strong>{totalHospitalBeds}</strong>
            </div>
            <div className="px-3.5 py-1.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 font-mono font-bold">
              Occupancy: {overallOccupancyRate}% ({totalOccupiedBeds} occupied)
            </div>
          </div>
        </div>

        {/* Global Occupancy Bar */}
        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-[11px] text-slate-500 font-medium">
            <span>Hospital-Wide Bed Utilization</span>
            <span>{totalOccupiedBeds} Beds Occupied · {totalHospitalBeds - totalOccupiedBeds} Beds Available</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
            <div
              style={{ width: `${overallOccupancyRate}%` }}
              className={`h-full rounded-full transition-all ${
                overallOccupancyRate > 85 ? 'bg-rose-500' : 'bg-amber-500'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {departments.map((dept) => {
          const occupancyRate = Math.round((dept.occupiedBeds / Math.max(1, dept.totalBeds)) * 100);
          const deptDoctors = doctors.filter((d) => d.department.toLowerCase().includes(dept.name.toLowerCase()) || dept.name.toLowerCase().includes(d.department.toLowerCase()));
          const deptNurses = nurses.filter((n) => n.department.toLowerCase().includes(dept.name.toLowerCase()) || dept.name.toLowerCase().includes(n.department.toLowerCase()));

          return (
            <div
              key={dept.id}
              onClick={() => setSelectedDept(dept)}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {dept.code}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                        {dept.name}
                      </h4>
                      <span className="text-[11px] text-slate-400 mt-0.5 block flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{dept.location} ({dept.floor})</span>
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {dept.description}
                </p>

                {/* Bed Utilization Bar */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <div className="flex justify-between text-[11px] items-center">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Bed className="w-3.5 h-3.5 text-slate-400" />
                      <span>Inpatient Beds</span>
                    </span>
                    <span className="font-bold text-slate-900 font-mono">
                      {dept.occupiedBeds} / {dept.totalBeds} ({occupancyRate}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      style={{ width: `${occupancyRate}%` }}
                      className={`h-full rounded-full ${
                        occupancyRate > 85 ? 'bg-rose-500' : 'bg-teal-600'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Roster & Detail Click Target */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                  <span>{deptDoctors.length || dept.doctorsCount} Doctors</span>
                  <span>·</span>
                  <span>{deptNurses.length || dept.nursesCount} Nurses</span>
                </div>

                <div className="flex items-center gap-1 text-indigo-600 font-semibold group-hover:translate-x-0.5 transition-transform">
                  <span>Department Dossier</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Department Detail Modal */}
      {selectedDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-6 space-y-5 border border-slate-200 animate-in fade-in max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 font-mono text-xs font-bold">
                    {selectedDept.code}
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900">{selectedDept.name}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Location: {selectedDept.location} · {selectedDept.floor} · Head: <strong>{selectedDept.headOfDepartmentName}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedDept(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedDept.description}
            </p>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Ward Beds</span>
                <span className="font-extrabold text-slate-900 text-base">{selectedDept.totalBeds} beds</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Occupied Beds</span>
                <span className="font-extrabold text-amber-800 text-base">{selectedDept.occupiedBeds} beds</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Available Beds</span>
                <span className="font-extrabold text-teal-800 text-base">{selectedDept.totalBeds - selectedDept.occupiedBeds} beds</span>
              </div>
            </div>

            {/* Specialties */}
            <div>
              <span className="text-xs font-bold text-slate-900 block mb-2">Clinical Subspecialties & Focus:</span>
              <div className="flex flex-wrap gap-2 text-xs">
                {selectedDept.specialties.map((spec, idx) => (
                  <span key={idx} className="px-3 py-1 bg-slate-100 rounded-xl text-slate-700 font-medium">
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Attending Doctors in Department */}
            <div>
              <span className="text-xs font-bold text-slate-900 block mb-2">Physicians Assigned to Department:</span>
              <div className="space-y-2">
                {doctors
                  .filter((d) => d.department.toLowerCase().includes(selectedDept.name.toLowerCase()) || selectedDept.name.toLowerCase().includes(d.department.toLowerCase()))
                  .map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <img src={doc.avatarUrl} alt={doc.name} className="w-8 h-8 rounded-lg object-cover" />
                        <div>
                          <strong className="text-slate-900 block">{doc.name}</strong>
                          <span className="text-slate-500 text-[11px]">{doc.designation}</span>
                        </div>
                      </div>
                      {onSelectDoctor && (
                        <button
                          onClick={() => {
                            setSelectedDept(null);
                            onSelectDoctor(doc.id);
                          }}
                          className="text-xs text-indigo-600 font-semibold hover:underline"
                        >
                          View Profile →
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedDept(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
