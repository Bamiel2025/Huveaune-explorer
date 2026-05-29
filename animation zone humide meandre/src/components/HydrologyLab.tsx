import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Trees, Droplets, ArrowRight, ShieldAlert, CheckCircle2, Waves, Activity, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function HydrologyLab() {
  const [meanders, setMeanders] = useState<number>(3); // 1 to 5
  const [wetland, setWetland] = useState<number>(50); // 0 to 100%
  const [ripisylve, setRipisylve] = useState<number>(50); // 0 to 100%
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timeElapsed, setTimeElapsed] = useState<number>(0); // 0 to 100 (percentage of simulation)
  const [verdict, setVerdict] = useState<any>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    if (isFullscreen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Generate hydrograph coordinates
  // Given user properties: meanders (M), wetland (W), ripisylve (R)
  // High values of M, W, R damp the curve, widen it, and shift the peak to the right.
  // Low values produce a high, sharp, early spike of flow rate.
  const computeFlowAtTime = (t: number) => {
    // scale parameters
    const mFactor = meanders / 5; // 0.2 to 1.0
    const wFactor = wetland / 100; // 0.0 to 1.0
    const rFactor = ripisylve / 100; // 0.0 to 1.0

    // Dampening / attenuation
    // Sum of buffers determines peak height reduction
    const totalBuffer = (mFactor * 0.35) + (wFactor * 0.45) + (rFactor * 0.20); // max 1.0
    
    // Peak location (delay) - higher buffer shifts peak to the right
    const peakDelay = 30 + (totalBuffer * 30); // scale 30 to 60
    
    // Normalization of peak height
    const basePeakHeight = 150; // max peak height
    const peakHeight = basePeakHeight * (1.2 - (totalBuffer * 0.85)); // lower peak if buffer is high

    // Standard deviation or width of peak
    const peakWidth = 12 + (totalBuffer * 15); // wider peak if more buffer (slower release)

    // Bell curve calculation: f(t) = height * exp( - (t - delay)^2 / (2 * width^2) )
    const flowVal = peakHeight * Math.exp(-Math.pow(t - peakDelay, 2) / (3 * Math.pow(peakWidth, 2)));
    
    // Base flow of the river
    const baseFlow = 15 + (1 - wFactor) * 10;
    
    return Math.max(0, flowVal + baseFlow);
  };

  // Run the simulation loop
  useEffect(() => {
    if (isRunning) {
      let interval = setInterval(() => {
        setTimeElapsed((prev) => {
          if (prev >= 100) {
            setIsRunning(false);
            clearInterval(interval);
            return 100;
          }
          return prev + 1;
        });
      }, 50); // ~5 seconds simulation
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  // Compute final verdict when simulation completes or while running
  useEffect(() => {
    if (timeElapsed >= 100) {
      const mFactor = meanders / 5;
      const wFactor = wetland / 100;
      const rFactor = ripisylve / 100;
      const totalBuffer = (mFactor * 0.35) + (wFactor * 0.45) + (rFactor * 0.20);

      let status = 'safe';
      let title = '';
      let text = '';
      let advice = '';

      if (totalBuffer >= 0.7) {
        status = 'safe';
        title = '🔴 Risque Écarté ! Le village est sauf !';
        text = 'Grâce à des méandres nombreux, une large zone humide et une ripisylve dense, l\'eau a été formidablement retenue et libérée de manière progressive. Le pic de crue en aval a été atténué à plus de 75%.';
        advice = 'Excellent aménagement écologique. Vous avez recréé l\'écosystème d\'origine.';
      } else if (totalBuffer >= 0.4) {
        status = 'warning';
        title = '⚠️ Inondation modérée / Caves inondées';
        text = 'Les méandres et la zone humide ont joué un petit rôle d\'amortisseur, mais cela n\'a pas suffi à retenir la quantité d\'eau exceptionnelle. Le fleuve a légèrement débordé sur les champs et bas de village.';
        advice = 'Conseil : Essayez d\'augmenter la sinuosité (méandres) et la surface de la zone humide.';
      } else {
        status = 'danger';
        title = '❌ Catastrophe ! Le village est submergé !';
        text = 'L\'eau s\'est engouffrée sans aucun obstacle à vitesse ultra-rapide. Sans zone humide pour faire éponge ni méandres pour freiner le débit, une vague destructrice de 2,5 mètres a balayé les habitations en aval.';
        advice = 'Correction urgente : Il faut renaturer d\'urgence ce cours d\'eau en y recréant de la sinuosité !';
      }

      setVerdict({ status, title, text, advice, peakFlow: Math.round(Math.max(...Array.from({length: 100}, (_, i) => computeFlowAtTime(i)))) });
    }
  }, [timeElapsed]);

  const handleStart = () => {
    setTimeElapsed(0);
    setVerdict(null);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeElapsed(0);
    setVerdict(null);
  };

  // Create chart data path
  const generateChartPath = () => {
    const startFlow = computeFlowAtTime(0);
    const startY = 160 - (startFlow / 180) * 150;
    let path = `M 15 ${startY}`;
    for (let t = 0; t <= 100; t++) {
      const flow = computeFlowAtTime(t);
      // Map flow (range approx 15 to 180) to height (160 coordinates, where 160 is bottom, 10 is top)
      const y = 160 - (flow / 180) * 150;
      const x = 15 + (t / 100) * 280;
      path += ` L ${x} ${y}`;
    }
    return path;
  };

  // Find peak height and flow for indicator lines
  const peakTime = 30 + (((meanders / 5) * 0.35 + (wetland / 100) * 0.45 + (ripisylve / 100) * 0.2) * 30);
  const peakFlowValue = Math.round(computeFlowAtTime(peakTime));
  const peakY = 160 - (peakFlowValue / 180) * 150;
  const peakX = 15 + (peakTime / 100) * 280;

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-stretch w-full">
      {/* Configuration Controls panel */}
      <div className="flex-1 bg-white border-2 border-brand-ink p-6 rounded-[2px] shadow-sm flex flex-col justify-between">
        <div className="flex flex-col gap-6">
          <div className="border-b border-brand-ink/10 pb-3">
            <h3 className="font-serif font-bold text-brand-ink text-xl italic uppercase tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-sage" />
              Atelier d'Hydrologie : Paramétrez la Vallée
            </h3>
            <p className="text-xs text-brand-sage font-sans mt-2.5 leading-relaxed">
              Modifiez l'aménagement écologique de la vallée ci-dessous et lancez une averse torrentielle pour voir si le village en aval résiste à la catastrophe.
            </p>
          </div>

          {/* Slider 1: Meanders */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold uppercase text-brand-ink flex items-center gap-1.5">
                <Waves className="w-4 h-4 text-brand-sage" />
                Sinuosité (Nombre de méandres)
              </span>
              <span className="text-[10px] font-mono font-bold bg-brand-panel text-brand-ink px-2 py-1 border border-brand-ink/10 rounded-sm">
                {meanders === 1 ? 'Rectiligne (1)' : meanders < 3 ? 'Faible (2)' : meanders < 5 ? 'Sinueux' : 'Méandres maximum (5)'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              disabled={isRunning}
              value={meanders}
              onChange={(e) => setMeanders(Number(e.target.value))}
              className="w-full accent-brand-ink cursor-pointer"
            />
            <span className="text-[10px] text-brand-sage font-serif italic">
              Un tracé très sinueux fatigue le courant et retarde de plusieurs heures l'onde de crue destructrice.
            </span>
          </div>

          {/* Slider 2: Wetland size */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold uppercase text-brand-ink flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-brand-sage" />
                Éponge : Surface de la zone humide
              </span>
              <span className="text-[10px] font-mono font-bold bg-brand-panel text-brand-ink px-2 py-1 border border-brand-ink/10 rounded-sm">
                {wetland}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              disabled={isRunning}
              value={wetland}
              onChange={(e) => setWetland(Number(e.target.value))}
              className="w-full accent-brand-ink cursor-pointer"
            />
            <span className="text-[10px] text-brand-sage font-serif italic">
              Plus l'arrière-pays inondable est vaste, plus l'effet éponge diminue la montée d'eau.
            </span>
          </div>

          {/* Slider 3: Ripisylve */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-mono font-bold uppercase text-brand-ink flex items-center gap-1.5">
                <Trees className="w-4 h-4 text-brand-sage" />
                Densité Forêt Galerie (Ripisylve)
              </span>
              <span className="text-[10px] font-mono font-bold bg-brand-panel text-brand-ink px-2 py-1 border border-brand-ink/10 rounded-sm">
                {ripisylve}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              disabled={isRunning}
              value={ripisylve}
              onChange={(e) => setRipisylve(Number(e.target.value))}
              className="w-full accent-brand-ink cursor-pointer"
            />
            <span className="text-[10px] text-brand-sage font-serif italic">
              Les racines ancrent la terre et les arbres vivants filtrent les débris tout en freinant la vague active.
            </span>
          </div>
        </div>

        {/* Action button bar */}
        <div className="flex gap-2 mt-6">
          {!isRunning && timeElapsed === 0 ? (
            <button
              onClick={handleStart}
              className="flex-1 py-3 px-5 bg-brand-ink hover:bg-brand-sage text-white rounded-sm font-mono font-bold uppercase text-xs flex items-center justify-center gap-2 tracking-wider transition-colors select-none cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Simuler de fortes pluies d'Automne
            </button>
          ) : (
            <>
              <button
                disabled={isRunning}
                onClick={handleReset}
                className="px-4 py-3 bg-white hover:bg-brand-panel border-2 border-brand-ink rounded-sm font-mono font-bold uppercase text-[10px] flex items-center gap-1.5 transition-colors select-none cursor-pointer text-brand-ink"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser la simulation
              </button>
              
              {isRunning && (
                <div className="flex-1 bg-brand-panel border border-brand-ink/20 rounded-sm px-4 flex items-center justify-center text-xs font-bold font-mono tracking-wider text-brand-ink">
                  <span className="rounded-full h-2 w-2 bg-brand-sage animate-pulse mr-2" />
                  PRÉCIPITATIONS EN COURS... {timeElapsed}%
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Live Graph & Animation Verdict panel */}
      <div className="w-full lg:w-[350px] bg-[#FCFBFA] border-2 border-brand-ink p-6 rounded-[2px] flex flex-col justify-between shadow-sm">
        
        {/* Dynamic Hydrograph Live Line */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-brand-ink/10 pb-2">
            <h4 className="font-serif font-bold text-brand-ink text-sm uppercase italic flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-sage" />
              L'Hydrogramme de Crue en Aval
            </h4>
            <button
              onClick={() => setIsFullscreen(true)}
              title="Agrandir l'hydrogramme en plein écran"
              className="p-1 text-brand-sage hover:text-brand-ink transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* SVG coordinate drawing zone */}
          <div className="bg-white border border-brand-ink/20 rounded-sm p-3 relative h-48 flex items-center justify-center">
            <svg viewBox="0 0 300 180" className="w-full h-full">
              {/* Grid axes */}
              <line x1="15" y1="160" x2="295" y2="160" stroke="#2A2D34" strokeWidth="1.5" />
              <line x1="15" y1="10" x2="15" y2="160" stroke="#2A2D34" strokeWidth="1.5" />
              
              <text x="290" y="152" fill="#6B705C" fontSize="5.5" fontFamily="Space Mono" textAnchor="end">Temps (h)</text>
              <text x="18" y="10" fill="#6B705C" fontSize="5.5" fontFamily="Space Mono" transform="rotate(90 18 10)" textAnchor="start">Débit (m3/s)</text>

              {/* Y-Axis Ticks & Gridlines */}
              {[30, 60, 90, 120, 150, 180].map((flow) => {
                const yVal = 160 - (flow / 180) * 150;
                return (
                  <g key={`y-tick-${flow}`} opacity="0.65">
                    <line x1="12" y1={yVal} x2="15" y2={yVal} stroke="#2A2D34" strokeWidth="1" />
                    <line x1="15" y1={yVal} x2="295" y2={yVal} stroke="#EBE9D4" strokeWidth="1" strokeDasharray="3,3" />
                    <text x="9" y={yVal + 2} fill="#6B705C" fontSize="5.5" fontFamily="Space Mono" textAnchor="end">{flow}</text>
                  </g>
                );
              })}

              {/* X-Axis Ticks & Gridlines */}
              {[4, 8, 12, 16, 20, 24].map((hour) => {
                const tVal = (hour / 24) * 100;
                const xVal = 15 + (tVal / 100) * 280;
                return (
                  <g key={`x-tick-${hour}`} opacity="0.65">
                    <line x1={xVal} y1="160" x2={xVal} y2="163" stroke="#2A2D34" strokeWidth="1" />
                    <line x1={xVal} y1="10" x2={xVal} y2="160" stroke="#EBE9D4" strokeWidth="1" strokeDasharray="3,3" />
                    <text x={xVal} y="171" fill="#6B705C" fontSize="5.5" fontFamily="Space Mono" textAnchor="middle">{hour}h</text>
                  </g>
                );
              })}

              {/* Complete background line path for full shape preview */}
              <path
                d={generateChartPath()}
                fill="none"
                stroke="#EDEBD7"
                strokeWidth="2"
                strokeDasharray="2,2"
              />

              {/* Live drawing path as simulation advances */}
              <motion.path
                d={generateChartPath()}
                fill="none"
                stroke={meanders + (wetland/20) + (ripisylve/20) >= 5 ? '#5b8e7d' : '#0369a1'}
                strokeWidth="3"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: timeElapsed / 100 }}
                transition={{ duration: 0 }}
              />

              {/* Peak pointer label */}
              {timeElapsed >= peakTime && (
                <g>
                  <circle cx={peakX} cy={peakY} r="3" fill="#ef4444" />
                  <line x1={peakX} y1={peakY} x2={peakX} y2="160" stroke="#ef4444" strokeWidth="1" strokeDasharray="2,2" />
                  <rect x={peakX - 35} y={peakY - 18} width="70" height="12" rx="1" fill="#ef4444" />
                  <text x={peakX} y={peakY - 10} fill="#ffffff" fontSize="6.5" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                    Max: {peakFlowValue} Q
                  </text>
                </g>
              )}
            </svg>
            
            {/* Water animation overlay in widget */}
            {isRunning && (
              <div className="absolute top-2 right-2 bg-brand-panel border border-brand-ink/20 text-brand-ink text-[8px] font-mono font-bold py-0.5 px-2 rounded-sm select-none">
                FLUX ACTIF
              </div>
            )}
          </div>
        </div>

        {/* Verdict Details card */}
        <div className="mt-4 flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            {verdict ? (
              <motion.div
                key="verdict"
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95 }}
                className={`rounded-sm p-4 border-2 flex flex-col gap-2 ${
                  verdict.status === 'safe'
                    ? 'bg-brand-panel border-brand-sage text-brand-ink'
                    : verdict.status === 'warning'
                    ? 'bg-white border-brand-moss text-brand-ink'
                    : 'bg-brand-panel border-brand-ink text-brand-ink'
                }`}
              >
                <div className="font-serif font-bold italic uppercase text-xs flex items-center gap-1.5 leading-tight">
                  {verdict.status === 'safe' && <CheckCircle2 className="w-4 h-4 text-brand-sage shrink-0" />}
                  {verdict.status !== 'safe' && <ShieldAlert className="w-4 h-4 text-brand-ink shrink-0" />}
                  {verdict.title}
                </div>
                <p className="text-xs leading-relaxed opacity-95 text-brand-sage font-sans">
                  {verdict.text}
                </p>
                <div className="bg-white p-2.5 border border-brand-ink/20 text-[10px] font-sans leading-relaxed italic text-brand-ink">
                  {verdict.advice}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="waiting"
                initial={{ opacity: 1 }}
                className="text-center py-6 text-brand-sage text-xs font-serif italic flex flex-col items-center gap-2"
              >
                <Activity className="w-6 h-6 text-brand-wood stroke-[1.5]" />
                <div>Configurez les aménagements ci-contre puis lancez la simulation de crue pour analyser les risques en aval.</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Immersive Fullscreen Hydrograph Sandbox */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#FDFCFB]/95 backdrop-blur-sm flex flex-col p-6 overflow-y-auto"
          >
            {/* Top Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-brand-ink/10 mb-6 shrink-0 gap-4">
              <div className="flex items-center gap-2.5">
                <Activity className="w-6 h-6 text-brand-sage animate-pulse" />
                <div>
                  <h3 className="font-serif font-bold text-brand-ink text-lg uppercase italic leading-none">
                    Analyse Expérimentale de l'Hydrogramme
                  </h3>
                  <p className="text-[11px] text-brand-sage font-sans mt-1">
                    Mode Laboratoire SVT : Observez l'impact mécanique directs des vagues de crues sur l'écoulement
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsFullscreen(false)}
                className="px-4 py-2 bg-brand-ink hover:bg-brand-sage text-white rounded-sm font-mono font-bold uppercase text-xs flex items-center gap-1.5 transition-colors cursor-pointer select-none"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                Quitter le Plein Écran
              </button>
            </div>

            {/* Core Workspace Grid */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-2">
              
              {/* Left Column: Huge Chart Graphics (8 cols) */}
              <div className="lg:col-span-8 bg-white rounded-sm p-6 border-2 border-brand-ink shadow-sm flex flex-col justify-between relative min-h-[400px] max-h-[72vh]">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#F9F9F7_1px,transparent_1px),linear-gradient(to_bottom,#F9F9F7_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-35 pointer-events-none" />

                <div className="relative z-10 flex items-center justify-between pointer-events-none mb-2">
                  <span className="text-[10px] font-mono font-bold text-brand-sage uppercase tracking-widest">ENREGISTREMENT EN CONTINU DU DÉBIT EN AVAL</span>
                  <span className="text-[10px] font-mono font-bold text-brand-ink">Modèle : {meanders + (wetland/20) + (ripisylve/20) >= 5 ? 'Zone Naturelle Éponge' : 'Zone Urbanisée Vulnérable'}</span>
                </div>

                <div className="relative w-full aspect-[2/1.1] my-auto">
                  <svg viewBox="0 0 500 280" className="w-full h-full">
                    {/* Grid axes */}
                    <line x1="30" y1="240" x2="480" y2="240" stroke="#2A2D34" strokeWidth="2" />
                    <line x1="30" y1="15" x2="30" y2="240" stroke="#2A2D34" strokeWidth="2" />
                    
                    {/* Axis Labels */}
                    <text x="475" y="228" fill="#6B705C" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="end">Temps t (heures)</text>
                    <text x="36" y="15" fill="#6B705C" fontSize="9" fontFamily="Space Mono" fontWeight="bold" transform="rotate(90 36 15)" textAnchor="start">Débit de pointe Q (m³/s)</text>

                    {/* Highly Granular Y-Axis Ticks & Gridlines */}
                    {[20, 40, 60, 80, 100, 120, 140, 160, 180].map((flow) => {
                      const yVal = 240 - (flow / 180) * 220;
                      return (
                        <g key={`y-tick-fs-${flow}`} opacity="0.75">
                          <line x1="25" y1={yVal} x2="30" y2={yVal} stroke="#2A2D34" strokeWidth="1.2" />
                          <line x1="30" y1={yVal} x2="480" y2={yVal} stroke="#EBE9D4" strokeWidth="1" strokeDasharray="3,3" />
                          <text x="20" y={yVal + 3.5} fill="#6B705C" fontSize="8" fontFamily="Space Mono" textAnchor="end">{flow}</text>
                        </g>
                      );
                    })}

                    {/* Highly Granular X-Axis Ticks & Gridlines */}
                    {[2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24].map((hour) => {
                      const tVal = (hour / 24) * 100;
                      const xVal = 30 + (tVal / 100) * 450;
                      return (
                        <g key={`x-tick-fs-${hour}`} opacity="0.75">
                          <line x1={xVal} y1="240" x2={xVal} y2="245" stroke="#2A2D34" strokeWidth="1.2" />
                          <line x1={xVal} y1="15" x2={xVal} y2="240" stroke="#EBE9D4" strokeWidth="1" strokeDasharray="3,3" />
                          <text x={xVal} y="256" fill="#6B705C" fontSize="8" fontFamily="Space Mono" textAnchor="middle">{hour}h</text>
                        </g>
                      );
                    })}

                    {/* Pre-calibrated path functions mapping to 500x280 size */}
                    {/* Complete background guide curve */}
                    <path
                      d={(() => {
                        const startFlow = computeFlowAtTime(0);
                        const startY = 240 - (startFlow / 180) * 220;
                        let path = `M 30 ${startY}`;
                        for (let t = 0; t <= 100; t++) {
                          const flow = computeFlowAtTime(t);
                          const y = 240 - (flow / 180) * 220;
                          const x = 30 + (t / 100) * 450;
                          path += ` L ${x} ${y}`;
                        }
                        return path;
                      })()}
                      fill="none"
                      stroke="#F0EFF0"
                      strokeWidth="2.5"
                      strokeDasharray="3,3"
                    />

                    {/* Live active water graph line */}
                    <motion.path
                      d={(() => {
                        const startFlow = computeFlowAtTime(0);
                        const startY = 240 - (startFlow / 180) * 220;
                        let path = `M 30 ${startY}`;
                        for (let t = 0; t <= 100; t++) {
                          const flow = computeFlowAtTime(t);
                          const y = 240 - (flow / 180) * 220;
                          const x = 30 + (t / 100) * 450;
                          path += ` L ${x} ${y}`;
                        }
                        return path;
                      })()}
                      fill="none"
                      stroke={meanders + (wetland/20) + (ripisylve/20) >= 5 ? '#5b8e7d' : '#0369a1'}
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: timeElapsed / 100 }}
                      transition={{ duration: 0 }}
                    />

                    {/* Dynamic Peak Indicator coordinates inside FS */}
                    {(() => {
                      const pkY = 240 - (peakFlowValue / 180) * 220;
                      const pkX = 30 + (peakTime / 100) * 450;
                      return timeElapsed >= peakTime ? (
                        <g>
                          <circle cx={pkX} cy={pkY} r="4" fill="#ef4444" />
                          <line x1={pkX} y1={pkY} x2={pkX} y2="240" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="3,3" />
                          <line x1="30" y1={pkY} x2={pkX} y2={pkY} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="3,3" />
                          <rect x={pkX - 45} y={pkY - 22} width="90" height="15" rx="1.5" fill="#ef4444" />
                          <text x={pkX} y={pkY - 12} fill="#ffffff" fontSize="8" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                            Pic : {peakFlowValue} m3/s
                          </text>
                        </g>
                      ) : null;
                    })()}
                  </svg>
                </div>

                <div className="relative z-10 flex gap-4 justify-between items-center text-xs text-brand-sage pt-3 border-t border-brand-ink/15 pointer-events-none">
                  <span className="font-serif italic text-brand-ink text-xs">Axe d'étude : observez l'atténuation (diminution du débit maximal) et l'effet de retard de l'onde de crue (décalage vers la droite du pic).</span>
                  <span className="font-mono bg-brand-panel border border-brand-ink/20 text-brand-ink px-3 py-1 text-[10px] uppercase font-bold tracking-wider">Visualisation Mathologique</span>
                </div>
              </div>

              {/* Right Column: Dynamic Parameters & SVT Verdict (4 cols) */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Active Parameters Controls */}
                <div className="bg-white rounded-[2px] p-6 border-2 border-brand-ink shadow-sm flex flex-col gap-5">
                  <span className="text-[10px] font-mono font-bold uppercase text-brand-sage tracking-widest block border-b border-brand-ink/10 pb-1.5">UNITÉ DE CONTRÔLE DE LA CRUE</span>
                  
                  {/* Slider 1: Sinuosity */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-serif font-bold italic text-brand-ink flex items-center gap-1">
                        🌊 Sinuosité du lit (Méandres)
                      </label>
                      <span className="text-[10px] font-mono font-bold bg-brand-panel border border-brand-ink/20 px-1.5 py-0.5 text-brand-ink uppercase">
                        Niveau {meanders} / 5
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="1"
                      value={meanders}
                      onChange={(e) => {
                        setMeanders(Number(e.target.value));
                        setTimeElapsed(0);
                        setVerdict(null);
                      }}
                      className="w-full accent-brand-ink cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                    />
                  </div>

                  {/* Slider 2: Wetland */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-serif font-bold italic text-brand-ink flex items-center gap-1">
                        🌱 Surface des Zones Humides
                      </label>
                      <span className="text-[10px] font-mono font-bold bg-brand-panel border border-brand-ink/20 px-1.5 py-0.5 text-brand-ink uppercase">
                        {wetland}% d'éponge
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={wetland}
                      onChange={(e) => {
                        setWetland(Number(e.target.value));
                        setTimeElapsed(0);
                        setVerdict(null);
                      }}
                      className="w-full accent-brand-ink cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                    />
                  </div>

                  {/* Slider 3: Ripisylve */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-serif font-bold italic text-brand-ink flex items-center gap-1">
                        🌳 Densité de la Ripisylve
                      </label>
                      <span className="text-[10px] font-mono font-bold bg-brand-panel border border-brand-ink/20 px-1.5 py-0.5 text-brand-ink uppercase">
                        {ripisylve}% de boisement
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value={ripisylve}
                      onChange={(e) => {
                        setRipisylve(Number(e.target.value));
                        setTimeElapsed(0);
                        setVerdict(null);
                      }}
                      className="w-full accent-brand-ink cursor-pointer h-1.5 bg-slate-100 rounded-lg"
                    />
                  </div>

                  {/* FS Simulation Actions block */}
                  <div className="pt-2">
                    {!isRunning ? (
                      <button
                        onClick={handleStart}
                        className="w-full py-3 px-5 bg-brand-ink hover:bg-brand-sage text-white rounded-sm font-mono font-bold uppercase text-xs flex items-center justify-center gap-2 tracking-wider transition-colors select-none cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" />
                        LANCER LA SIMULATION DE CRUE
                      </button>
                    ) : (
                      <div className="w-full bg-[#f8fafc] border border-brand-ink/20 rounded-sm py-2.5 flex items-center justify-center text-xs font-bold font-mono tracking-wider text-brand-ink">
                        <span className="rounded-full h-2 w-2 bg-brand-sage animate-pulse mr-2" />
                        CRUE EN ENREGISTREMENT... {timeElapsed}%
                      </div>
                    )}
                  </div>
                </div>

                {/* Verdict and Pedagogical Analysis column */}
                <div className="flex-1 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    {verdict ? (
                      <motion.div
                        key="fs-verdict-card"
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95 }}
                        className={`rounded-sm p-6 border-2 flex flex-col gap-3 h-full justify-between ${
                          verdict.status === 'safe'
                            ? 'bg-brand-panel border-brand-sage text-brand-ink'
                            : verdict.status === 'warning'
                            ? 'bg-white border-brand-moss text-brand-ink'
                            : 'bg-brand-panel border-brand-ink text-brand-ink'
                        }`}
                      >
                        <div className="flex flex-col gap-2">
                          <div className="font-serif font-bold italic uppercase text-sm flex items-center gap-2 leading-tight">
                            {verdict.status === 'safe' && <CheckCircle2 className="w-5 h-5 text-brand-sage shrink-0" />}
                            {verdict.status !== 'safe' && <ShieldAlert className="w-5 h-5 text-brand-ink shrink-0" />}
                            {verdict.title}
                          </div>
                          
                          <p className="text-xs leading-relaxed opacity-95 text-brand-sage font-sans mt-1">
                            {verdict.text}
                          </p>
                        </div>

                        <div className="bg-white p-4 border border-brand-ink/20 text-xs font-sans leading-relaxed italic text-brand-ink mt-3 rounded-sm shadow-sm opacity-95">
                          {verdict.advice}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="fs-waiting-card"
                        initial={{ opacity: 1 }}
                        className="text-center py-10 bg-white border border-brand-ink/15 rounded-sm text-brand-sage text-xs font-serif italic flex flex-col items-center gap-3 h-full justify-center"
                      >
                        <Activity className="w-8 h-8 text-brand-wood stroke-[1.5]" />
                        <div className="max-w-[280px]">Paramétrez les aménagements ci-dessus et cliquez sur lancer la simulation pour décoder l'inondation en temps réel.</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
