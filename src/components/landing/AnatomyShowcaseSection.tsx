import React, { Suspense, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Box, Eye, Layers, Sparkles } from 'lucide-react';
import anatomyPreviewImg from '../../assets/images/anatomy_body_preview_1797838399341.jpg';
import { useReducedMotionPreference } from '../common/MotionPrimitives';

const LazyHolographicBioCanvas = React.lazy(() =>
  import('../auth/HolographicBioCanvas').then((mod) => ({
    default: mod.HolographicBioCanvas
  }))
);

interface AnatomyShowcaseSectionProps {
  onExploreBodyMap: () => void;
}

interface AnatomyHotspot {
  id: string;
  label: string;
  system: string;
  topClass: string;
  leftClass: string;
  summary: string;
  linkedRecord: string;
}

const HOTSPOTS: AnatomyHotspot[] = [
  {
    id: 'heart',
    label: 'Cardiovascular · Heart',
    system: 'Cardiac Monitoring',
    topClass: 'top-[32%]',
    leftClass: 'left-[53%]',
    summary:
      'Links resting pulse, blood pressure history, and active cardiac prescriptions directly to a clear anatomical marker.',
    linkedRecord: 'Demo link · Sample BP log & cardiac medications'
  },
  {
    id: 'lungs',
    label: 'Respiratory · Lungs',
    system: 'Pulmonary Notes',
    topClass: 'top-[28%]',
    leftClass: 'left-[41%]',
    summary:
      'Organizes respiratory observation notes, oxygen saturation snapshots, and breathing-related follow-up guidance.',
    linkedRecord: 'Demo link · Follow-up note & observation chart'
  },
  {
    id: 'abdomen',
    label: 'Recovery Site · Abdomen',
    system: 'Post-Procedure Check',
    topClass: 'top-[52%]',
    leftClass: 'left-[50%]',
    summary:
      'Helps patients understand care instructions and log self-reported comfort or incision check reminders between visits.',
    linkedRecord: 'Demo link · Recovery timeline & nurse check-in'
  }
];

function checkWebGlAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export const AnatomyShowcaseSection: React.FC<AnatomyShowcaseSectionProps> = ({
  onExploreBodyMap
}) => {
  const isReduced = useReducedMotionPreference();
  const [selectedId, setSelectedId] = useState<string>('heart');
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const [showInteractive3d, setShowInteractive3d] = useState(false);

  const webglSupported = useMemo(() => checkWebGlAvailable(), []);
  const activeHotspot = HOTSPOTS.find((h) => h.id === selectedId) ?? HOTSPOTS[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isReduced || showInteractive3d) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 9 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <section
      id="anatomy-showcase"
      className="relative bg-[#F5F5F7] border-b border-[#E2E8ED] py-20 sm:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Interactive Anatomy Visual */}
          <div className="lg:col-span-6">
            <div
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
              className="relative mx-auto max-w-[440px] rounded-[30px] bg-[#FFFFFF] border border-[#E2E8ED] p-3 shadow-[0_30px_70px_-30px_rgba(29,29,31,0.18)]"
              style={{ perspective: '1100px' }}
            >
              <motion.div
                animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                className="relative rounded-[22px] overflow-hidden bg-gradient-to-b from-[#E7F2EE] to-[#F5F5F7] aspect-[3/4]"
              >
                {showInteractive3d && webglSupported ? (
                  <Suspense
                    fallback={
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E7F2EE]">
                        <Box className="w-8 h-8 text-[#287C73] mb-2 animate-pulse" />
                        <p className="text-xs font-semibold text-[#1D1D1F]">
                          Loading interactive 3D preview…
                        </p>
                      </div>
                    }
                  >
                    <LazyHolographicBioCanvas
                      className="w-full h-full"
                      reducedMotion={isReduced}
                    />
                  </Suspense>
                ) : !imgFailed ? (
                  <>
                    <img
                      src={anatomyPreviewImg}
                      alt="Clean frosted-glass anatomical torso illustration showing subtle teal clinical highlight zones"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                    {/* Interactive Hotspot Markers */}
                    {HOTSPOTS.map((spot) => {
                      const isActive = spot.id === selectedId;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setSelectedId(spot.id)}
                          aria-label={`Inspect ${spot.label}`}
                          aria-pressed={isActive}
                          className={`absolute ${spot.topClass} ${spot.leftClass} -translate-x-1/2 -translate-y-1/2 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#287C73] rounded-full`}
                        >
                          <span
                            className={`flex items-center justify-center rounded-full border-2 transition-all ${
                              isActive
                                ? 'w-9 h-9 bg-[#287C73] border-white text-white shadow-[0_0_0_6px_rgba(40,124,115,0.22)]'
                                : 'w-6 h-6 bg-[#FFFFFF]/95 border-[#287C73] text-[#287C73] hover:scale-110'
                            }`}
                          >
                            <span
                              className={`rounded-full ${
                                isActive ? 'w-2 h-2 bg-white' : 'w-1.5 h-1.5 bg-[#287C73]'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#E7F2EE] to-[#D5E8DF]">
                    <Layers className="w-10 h-10 text-[#287C73] mb-3" />
                    <p className="text-sm font-bold text-[#1D1D1F]">
                      Interactive Anatomy Preview
                    </p>
                    <p className="text-xs text-[#586169] mt-1 max-w-xs">
                      Select an anatomical system to explore how linked records appear inside the
                      Patient Portal.
                    </p>
                  </div>
                )}

                {/* Subtle Bottom Overlay Bar */}
                <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-[#FFFFFF]/92 backdrop-blur-md border border-[#E2E8ED] px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#1D1D1F] truncate">
                    {showInteractive3d ? 'Interactive WebGL Preview' : activeHotspot.label}
                  </span>
                  {webglSupported && (
                    <button
                      type="button"
                      onClick={() => setShowInteractive3d((prev) => !prev)}
                      className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-[#287C73] hover:text-[#1F655D] cursor-pointer"
                    >
                      {showInteractive3d ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Static map</span>
                        </>
                      ) : (
                        <>
                          <Box className="w-3.5 h-3.5" />
                          <span>Load 3D</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Editorial Explanation & Region Switcher */}
          <div className="lg:col-span-6 space-y-7 text-left">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#287C73]">
                Spatial Health Understanding
              </p>
              <h2 className="text-3xl sm:text-[42px] font-extrabold tracking-[-0.025em] text-[#1D1D1F] leading-[1.08] [text-wrap:balance]">
                Visual records people can actually understand.
              </h2>
              <p className="text-[15.5px] text-[#586169] leading-[1.65] max-w-[54ch]">
                Medical charts are often difficult to scan during recovery. Inside the Patient
                Portal, the interactive 3D body map anchors medications, observations, and recovery
                notes to clear anatomical regions.
              </p>
            </div>

            {/* Region Switcher List */}
            <div className="space-y-2.5">
              {HOTSPOTS.map((spot) => {
                const isActive = spot.id === selectedId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      setShowInteractive3d(false);
                      setSelectedId(spot.id);
                    }}
                    className={`w-full rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#FFFFFF] border-[#287C73]/45 shadow-[0_14px_34px_-22px_rgba(40,124,115,0.32)]'
                        : 'bg-[#FFFFFF]/65 border-[#E2E8ED] hover:bg-[#FFFFFF]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[14px] font-bold text-[#1D1D1F]">{spot.label}</p>
                      <span className="text-[11px] font-semibold text-[#287C73]">
                        {spot.system}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] text-[#586169] leading-relaxed">
                      {spot.summary}
                    </p>
                    {isActive && (
                      <p className="mt-2 text-[11.5px] font-medium text-[#1F655D] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>{spot.linkedRecord}</span>
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onExploreBodyMap}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#287C73] hover:bg-[#1F655D] text-white text-sm font-semibold shadow-[0_12px_26px_-10px_rgba(40,124,115,0.45)] transition-all cursor-pointer"
              >
                <span>Explore Body Map</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#586169]">
                Opens the interactive Patient Portal demo · Lightweight preview loads 3D on demand
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
