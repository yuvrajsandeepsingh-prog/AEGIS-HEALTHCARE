import React from 'react';
import { Activity, AlertTriangle, Heart, Thermometer, Wind } from 'lucide-react';
import { ClinicalVitalRecord } from '../../types';
import { formatClinicalTime, formatShortClinicalDate } from '../../utils/clinicalDate';

interface NurseObservationsPanelProps {
  patientName: string;
  vitals: ClinicalVitalRecord[];
}

interface SeriesConfig {
  label: string;
  unit: string;
  color: string;
  values: number[];
  secondaryValues?: number[];
  secondaryColor?: string;
  secondaryLabel?: string;
  domainMin: number;
  domainMax: number;
}

const TrendChartCard: React.FC<{
  title: string;
  latestText: string;
  series: SeriesConfig;
  dates: string[];
}> = ({ title, latestText, series, dates }) => {
  const width = 320;
  const height = 104;
  const padX = 16;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const range = Math.max(1, series.domainMax - series.domainMin);

  const toPoints = (vals: number[]) =>
    vals.map((v, i) => {
      const x = vals.length === 1 ? width / 2 : padX + (i / (vals.length - 1)) * innerW;
      const y = padY + innerH - ((v - series.domainMin) / range) * innerH;
      return { x, y, v };
    });

  const primaryPts = toPoints(series.values);
  const secondaryPts = series.secondaryValues ? toPoints(series.secondaryValues) : [];

  const toPolyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="rounded-2xl border border-[#E2E8ED] bg-white p-4 flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-[#626B73]">{title}</span>
        <span className="text-sm font-semibold text-[#1D1D1F] tabular-nums">{latestText}</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-24 overflow-visible"
        role="img"
        aria-label={`${title} trend chart across ${dates.length} recorded observations`}
      >
        {/* Subtle horizontal guides */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + ratio * innerH;
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#E2E8ED"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        {primaryPts.length > 1 && (
          <polyline
            fill="none"
            stroke={series.color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toPolyline(primaryPts)}
          />
        )}
        {secondaryPts.length > 1 && series.secondaryColor && (
          <polyline
            fill="none"
            stroke={series.secondaryColor}
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={toPolyline(secondaryPts)}
          />
        )}

        {primaryPts.map((pt, idx) => (
          <circle
            key={`p-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r="3.2"
            fill="#FFFFFF"
            stroke={series.color}
            strokeWidth="2"
          >
            <title>{`${dates[idx]}: ${pt.v} ${series.unit}`}</title>
          </circle>
        ))}

        {secondaryPts.map((pt, idx) => (
          <circle
            key={`s-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r="2.8"
            fill="#FFFFFF"
            stroke={series.secondaryColor}
            strokeWidth="2"
          >
            <title>{`${dates[idx]} (${series.secondaryLabel}): ${pt.v} ${series.unit}`}</title>
          </circle>
        ))}
      </svg>

      <div className="flex items-center justify-between text-[11px] text-[#626B73]">
        <span>{dates[0]}</span>
        {dates.length > 1 && <span>{dates[dates.length - 1]}</span>}
      </div>
    </div>
  );
};

export const NurseObservationsPanel: React.FC<NurseObservationsPanelProps> = ({
  patientName,
  vitals
}) => {
  const chronological = [...vitals].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  if (chronological.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#CFD8E0] bg-[#F5F5F7]/50 p-10 text-center">
        <div className="w-11 h-11 rounded-2xl bg-white border border-[#E2E8ED] flex items-center justify-center mx-auto mb-3">
          <Activity className="w-5 h-5 text-[#626B73]" />
        </div>
        <h3 className="text-sm font-semibold text-[#1D1D1F]">No recorded vital observations</h3>
        <p className="text-xs text-[#626B73] max-w-md mx-auto mt-1">
          There are currently no documented vital sign observations on file for {patientName}. Charts and trends will appear once genuine measurements are recorded.
        </p>
      </div>
    );
  }

  const latest = chronological[chronological.length - 1];
  const dates = chronological.map((v) =>
    formatShortClinicalDate(v.date || v.timestamp).replace(/,?\s*\d{4}$/, '')
  );

  const bpValues = chronological.flatMap((v) => [v.systolicBP, v.diastolicBP]);
  const bpMin = Math.floor((Math.min(...bpValues) - 10) / 10) * 10;
  const bpMax = Math.ceil((Math.max(...bpValues) + 10) / 10) * 10;

  const hrValues = chronological.map((v) => v.heartRate);
  const hrMin = Math.max(30, Math.min(...hrValues) - 8);
  const hrMax = Math.max(...hrValues) + 8;

  const tempValues = chronological.map((v) => v.temperature);
  const tempMin = Math.floor((Math.min(...tempValues) - 0.5) * 10) / 10;
  const tempMax = Math.ceil((Math.max(...tempValues) + 0.5) * 10) / 10;

  const spo2Values = chronological.map((v) => v.oxygenSaturation);
  const spo2Min = Math.max(80, Math.min(...spo2Values) - 3);
  const spo2Max = 100;

  const painValues = chronological.map((v) => v.painLevel);

  return (
    <div className="space-y-5">
      {/* Latest Snapshot Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#626B73]">
            <Activity className="w-3.5 h-3.5 text-[#287C73]" />
            Blood Pressure
          </div>
          <p className="text-lg font-semibold text-[#1D1D1F] mt-1 tabular-nums">
            {latest.systolicBP}/{latest.diastolicBP}
          </p>
          <p className="text-[11px] text-[#626B73]">mmHg</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#626B73]">
            <Heart className="w-3.5 h-3.5 text-[#287C73]" />
            Heart Rate
          </div>
          <p className="text-lg font-semibold text-[#1D1D1F] mt-1 tabular-nums">
            {latest.heartRate}
          </p>
          <p className="text-[11px] text-[#626B73]">bpm</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#626B73]">
            <Thermometer className="w-3.5 h-3.5 text-[#287C73]" />
            Temperature
          </div>
          <p className="text-lg font-semibold text-[#1D1D1F] mt-1 tabular-nums">
            {latest.temperature.toFixed(1)}°C
          </p>
          <p className="text-[11px] text-[#626B73]">core/oral</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#626B73]">
            <Wind className="w-3.5 h-3.5 text-[#287C73]" />
            SpO₂
          </div>
          <p className="text-lg font-semibold text-[#1D1D1F] mt-1 tabular-nums">
            {latest.oxygenSaturation}%
          </p>
          <p className="text-[11px] text-[#626B73]">oxygen sat.</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8ED] bg-white p-3.5 col-span-2 sm:col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#626B73]">
            <AlertTriangle className="w-3.5 h-3.5 text-[#287C73]" />
            Pain Score
          </div>
          <p className="text-lg font-semibold text-[#1D1D1F] mt-1 tabular-nums">
            {latest.painLevel}/10
          </p>
          <p className="text-[11px] text-[#626B73]">reported</p>
        </div>
      </div>

      {/* Inline SVG Trend Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        <TrendChartCard
          title="Blood Pressure (Systolic / Diastolic)"
          latestText={`${latest.systolicBP}/${latest.diastolicBP} mmHg`}
          dates={dates}
          series={{
            label: 'Systolic',
            unit: 'mmHg',
            color: '#287C73',
            values: chronological.map((v) => v.systolicBP),
            secondaryLabel: 'Diastolic',
            secondaryColor: '#6C8FA3',
            secondaryValues: chronological.map((v) => v.diastolicBP),
            domainMin: bpMin,
            domainMax: bpMax
          }}
        />
        <TrendChartCard
          title="Heart Rate"
          latestText={`${latest.heartRate} bpm`}
          dates={dates}
          series={{
            label: 'Heart Rate',
            unit: 'bpm',
            color: '#287C73',
            values: hrValues,
            domainMin: hrMin,
            domainMax: hrMax
          }}
        />
        <TrendChartCard
          title="Temperature"
          latestText={`${latest.temperature.toFixed(1)} °C`}
          dates={dates}
          series={{
            label: 'Temp',
            unit: '°C',
            color: '#287C73',
            values: tempValues,
            domainMin: tempMin,
            domainMax: tempMax
          }}
        />
        <TrendChartCard
          title="Oxygen Saturation (SpO₂)"
          latestText={`${latest.oxygenSaturation}%`}
          dates={dates}
          series={{
            label: 'SpO₂',
            unit: '%',
            color: '#287C73',
            values: spo2Values,
            domainMin: spo2Min,
            domainMax: spo2Max
          }}
        />
        <TrendChartCard
          title="Pain Score"
          latestText={`${latest.painLevel} / 10`}
          dates={dates}
          series={{
            label: 'Pain',
            unit: '/10',
            color: '#C27803',
            values: painValues,
            domainMin: 0,
            domainMax: 10
          }}
        />
      </div>

      {/* Recorded Observations Table */}
      <div className="rounded-2xl border border-[#E2E8ED] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E2E8ED] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1D1D1F]">Recorded Measurements</h3>
          <span className="text-xs text-[#626B73]">
            {chronological.length} {chronological.length === 1 ? 'entry' : 'entries'} on file
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F5F7] text-[#626B73] border-b border-[#E2E8ED]">
              <tr>
                <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Date & Time</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Temp</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">BP</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">HR</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">SpO₂</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Pain</th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Source</th>
                <th className="px-4 py-2.5 font-semibold min-w-[200px]">Clinical Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8ED]">
              {[...chronological].reverse().map((v) => (
                <tr key={v.id} className="hover:bg-[#F5F5F7]/50">
                  <td className="px-4 py-3 whitespace-nowrap text-[#1D1D1F]">
                    <div className="font-medium">{formatShortClinicalDate(v.date || v.timestamp)}</div>
                    <div className="text-[11px] text-[#626B73]">{formatClinicalTime(v.time || v.timestamp)}</div>
                  </td>
                  <td className="px-3 py-3 tabular-nums text-[#1D1D1F]">{v.temperature.toFixed(1)}°C</td>
                  <td className="px-3 py-3 tabular-nums text-[#1D1D1F]">
                    {v.systolicBP}/{v.diastolicBP}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-[#1D1D1F]">{v.heartRate} bpm</td>
                  <td className="px-3 py-3 tabular-nums text-[#1D1D1F]">{v.oxygenSaturation}%</td>
                  <td className="px-3 py-3 tabular-nums text-[#1D1D1F]">{v.painLevel}/10</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="font-medium text-[#1D1D1F]">{v.recordedBy.name}</div>
                    <div className="text-[11px] text-[#626B73]">{v.recordedBy.role}</div>
                  </td>
                  <td className="px-4 py-3 text-[#626B73] leading-relaxed">
                    {v.isConcerning && (
                      <span className="inline-flex items-center gap-1 text-rose-700 font-semibold mr-1.5">
                        <AlertTriangle className="w-3 h-3" />
                        Flagged:
                      </span>
                    )}
                    {v.clinicalNotes || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
