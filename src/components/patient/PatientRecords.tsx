import React, { useState } from 'react';
import {
  FileText,
  FlaskConical,
  Eye,
  Download,
  CheckCircle2,
  AlertCircle,
  X,
  Printer,
  Calendar,
  Building2,
  Stethoscope,
  ShieldCheck,
  Search,
  Filter,
  ArrowUpDown,
  TrendingDown,
  TrendingUp,
  Activity
} from 'lucide-react';
import { healthStore } from '../../services/healthStore';
import { MedicalReport, Patient } from '../../types';

interface LabComparisonItem {
  analyte: string;
  preOpValue: string;
  postOpValue: string;
  unit: string;
  refRange: string;
  trend: 'improving' | 'stable' | 'watch';
  interpretation: string;
}

const COMPARISON_DATA: LabComparisonItem[] = [
  {
    analyte: 'Total Bilirubin',
    preOpValue: '2.8',
    postOpValue: '1.1',
    unit: 'mg/dL',
    refRange: '0.2 - 1.2 mg/dL',
    trend: 'improving',
    interpretation: 'Normalized post-cholecystectomy. Biliary obstruction completely resolved.'
  },
  {
    analyte: 'White Blood Cell (WBC)',
    preOpValue: '12.4',
    postOpValue: '6.8',
    unit: 'x10³/µL',
    refRange: '4.5 - 11.0 x10³/µL',
    trend: 'improving',
    interpretation: 'Leukocytosis resolved. Surgical acute inflammation subsided.'
  },
  {
    analyte: 'Alkaline Phosphatase (ALP)',
    preOpValue: '142',
    postOpValue: '88',
    unit: 'U/L',
    refRange: '44 - 147 U/L',
    trend: 'improving',
    interpretation: 'Healthy liver enzyme recovery following biliary decompression.'
  },
  {
    analyte: 'C-Reactive Protein (CRP)',
    preOpValue: '42.0',
    postOpValue: '7.8',
    unit: 'mg/L',
    refRange: '< 5.0 mg/L',
    trend: 'improving',
    interpretation: 'Systemic inflammatory markers declining rapidly towards baseline.'
  },
  {
    analyte: 'Hemoglobin (Hgb)',
    preOpValue: '14.2',
    postOpValue: '13.6',
    unit: 'g/dL',
    refRange: '13.8 - 17.2 g/dL',
    trend: 'stable',
    interpretation: 'Minimal surgical blood loss. Excellent oxygen carrying capacity.'
  },
  {
    analyte: 'Platelet Count',
    preOpValue: '245',
    postOpValue: '260',
    unit: 'x10³/µL',
    refRange: '150 - 450 x10³/µL',
    trend: 'stable',
    interpretation: 'Normal physiological hemostatic range maintained.'
  }
];

export const PatientRecords: React.FC = () => {
  const patient = healthStore.getSelectedPatient();
  const reports = healthStore.getReports(patient.id);
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'comparison'>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReports = reports.filter((rep) => {
    const matchesSearch =
      rep.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rep.findings.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (filterType !== 'all' && rep.reportType !== filterType) return false;
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
              <span>Authorized Clinical Records</span>
              <span>·</span>
              <span className="font-medium text-teal-800">Encounter #10492</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Medical Records & Diagnostic Reports
            </h1>
            <p className="text-xs text-stone-600">
              Verified clinical documents, laboratory panels, imaging studies, and sequential report comparisons
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center p-1 bg-stone-100 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-stone-900 shadow-2xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              All Records ({reports.length})
            </button>
            <button
              onClick={() => setActiveTab('comparison')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'comparison'
                  ? 'bg-white text-stone-900 shadow-2xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-teal-700" />
              <span>Report Comparisons</span>
            </button>
          </div>
        </div>

        {/* Patient Clinical Profile Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-100 text-xs">
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Blood Group</span>
            <span className="font-bold text-stone-900 text-sm">{patient.bloodType}</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Allergies</span>
            <span className="font-bold text-rose-700 text-xs">{patient.allergies.join(', ')}</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Surgeon of Record</span>
            <span className="font-bold text-stone-900 text-xs">{patient.primaryDoctorName}</span>
          </div>
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/60">
            <span className="text-stone-400 block text-[10px] uppercase font-bold">Diagnosis</span>
            <span className="font-semibold text-stone-800 text-xs truncate block">{patient.diagnosis.split('·')[0]}</span>
          </div>
        </div>
      </div>

      {/* VIEW A: All Records & Diagnostic Reports */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200/80 shadow-2xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search reports or lab tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs text-stone-800 bg-stone-50 border border-stone-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-600 outline-none w-56 sm:w-64"
              />
            </div>

            <div className="flex items-center p-1 bg-stone-100 rounded-xl text-xs overflow-x-auto">
              {['all', 'lab', 'imaging', 'pathology', 'discharge_summary'].map((type) => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 capitalize ${
                    filterType === type
                      ? 'bg-white text-stone-900 shadow-2xs font-bold'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {type.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Reports Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 space-y-3 shadow-2xs hover:shadow-xs transition-shadow"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200/70 text-teal-800 flex items-center justify-center shrink-0">
                      {report.reportType === 'lab' ? (
                        <FlaskConical className="w-5 h-5" />
                      ) : (
                        <FileText className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                          {report.reportType.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-stone-400">
                          {new Date(report.date).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-stone-900 mt-1">{report.title}</h3>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200/70">
                    Final
                  </span>
                </div>

                <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                  <strong>Impression: </strong> {report.impression}
                </p>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-500">
                  <span>Sign-off: <strong>{report.signoffDoctor.split('·')[0]}</strong></span>
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="flex items-center gap-1 font-semibold text-teal-800 hover:text-teal-900 hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Full Report</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW B: Report & Laboratory Trend Comparisons */}
      {activeTab === 'comparison' && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-stone-900">
                Pre-Op vs Post-Op Laboratory Comparison
              </h3>
              <p className="text-xs text-stone-600">
                Comparing Admission Pre-Surgical Panel (Oct 9) against Post-Op Day 3 Follow-up Panel (Oct 12)
              </p>
            </div>
            <div className="text-xs text-teal-800 font-semibold bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-200/70 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-teal-700" />
              <span>All Key Recovery Biomarkers Improving</span>
            </div>
          </div>

          <div className="border border-stone-200/80 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-stone-200">
                <thead className="bg-stone-50/80 text-[10px] font-bold uppercase text-stone-500">
                  <tr>
                    <th className="p-3.5">Biomarker</th>
                    <th className="p-3.5">Pre-Op (Oct 9)</th>
                    <th className="p-3.5">Post-Op (Oct 12)</th>
                    <th className="p-3.5">Reference Range</th>
                    <th className="p-3.5">Trend</th>
                    <th className="p-3.5">Clinical Recovery Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 font-mono text-[11px]">
                  {COMPARISON_DATA.map((item, idx) => (
                    <tr key={idx} className="hover:bg-stone-50/50 transition-colors">
                      <td className="p-3.5 font-sans font-semibold text-stone-900">{item.analyte}</td>
                      <td className="p-3.5 font-semibold text-stone-700">
                        {item.preOpValue} <span className="text-[10px] font-normal text-stone-500">{item.unit}</span>
                      </td>
                      <td className="p-3.5 font-bold text-teal-900">
                        {item.postOpValue} <span className="text-[10px] font-normal text-stone-500">{item.unit}</span>
                      </td>
                      <td className="p-3.5 text-stone-500">{item.refRange}</td>
                      <td className="p-3.5">
                        <span className="font-sans inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <TrendingDown className="w-3 h-3 text-emerald-700" />
                          <span>Normalized</span>
                        </span>
                      </td>
                      <td className="p-3.5 font-sans text-stone-600 leading-relaxed max-w-xs">
                        {item.interpretation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Report Viewer Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Action Bar */}
            <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-700" />
                <span className="font-bold text-xs text-stone-800">
                  Diagnostic Report Viewer · Ref #{selectedReport.sourceDocRef}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-700"
                  title="Print Report"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-600 hover:bg-stone-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Document Content */}
            <div className="p-6 sm:p-8 space-y-5 text-xs text-stone-800 max-h-[80vh] overflow-y-auto">
              {/* Letterhead */}
              <div className="border-b-2 border-stone-900 pb-4 flex items-start justify-between">
                <div>
                  <h2 className="text-base font-black uppercase text-stone-950">
                    {selectedReport.hospital}
                  </h2>
                  <p className="text-stone-600 font-medium">{selectedReport.department}</p>
                  <p className="text-[11px] text-stone-400">Specimen / Modality: {selectedReport.specimenOrModality}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-stone-900 block">{new Date(selectedReport.date).toLocaleDateString()}</span>
                  <span className="text-[11px] font-mono text-stone-500">MRN: {patient.mrn}</span>
                </div>
              </div>

              {/* Title & Patient */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Report Title</span>
                  <span className="font-bold text-stone-900">{selectedReport.title}</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Patient</span>
                  <span className="font-bold text-stone-900">{patient.name} ({patient.age}y / {patient.gender})</span>
                </div>
                <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-bold">Status</span>
                  <span className="font-bold text-teal-800">Verified Final</span>
                </div>
              </div>

              {/* Lab Values Table if Available */}
              {selectedReport.normalRangeDetails && selectedReport.normalRangeDetails.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                    Analyte Laboratory Results & Reference Limits
                  </h4>
                  <div className="border border-stone-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left divide-y divide-stone-200">
                      <thead className="bg-stone-50 text-[10px] font-bold uppercase text-stone-500">
                        <tr>
                          <th className="p-2.5">Test Name</th>
                          <th className="p-2.5">Result</th>
                          <th className="p-2.5">Unit</th>
                          <th className="p-2.5">Reference Range</th>
                          <th className="p-2.5">Flag</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 font-mono text-[11px]">
                        {selectedReport.normalRangeDetails.map((item, idx) => (
                          <tr key={idx} className={item.status !== 'normal' ? 'bg-amber-50/50' : ''}>
                            <td className="p-2.5 font-sans font-medium text-stone-900">{item.test}</td>
                            <td className="p-2.5 font-bold text-stone-950">{item.result}</td>
                            <td className="p-2.5 text-stone-500">{item.unit}</td>
                            <td className="p-2.5 text-stone-600">{item.refRange}</td>
                            <td className="p-2.5">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  item.status === 'normal'
                                    ? 'text-emerald-700 bg-emerald-50'
                                    : 'text-amber-800 bg-amber-100'
                                }`}
                              >
                                {item.status.toUpperCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Findings */}
              <div className="space-y-1">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                  Clinical Findings
                </h4>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 leading-relaxed whitespace-pre-line text-stone-800">
                  {selectedReport.findings}
                </div>
              </div>

              {/* Impression */}
              <div className="space-y-1">
                <h4 className="font-bold text-stone-900 uppercase tracking-wider text-[11px]">
                  Diagnostic Impression
                </h4>
                <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-200 leading-relaxed whitespace-pre-line font-medium text-teal-950">
                  {selectedReport.impression}
                </div>
              </div>

              {/* Signoff Doctor */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500">
                <div>
                  <span className="block font-semibold text-stone-900">{selectedReport.signoffDoctor}</span>
                  <span>Electronically validated via Laboratory Information System</span>
                </div>
                <div className="font-mono text-[10px] text-stone-400">
                  Ref: {selectedReport.sourceDocRef}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
