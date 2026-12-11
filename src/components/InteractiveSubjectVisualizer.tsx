import React, { useState } from 'react';
import { Subject } from '../types';
import { sounds } from '../data/initialData';
import {
  Play,
  Pause,
  Sparkles,
  Compass,
  Atom,
  Dna,
  Activity,
  Scale,
} from 'lucide-react';

interface InteractiveSubjectVisualizerProps {
  subject: Subject;
}

const BIOLOGY_ORGANELLES = [
  {
    id: 'mitochondria',
    name: 'Mitochondria',
    badge: 'Powerhouse · 70S + Circular DNA',
    color: '#059669',
    summary:
      'Double-membrane organelle; inner membrane folds into Cristae to maximize surface area for oxidative phosphorylation (ATP synthesis). Semi-autonomous with its own circular DNA and 70S ribosomes.',
    examTrap:
      'NDA Trap: Mitochondria have 70S ribosomes (like prokaryotes), NOT 80S like the rest of the eukaryotic cytoplasm!',
  },
  {
    id: 'chloroplast',
    name: 'Chloroplast (Plastid)',
    badge: 'Grana (Light Rxn) · Stroma (Dark Rxn)',
    color: '#10B981',
    summary:
      'Contains chlorophyll-a/b inside thylakoid stacks (Grana) where light reaction splits H₂O to O₂. Dark reaction (Calvin cycle) fixes CO₂ into glucose inside the Stroma.',
    examTrap:
      'NDA Trap: Oxygen released during photosynthesis comes from photolysis of Water (H₂O), NOT from CO₂.',
  },
  {
    id: 'nucleus',
    name: 'Nucleus & Chromatin',
    badge: 'Double Nuclear Envelope · Histones',
    color: '#6D28D9',
    summary:
      'Discovered by Robert Brown (1831). Houses linear DNA wrapped around Histone proteins. The Nucleolus inside synthesizes rRNA and assembles ribosomal subunits.',
    examTrap:
      'NDA Trap: Mature mammalian RBCs and plant Sieve Tube cells lack a nucleus at maturity to maximize transport space.',
  },
  {
    id: 'ribosome',
    name: 'Ribosomes (80S / 70S)',
    badge: 'Membrane-less · Protein Factory',
    color: '#0284C7',
    summary:
      'Discovered by George Palade. The ONLY organelle without a lipid membrane, present in both prokaryotes (70S) and eukaryotes (80S). Translates mRNA into polypeptide chains.',
    examTrap:
      'NDA Trap: Because ribosomes have no membrane, they are found in both Bacteria and Human cells.',
  },
  {
    id: 'lysosome',
    name: 'Lysosome',
    badge: 'Hydrolytic Enzymes (pH 4.5–5.0)',
    color: '#DC2626',
    summary:
      'Single-membrane vesicle packed with acid hydrolases formed by the Golgi apparatus. Digests worn-out organelles (autophagy); ruptures when a cell is irredeemably damaged ("Suicidal Bag").',
    examTrap:
      'NDA Trap: Lysosomal enzymes are synthesized by Rough ER and packaged/modified by the Golgi Apparatus.',
  },
];

const MITOSIS_STAGES = [
  {
    stage: 'Prophase',
    chromosomes: '2n = 46 (Condensing)',
    description:
      'Chromatin condenses into visible sister chromatids joined at the centromere. Nuclear envelope disintegrates and mitotic spindle fibers begin radiating from centrosomes.',
    keyFact: 'In Meiosis Prophase-I (Pachytene), Crossing Over occurs at Chiasmata.',
  },
  {
    stage: 'Metaphase',
    chromosomes: 'Equatorial Plate Alignment',
    description:
      'Spindle fibers attach to kinetochores. All chromosomes align along the central Metaphase Plate. Best stage to count and study chromosome morphology under a microscope.',
    keyFact: 'NDA PYQ: Which stage is best for observing chromosome shape and size? → Metaphase.',
  },
  {
    stage: 'Anaphase',
    chromosomes: 'Centromere Splits · Poles Pull',
    description:
      'Centromeres split and sister chromatids are pulled rapidly toward opposite poles by shortening kinetochore microtubules. Chromosome shape appears V, L, J, or I.',
    keyFact: 'NDA PYQ: Centromere division and chromatid separation happen strictly in Anaphase.',
  },
  {
    stage: 'Telophase & Cytokinesis',
    chromosomes: '2 Identical Diploid Cells (2n)',
    description:
      'Nuclear membranes reform around each daughter set. Plant cells divide via a centrifugal Cell Plate (Phragmoplast); animal cells divide via a centripetal Cleavage Furrow.',
    keyFact: 'Mitosis = Equational division (2n → 2n); Meiosis = Reductional division (2n → n).',
  },
];

export const InteractiveSubjectVisualizer: React.FC<InteractiveSubjectVisualizerProps> = ({
  subject,
}) => {
  // Biology states
  const [bioMode, setBioMode] = useState<'organelles' | 'mitosis'>('organelles');
  const [selectedOrganelleId, setSelectedOrganelleId] = useState<string>('mitochondria');
  const [mitosisStep, setMitosisStep] = useState<number>(1);
  const [isBioPlaying, setIsBioPlaying] = useState<boolean>(true);

  // Physics states
  const [lensObjectDist, setLensObjectDist] = useState<number>(36); // focal length f = 18
  const [projAngle, setProjAngle] = useState<number>(45);

  // Chemistry states
  const [phValue, setPhValue] = useState<number>(7.4);
  const [redoxActive, setRedoxActive] = useState<boolean>(true);

  // Math states
  const [thetaDeg, setThetaDeg] = useState<number>(45);

  // History / Geography states
  const [selectedArticleIdx, setSelectedArticleIdx] = useState<number>(0);

  const selectedOrganelle =
    BIOLOGY_ORGANELLES.find((o) => o.id === selectedOrganelleId) || BIOLOGY_ORGANELLES[0];

  // Physics Optics calculations (f = +18 cm convex lens)
  const focalLength = 18;
  const invV = 1 / focalLength - 1 / lensObjectDist;
  const imageDist = Math.abs(invV) < 0.001 ? 999 : +(1 / invV).toFixed(1);
  const magnification = +(imageDist / -lensObjectDist).toFixed(2);
  const rangeMeters = Math.round((40 * 40 * Math.sin((2 * projAngle * Math.PI) / 180)) / 9.8);

  // Math unit circle calculations
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const sinVal = Math.sin(thetaRad);
  const cosVal = Math.cos(thetaRad);
  const quadrantLabel =
    thetaDeg <= 90
      ? 'Quadrant I · All Positive (A)'
      : thetaDeg <= 180
      ? 'Quadrant II · Sine & Cosec Positive (S)'
      : thetaDeg <= 270
      ? 'Quadrant III · Tan & Cot Positive (T)'
      : 'Quadrant IV · Cos & Sec Positive (C)';

  return (
    <div
      key={subject}
      data-testid={`interactive-visualizer-${subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
      className="rounded-[24px] bg-gradient-to-br from-[#13111C] via-[#191625] to-[#1E1A2E] text-white border border-[#342D4B] p-4 sm:p-6 shadow-[0_12px_34px_rgba(19,17,28,0.18)] overflow-hidden animate-fade-in"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#28C8E8]">
            {subject === 'Biology' ? (
              <Dna className="w-4 h-4 text-emerald-400" />
            ) : subject === 'Physics' ? (
              <Atom className="w-4 h-4 text-sky-400" />
            ) : subject === 'Chemistry' ? (
              <Sparkles className="w-4 h-4 text-violet-400" />
            ) : subject === 'Mathematics' ? (
              <Activity className="w-4 h-4 text-pink-400" />
            ) : subject === 'History & Polity' ? (
              <Scale className="w-4 h-4 text-amber-400" />
            ) : (
              <Compass className="w-4 h-4 text-cyan-400" />
            )}
          </div>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#28C8E8] font-semibold">
              INTERACTIVE CONCEPT LAB · {subject.toUpperCase()} VISUALIZER
            </div>
            <h3 className="font-serif font-bold text-base sm:text-lg text-white leading-snug">
              {subject === 'Biology' &&
                'Live Eukaryotic Cell Organelles & Mitosis Chromosome Stage Simulator'}
              {subject === 'Physics' &&
                'Interactive Ray Optics Bench & Projectile Trajectory Simulator'}
              {subject === 'Chemistry' &&
                'Live Redox Electron Transfer (OIL RIG) & pH Ion Equilibrium Lab'}
              {subject === 'Mathematics' &&
                'Interactive Unit Circle, ASTC Quadrant Vector & Sine Wave Tracer'}
              {subject === 'History & Polity' &&
                'Interactive Constitutional Rights & Emergency Safeguards Matrix'}
              {(subject === 'Geography & Current Affairs' ||
                subject === 'English' ||
                subject === 'General Science') &&
                `Interactive ${subject} Concept Map & Visual Memory Model`}
            </h3>
          </div>
        </div>

        {subject === 'Biology' && (
          <div className="inline-flex items-center rounded-xl bg-white/10 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setBioMode('organelles');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                bioMode === 'organelles'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              1. Cell Organelles
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setBioMode('mitosis');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                bioMode === 'mitosis'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              2. Mitosis Stages
            </button>
          </div>
        )}
      </div>

      {/* SUBJECT-SPECIFIC INTERACTIVE STAGE */}
      <div className="mt-5">
        {subject === 'Biology' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left 7 Cols: Animated Biological SVG Stage */}
            <div className="lg:col-span-7 rounded-2xl bg-[#0D131A] border border-emerald-500/25 p-4 flex flex-col justify-between relative overflow-hidden">
              {bioMode === 'organelles' ? (
                <>
                  <div className="flex items-center justify-between text-[11px] font-mono text-emerald-300 mb-2">
                    <span>CLICK ANY ORGANELLE NODE TO INSPECT ULTRASTRUCTURE</span>
                    <button
                      type="button"
                      onClick={() => setIsBioPlaying(!isBioPlaying)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-white flex items-center gap-1 text-[10px]"
                    >
                      {isBioPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                      <span>{isBioPlaying ? 'Pause Pulse' : 'Play Pulse'}</span>
                    </button>
                  </div>

                  <svg
                    viewBox="0 0 450 245"
                    className="w-full h-[215px] sm:h-[235px] select-none"
                    role="img"
                    aria-label="Interactive Eukaryotic Cell Diagram"
                  >
                    <defs>
                      <radialGradient id="cellCytoplasm" cx="50%" cy="50%" r="55%">
                        <stop offset="0%" stopColor="#064E3B" stopOpacity="0.55" />
                        <stop offset="75%" stopColor="#022C22" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
                      </radialGradient>
                    </defs>

                    {/* Outer Plasma Membrane & Cell Wall */}
                    <rect
                      x="25"
                      y="16"
                      width="400"
                      height="212"
                      rx="68"
                      fill="url(#cellCytoplasm)"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeDasharray="8 4"
                    />
                    <rect
                      x="34"
                      y="24"
                      width="382"
                      height="196"
                      rx="60"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="1.5"
                      opacity="0.65"
                    />

                    {/* Native SVG Animated Cytoplasmic ATP Particles */}
                    {isBioPlaying &&
                      [0, 1, 2, 3, 4].map((idx) => (
                        <circle
                          key={idx}
                          cx={95 + idx * 62}
                          cy={65 + (idx % 2) * 90}
                          r="3.2"
                          fill="#6EE7B7"
                          className="animate-ping"
                          style={{ animationDuration: `${2.4 + idx * 0.5}s` }}
                        />
                      ))}

                    {/* Mitochondria Graphic */}
                    <g
                      onClick={() => {
                        sounds.playClick();
                        setSelectedOrganelleId('mitochondria');
                      }}
                      className="cursor-pointer"
                    >
                      <ellipse
                        cx="155"
                        cy="95"
                        rx="36"
                        ry="20"
                        fill="#065F46"
                        stroke={selectedOrganelleId === 'mitochondria' ? '#FBBF24' : '#34D399'}
                        strokeWidth={selectedOrganelleId === 'mitochondria' ? '3' : '1.8'}
                      />
                      <path
                        d="M128 95 Q138 82 145 95 T162 95 T180 95"
                        fill="none"
                        stroke="#A7F3D0"
                        strokeWidth="2"
                      />
                      <text
                        x="155"
                        y="67"
                        textAnchor="middle"
                        fill="#A7F3D0"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        Mitochondria (ATP)
                      </text>
                    </g>

                    {/* Chloroplast Graphic */}
                    <g
                      onClick={() => {
                        sounds.playClick();
                        setSelectedOrganelleId('chloroplast');
                      }}
                      className="cursor-pointer"
                    >
                      <ellipse
                        cx="295"
                        cy="85"
                        rx="38"
                        ry="21"
                        fill="#047857"
                        stroke={selectedOrganelleId === 'chloroplast' ? '#FBBF24' : '#6EE7B7'}
                        strokeWidth={selectedOrganelleId === 'chloroplast' ? '3' : '1.8'}
                      />
                      <rect x="275" y="76" width="12" height="18" rx="3" fill="#34D399" />
                      <rect x="292" y="74" width="12" height="20" rx="3" fill="#34D399" />
                      <rect x="309" y="77" width="10" height="16" rx="3" fill="#34D399" />
                      <text
                        x="295"
                        y="56"
                        textAnchor="middle"
                        fill="#6EE7B7"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        Chloroplast (Grana)
                      </text>
                    </g>

                    {/* Central Nucleus */}
                    <g
                      onClick={() => {
                        sounds.playClick();
                        setSelectedOrganelleId('nucleus');
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="225"
                        cy="135"
                        r="34"
                        fill="#311068"
                        stroke={selectedOrganelleId === 'nucleus' ? '#FBBF24' : '#C4B5FD'}
                        strokeWidth={selectedOrganelleId === 'nucleus' ? '3.2' : '2'}
                      />
                      <circle cx="225" cy="135" r="13" fill="#7C3AED" />
                      <path
                        d="M206 125 C215 115, 235 145, 242 128"
                        stroke="#DDD6FE"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <text
                        x="225"
                        y="184"
                        textAnchor="middle"
                        fill="#DDD6FE"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        Nucleus (DNA)
                      </text>
                    </g>

                    {/* Ribosomes Cluster */}
                    <g
                      onClick={() => {
                        sounds.playClick();
                        setSelectedOrganelleId('ribosome');
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="135"
                        cy="165"
                        r="18"
                        fill="#0C4A6E"
                        stroke={selectedOrganelleId === 'ribosome' ? '#FBBF24' : '#38BDF8'}
                        strokeWidth={selectedOrganelleId === 'ribosome' ? '3' : '1.8'}
                      />
                      <circle cx="130" cy="162" r="3.5" fill="#7DD3FC" />
                      <circle cx="140" cy="168" r="3.5" fill="#7DD3FC" />
                      <circle cx="136" cy="158" r="3" fill="#BAE6FD" />
                      <text
                        x="135"
                        y="196"
                        textAnchor="middle"
                        fill="#7DD3FC"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        Ribosomes (80S/70S)
                      </text>
                    </g>

                    {/* Lysosome */}
                    <g
                      onClick={() => {
                        sounds.playClick();
                        setSelectedOrganelleId('lysosome');
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="310"
                        cy="165"
                        r="19"
                        fill="#7F1D1D"
                        stroke={selectedOrganelleId === 'lysosome' ? '#FBBF24' : '#FCA5A5'}
                        strokeWidth={selectedOrganelleId === 'lysosome' ? '3' : '1.8'}
                      />
                      <circle cx="305" cy="161" r="2.5" fill="#FECACA" />
                      <circle cx="315" cy="168" r="2.5" fill="#FECACA" />
                      <circle cx="312" cy="159" r="2.5" fill="#FCA5A5" />
                      <text
                        x="310"
                        y="196"
                        textAnchor="middle"
                        fill="#FCA5A5"
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        Lysosome (pH 4.8)
                      </text>
                    </g>
                  </svg>
                </>
              ) : (
                /* Mitosis Interactive Stage Animator */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono text-emerald-300">
                      STAGE {mitosisStep + 1} OF 4 · {MITOSIS_STAGES[mitosisStep].stage.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {MITOSIS_STAGES.map((st, idx) => (
                        <button
                          key={st.stage}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setMitosisStep(idx);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                            mitosisStep === idx
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-white/10 text-slate-300 hover:text-white'
                          }`}
                        >
                          {idx + 1}. {st.stage.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <svg viewBox="0 0 420 185" className="w-full h-[180px]">
                    <circle cx="55" cy="92" r="8" fill="#38BDF8" />
                    <circle cx="365" cy="92" r="8" fill="#38BDF8" />
                    <line
                      x1="210"
                      y1="20"
                      x2="210"
                      y2="165"
                      stroke="#475569"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M55 92 Q210 35 365 92 M55 92 Q210 92 365 92 M55 92 Q210 149 365 92"
                      stroke="#38BDF8"
                      strokeOpacity="0.35"
                      strokeWidth="1.5"
                      fill="none"
                    />
                    {[0, 1, 2].map((chrIdx) => {
                      const yPos = 52 + chrIdx * 40;
                      const leftX =
                        mitosisStep === 0
                          ? 185 + (chrIdx % 2) * 20
                          : mitosisStep === 1
                          ? 204
                          : mitosisStep === 2
                          ? 125
                          : 95;
                      const rightX =
                        mitosisStep === 0
                          ? 195 + (chrIdx % 2) * 20
                          : mitosisStep === 1
                          ? 216
                          : mitosisStep === 2
                          ? 295
                          : 325;
                      return (
                        <g key={chrIdx}>
                          <rect
                            x={leftX}
                            y={yPos - 10}
                            width="8"
                            height="20"
                            rx="4"
                            fill="#34D399"
                            className="transition-all duration-300"
                          />
                          <rect
                            x={rightX}
                            y={yPos - 10}
                            width="8"
                            height="20"
                            rx="4"
                            fill="#F472B6"
                            className="transition-all duration-300"
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>

            {/* Right 5 Cols: Organelle / Mitosis Inspector Card */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 space-y-4">
              {bioMode === 'organelles' ? (
                <>
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {BIOLOGY_ORGANELLES.map((org) => (
                        <button
                          key={org.id}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setSelectedOrganelleId(org.id);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                            selectedOrganelleId === org.id
                              ? 'bg-emerald-400 text-slate-950 font-bold'
                              : 'bg-white/10 text-slate-300 hover:bg-white/15'
                          }`}
                        >
                          {org.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>

                    <div className="pt-2">
                      <div className="text-[11px] font-mono text-emerald-300 font-semibold">
                        {selectedOrganelle.badge}
                      </div>
                      <h4 className="font-serif font-bold text-lg text-white mt-0.5">
                        {selectedOrganelle.name}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed mt-1.5">
                        {selectedOrganelle.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs text-amber-200 leading-relaxed">
                    <strong className="text-amber-300 font-mono uppercase block text-[10px] mb-0.5">
                      High-Frequency UPSC NDA Question Alert
                    </strong>
                    {selectedOrganelle.examTrap}
                  </div>
                </>
              ) : (
                <div className="space-y-3 flex flex-col justify-between h-full">
                  <div>
                    <div className="text-[11px] font-mono text-emerald-300 font-semibold">
                      {MITOSIS_STAGES[mitosisStep].chromosomes}
                    </div>
                    <h4 className="font-serif font-bold text-lg text-white mt-0.5">
                      {MITOSIS_STAGES[mitosisStep].stage}
                    </h4>
                    <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed mt-1.5">
                      {MITOSIS_STAGES[mitosisStep].description}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200">
                    {MITOSIS_STAGES[mitosisStep].keyFact}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {subject === 'Physics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-[#0B1320] border border-sky-500/25 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-mono text-sky-300 mb-2">
                <span>CONVEX LENS RAY BENCH (f = +18 cm) · 1/f = 1/v - 1/u</span>
                <span className="text-amber-300 font-bold tabular-nums">
                  u = -{lensObjectDist}cm · v = +{imageDist}cm · m = {magnification}x
                </span>
              </div>

              <svg viewBox="0 0 440 190" className="w-full h-[185px]">
                <line x1="20" y1="95" x2="420" y2="95" stroke="#475569" strokeWidth="1.5" />
                <path
                  d="M220 25 C236 65, 236 125, 220 165 C204 125, 204 65, 220 25 Z"
                  fill="#38BDF8"
                  fillOpacity="0.22"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                <circle cx="150" cy="95" r="4" fill="#FBBF24" />
                <text x="150" y="112" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="monospace">
                  F₁
                </text>
                <circle cx="290" cy="95" r="4" fill="#FBBF24" />
                <text x="290" y="112" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="monospace">
                  F₂
                </text>

                {(() => {
                  const objX = Math.max(35, 220 - lensObjectDist * 3.5);
                  const imgX = Math.min(405, 220 + Math.min(55, Math.max(22, imageDist)) * 3.1);
                  const imgH = Math.min(60, Math.max(15, Math.abs(magnification) * 36));
                  return (
                    <>
                      <line x1={objX} y1="95" x2={objX} y2="55" stroke="#34D399" strokeWidth="3" />
                      <polygon points={`${objX},50 ${objX - 5},60 ${objX + 5},60`} fill="#34D399" />
                      <line x1={objX} y1="55" x2="220" y2="55" stroke="#38BDF8" strokeWidth="2" />
                      <line
                        x1="220"
                        y1="55"
                        x2={imgX}
                        y2={95 + imgH}
                        stroke="#38BDF8"
                        strokeWidth="2"
                      />
                      <line
                        x1={objX}
                        y1="55"
                        x2={imgX}
                        y2={95 + imgH}
                        stroke="#F472B6"
                        strokeWidth="2"
                        strokeDasharray="4 2"
                      />
                      <line
                        x1={imgX}
                        y1="95"
                        x2={imgX}
                        y2={95 + imgH}
                        stroke="#FBBF24"
                        strokeWidth="3"
                      />
                    </>
                  );
                })()}
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-mono text-sky-200 mb-1">
                    <span>Object Distance (u):</span>
                    <span className="font-bold">-{lensObjectDist} cm (f = +18 cm)</span>
                  </div>
                  <input
                    type="range"
                    min={24}
                    max={54}
                    value={lensObjectDist}
                    onChange={(e) => setLensObjectDist(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-mono text-emerald-200 mb-1">
                    <span>Projectile Launch Angle (θ):</span>
                    <span className="font-bold">
                      {projAngle}° → Range R = {rangeMeters} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={75}
                    value={projAngle}
                    onChange={(e) => setProjAngle(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </label>
              </div>

              <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-xs text-sky-100 leading-relaxed">
                <strong className="text-sky-300 font-mono uppercase block text-[10px] mb-0.5">
                  Live Physics Insight
                </strong>
                {lensObjectDist === 36
                  ? 'At u = 2F (36 cm), image forms at 2F2 (36 cm) with exact same size (m = -1.0).'
                  : lensObjectDist > 36
                  ? 'Object beyond 2F: Image forms between F2 and 2F2, diminished and real/inverted.'
                  : 'Object between F and 2F: Image forms beyond 2F2, magnified and real/inverted.'}{' '}
                Max horizontal projectile range occurs at θ = 45°.
              </div>
            </div>
          </div>
        )}

        {subject === 'Chemistry' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-[#141026] border border-violet-500/25 p-4 flex flex-col justify-between space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-violet-300">
                <span>REDOX ELECTRON TRANSFER · Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)</span>
                <button
                  type="button"
                  onClick={() => setRedoxActive(!redoxActive)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10px]"
                >
                  {redoxActive ? 'Flow Active' : 'Paused'}
                </button>
              </div>

              <svg viewBox="0 0 430 165" className="w-full h-[160px]">
                <rect x="55" y="30" width="95" height="105" rx="14" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
                <text x="102" y="65" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="bold">
                  Zn (0 → +2)
                </text>
                <text x="102" y="85" textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="monospace">
                  OXIDATION (OIL)
                </text>
                <text x="102" y="104" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="monospace">
                  Reducing Agent
                </text>

                <rect x="280" y="30" width="95" height="105" rx="14" fill="#7C2D12" stroke="#F97316" strokeWidth="2" />
                <text x="327" y="65" textAnchor="middle" fill="#FFEDD5" fontSize="13" fontWeight="bold">
                  Cu²⁺ (+2 → 0)
                </text>
                <text x="327" y="85" textAnchor="middle" fill="#FBBF24" fontSize="10" fontFamily="monospace">
                  REDUCTION (RIG)
                </text>
                <text x="327" y="104" textAnchor="middle" fill="#FED7AA" fontSize="9.5" fontFamily="monospace">
                  Oxidizing Agent
                </text>

                <path d="M150 65 Q215 25 280 65" stroke="#A78BFA" strokeWidth="2.5" fill="none" strokeDasharray="5 3" />
                {redoxActive && (
                  <>
                    <circle cx="185" cy="48" r="5" fill="#FDE047" className="animate-ping" />
                    <circle cx="245" cy="48" r="5" fill="#FDE047" />
                  </>
                )}
                <text x="215" y="34" textAnchor="middle" fill="#FDE047" fontSize="10" fontFamily="monospace" fontWeight="bold">
                  2e⁻ Transfer →
                </text>
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between text-xs font-mono text-violet-200 mb-1.5">
                  <span>Interactive pH Scale Explorer:</span>
                  <span className="font-bold text-amber-300 tabular-nums">pH = {phValue.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={14}
                  step={0.2}
                  value={phValue}
                  onChange={(e) => setPhValue(Number(e.target.value))}
                  className="w-full accent-violet-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span>1.0 Gastric Acid</span>
                  <span>7.4 Human Blood</span>
                  <span>10.5 Milk of Magnesia</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-violet-500/15 border border-violet-400/30 text-xs text-violet-100 leading-relaxed">
                <strong className="text-violet-300 font-mono uppercase block text-[10px] mb-0.5">
                  pH = {phValue.toFixed(1)} ·{' '}
                  {phValue < 6.8
                    ? 'Acidic Medium (High H⁺)'
                    : phValue <= 7.6
                    ? 'Neutral / Physiological Blood Buffer (7.35–7.45)'
                    : 'Basic / Alkaline Medium (High OH⁻)'}
                </strong>
                {phValue < 5.5
                  ? 'NDA Fact: Tooth enamel (Calcium Hydroxyapatite) begins corroding when mouth pH drops below 5.5!'
                  : phValue >= 7.2 && phValue <= 7.6
                  ? 'NDA Fact: Human blood stays strictly buffered between pH 7.35 and 7.45.'
                  : 'NDA Fact: Baking Soda (NaHCO₃, pH ~8.3) and Milk of Magnesia Mg(OH)₂ neutralize excess stomach HCl.'}
              </div>
            </div>
          </div>
        )}

        {subject === 'Mathematics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 rounded-2xl bg-[#1A1022] border border-pink-500/25 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-mono text-pink-300 mb-2">
                <span>UNIT CIRCLE & ASTC QUADRANT VECTOR · sin²θ + cos²θ = 1</span>
                <span className="text-amber-300 font-bold tabular-nums">
                  θ = {thetaDeg}° · sin θ = {sinVal.toFixed(2)} · cos θ = {cosVal.toFixed(2)}
                </span>
              </div>

              <svg viewBox="0 0 420 180" className="w-full h-[175px]">
                <circle cx="115" cy="90" r="64" fill="none" stroke="#64748B" strokeWidth="1.5" />
                <line x1="40" y1="90" x2="190" y2="90" stroke="#475569" strokeWidth="1" />
                <line x1="115" y1="15" x2="115" y2="165" stroke="#475569" strokeWidth="1" />
                {(() => {
                  const px = 115 + 64 * cosVal;
                  const py = 90 - 64 * sinVal;
                  return (
                    <>
                      <line x1="115" y1="90" x2={px} y2="90" stroke="#38BDF8" strokeWidth="3" />
                      <line x1={px} y1="90" x2={px} y2={py} stroke="#F472B6" strokeWidth="3" />
                      <line x1="115" y1="90" x2={px} y2={py} stroke="#FBBF24" strokeWidth="2.5" />
                      <circle cx={px} cy={py} r="5" fill="#FBBF24" />
                    </>
                  );
                })()}

                <line x1="220" y1="90" x2="395" y2="90" stroke="#475569" strokeWidth="1" />
                <path
                  d="M 220 90 Q 262 20, 305 90 T 390 90"
                  fill="none"
                  stroke="#F472B6"
                  strokeWidth="2.5"
                />
                <circle
                  cx={220 + (thetaDeg / 360) * 170}
                  cy={90 - sinVal * 50}
                  r="5.5"
                  fill="#28C8E8"
                />
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between text-xs font-mono text-pink-200 mb-1.5">
                  <span>Scrub Angle θ (0° to 360°):</span>
                  <span className="font-bold text-amber-300 tabular-nums">{thetaDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={thetaDeg}
                  onChange={(e) => setThetaDeg(Number(e.target.value))}
                  className="w-full accent-pink-400 cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {[30, 45, 60, 90, 120, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setThetaDeg(deg)}
                      className={`px-2 py-1 rounded text-[11px] font-mono ${
                        thetaDeg === deg
                          ? 'bg-pink-400 text-slate-950 font-bold'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-pink-500/15 border border-pink-400/30 text-xs text-pink-100">
                <strong className="text-pink-300 font-mono uppercase block text-[10px] mb-0.5">
                  {quadrantLabel}
                </strong>
                sin²({thetaDeg}°) + cos²({thetaDeg}°) = {(sinVal * sinVal).toFixed(2)} +{' '}
                {(cosVal * cosVal).toFixed(2)} = 1.00.
              </div>
            </div>
          </div>
        )}

        {(subject === 'History & Polity' ||
          subject === 'Geography & Current Affairs' ||
          subject === 'English' ||
          subject === 'General Science') && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {[
              {
                kicker: 'ARTICLE 14–18 · EQUALITY',
                title: 'Rule of Law & Military Rank Exception',
                detail:
                  'Art. 14 combines UK Equality before Law + US Equal Protection. Art. 18 abolishes titles except Military & Academic distinctions.',
              },
              {
                kicker: 'ARTICLE 19–22 · LIBERTY',
                title: 'Non-Suspendable Core (Art. 20 & 21)',
                detail:
                  '44th Amendment (1978) guarantees Articles 20 & 21 can NEVER be suspended even during National Emergency (Art. 352).',
              },
              {
                kicker: 'ARTICLE 32 · HEART & SOUL',
                title: '5 Constitutional Writs',
                detail:
                  'Habeas Corpus, Mandamus, Prohibition, Certiorari, and Quo Warranto enforced directly by the Supreme Court.',
              },
              {
                kicker: 'GEOGRAPHY & DEFENCE',
                title: 'Troposphere to Ionosphere & Commands',
                detail:
                  'All weather occurs in Troposphere; Ozone shield at 20–30 km in Stratosphere; Radio waves reflect from Ionosphere.',
              },
            ].map((item, idx) => (
              <button
                key={item.kicker}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setSelectedArticleIdx(idx);
                }}
                className={`text-left p-3.5 rounded-2xl border transition-all ${
                  selectedArticleIdx === idx
                    ? 'bg-amber-400/15 border-amber-300 text-white shadow-sm'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="text-[10px] font-mono text-amber-300 font-bold">{item.kicker}</div>
                <div className="font-serif font-bold text-sm text-white mt-1">{item.title}</div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.detail}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
