import React, { useState, useEffect } from 'react';
import { SimulationPhase, RiverType } from '../types';
import { NATURAL_PHASES, AMENAGED_PHASES } from '../data';
import { motion, AnimatePresence } from 'motion/react';
import { Info, HelpCircle, Trees, Droplets, Waves, ShieldAlert, Award, Maximize2, Minimize2 } from 'lucide-react';

interface RiverProfileProps {
  phase: SimulationPhase;
  riverType: RiverType;
  selectedLabel: string | null;
  setSelectedLabel: (label: string | null) => void;
  setPhase?: (phase: SimulationPhase) => void;
  setRiverType?: (riverType: RiverType) => void;
}

export default function RiverProfile({
  phase,
  riverType,
  selectedLabel,
  setSelectedLabel,
  setPhase,
  setRiverType,
}: RiverProfileProps) {
  const isNatural = riverType === 'naturel';
  const data = isNatural ? NATURAL_PHASES[phase] : AMENAGED_PHASES[phase];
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

  // Water level heights (SVG coordinates y: high y is lower down)
  // Normal ground at left/right: 380. Bottom of lit mineurs: 435. Central hump: 350.
  let waterYLeftChannel = 435;
  let waterYRightChannel = 435;
  let waterHeightLeft = 5;
  let waterHeightRight = 5;
  let showFloodLayer = false;
  let floodOpacity = 0;

  if (phase === 'etiage') {
    waterYLeftChannel = 425;
    waterYRightChannel = 425;
    waterHeightLeft = 12;
    waterHeightRight = 12;
  } else if (phase === 'montee') {
    waterYLeftChannel = 400;
    waterYRightChannel = 400;
    waterHeightLeft = 38;
    waterHeightRight = 38;
  } else if (phase === 'crue') {
    waterYLeftChannel = 330;
    waterYRightChannel = 330;
    waterHeightLeft = 110;
    waterHeightRight = 110;
    showFloodLayer = true;
    floodOpacity = isNatural ? 0.45 : 0.8;
  } else if (phase === 'decrue') {
    waterYLeftChannel = 410;
    waterYRightChannel = 410;
    waterHeightLeft = 28;
    waterHeightRight = 28;
    showFloodLayer = true;
    floodOpacity = isNatural ? 0.2 : 0.1; // damp mud / shallow layer
  }

  // Description for targeted labels
  const labelDescriptions: Record<string, { title: string; desc: string; role: string }> = {
    'lit-majeur': {
      title: 'Lit Majeur / Zone d\'expansion',
      desc: 'Espace correspondant au fond de la vallée, inondé uniquement lors des crues. En milieu naturel, il s\'agit d\'une zone humide.',
      role: 'Rôle : Amortit la crue en offrant un espace d\'étalement pour l\'eau, ce qui évite qu\'elle ne s\'écoule en masse vers l\'aval.'
    },
    'zone-humide': {
      title: 'Zone Humide (Marais, Prairie humide)',
      desc: 'Écosystème gorgé d\'eau situé dans le lit majeur. Composée de sols poreux et d\'une faune et flore adaptées.',
      role: 'Rôle : Fonctionne comme une éponge géante qui absorbe l\'excédent d\'eau pendant le pic de crue et la restitue lentement durant l\'étiage.'
    },
    'lit-mineur': {
      title: 'Lit Mineur (Cours d\'eau ordinaire)',
      desc: 'Canal principal où l\'eau s\'écoule habituellement en dehors des périodes de crues.',
      role: 'Rôle : Assure l\'écoulement régulier. En mode aménagé (chenalisé), il est agrandi et bétonné, ce qui détruit la biodiversité.'
    },
    'ripisylve': {
      title: 'Ripisylve (Forêt riveraine)',
      desc: 'Cordon boisé longeant la rivière (saules, aulnes, peupliers). Ses racines fixent solidement les sols bordiers.',
      role: 'Rôle : Crée un frein naturel majeur (rugosité) qui ralentit le courant d\'inondation et maintient les berges pour éviter l\'érosion.'
    },
    'meandres': {
      title: 'Méandres (Tracé sinueux)',
      desc: 'Les virages naturels de la rivière. Ils augmentent la longueur totale du cours d\'eau et réduisent sa pente moyenne.',
      role: 'Rôle : ऑलonge le trajet de l\'eau, dissipe son énergie cinétique et retarde de plusieurs heures l\'arrivée de l\'onde de crue en aval.'
    },
    'human-assets': {
      title: 'Aménagements Humains (Zone vulnérable)',
      desc: 'Routes, habitations ou infrastructures situées en bord de rivière.',
      role: 'Rôle : En présence de zones humides fonctionnelles, ces zones sont épargnées. Sans elles, elles subissent des inondations violentes et destructrices.'
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-stretch w-full">
      {/* Simulation Graphic Frame */}
      <div className="flex-1 bg-white rounded-sm p-4 md:p-6 border-2 border-brand-ink shadow-sm relative flex flex-col justify-between overflow-hidden min-h-[480px]">
        
        {/* Sky Grid Overlay & Title */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#EFEFEB_1px,transparent_1px),linear-gradient(to_bottom,#EFEFEB_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-35" />
        
        {/* Dynamic Context Header */}
        <div className="relative z-10 flex flex-wrap gap-2 items-center justify-between pb-3 border-b border-dashed border-brand-ink/20">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 border border-brand-ink bg-brand-panel text-[10px] uppercase font-mono font-bold text-brand-ink">
              <Trees className="w-3.5 h-3.5 text-brand-sage" />
              {isNatural ? 'Milieu Naturel Préservé' : 'Milieu Artificiel / Chenalisé'}
            </span>
            <h3 className="font-serif font-bold text-brand-ink text-xl italic uppercase tracking-tight mt-2">
              Vue de Profil et Perspective des Méandres
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-brand-sage uppercase font-mono tracking-widest">Hydromorphologie</div>
              <div className="text-sm font-serif font-bold italic uppercase text-brand-ink">
                Phase : {data.name}
              </div>
            </div>
            <button
              onClick={() => setIsFullscreen(true)}
              title="Agrandir la simulation en plein écran"
              className="p-1.5 text-brand-sage hover:text-brand-ink transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Outer Header: LIT MAJEUR indicator spanning across */}
        <div className="relative z-10 w-full flex justify-center my-1">
          <div className="bg-brand-panel text-brand-ink border border-brand-ink text-[10px] font-mono uppercase tracking-wider px-4 py-1.5 rounded-sm flex items-center gap-1.5 shadow-sm">
            <span>&larr;</span> {isNatural ? 'LIT MAJEUR (ZONE HUMIDE INONDABLE)' : 'LIT MAJEUR NATUREL (SUPPRIMÉ)'} <span>&rarr;</span>
          </div>
        </div>

        {/* Interactive SVG Diagram */}
        <div className="relative w-full aspect-[2/1] my-auto">
          <svg
            id="simulation-svg"
            viewBox="0 0 1000 500"
            className="w-full h-full select-none"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(42, 45, 52, 0.08))' }}
          >
            {/* Definitions for gradients and patterns */}
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fdfcfb" />
                <stop offset="100%" stopColor="#f0efeb" />
              </linearGradient>
              
              <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a5a58d" />
                <stop offset="20%" stopColor="#6b705c" />
                <stop offset="100%" stopColor="#2a2d34" />
              </linearGradient>

              <linearGradient id="concreteGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#cbced2" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>

              <linearGradient id="waterGradNatural" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0284c7" stopOpacity="0.95" />
              </linearGradient>

              <linearGradient id="waterGradAmenaged" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f87171" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0.95" />
              </linearGradient>

              <linearGradient id="wetlandDamp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b7b7a4" />
                <stop offset="100%" stopColor="#6b705c" />
              </linearGradient>

              <pattern id="soilPattern" width="20" height="20" patternUnits="userSpaceOnUse">
                <line x1="0" y1="20" x2="20" y2="0" stroke="#6b705c" strokeOpacity="0.15" strokeWidth="2" />
              </pattern>
            </defs>

            {/* SKY BACKGROUND */}
            <rect width="1000" height="500" rx="4" fill="url(#skyGrad)" fillOpacity="0.1" />

            {/* 1. REPRESENTATION DES MEANDRES EN ARRIERE PLAN IN CONTINUITY WITH PROFILE */}
            {isNatural ? (
              <g id="natural-meander-background" className="transition-opacity duration-700">
                {/* Deep background perspective valley floor */}
                <rect x="0" y="90" width="1000" height="290" fill="#f5f4ef" />
                
                {/* LAYER 1: Far-most Horizon Hills & Loops */}
                <path d="M 0 100 Q 250 112, 490 112 L 490 380 L 0 380 Z" fill="#EBE9D4" />
                <path d="M 450 112 Q 725 112, 1000 100 L 1000 380 L 450 380 Z" fill="#E1DFCA" />
                
                {/* Loop 1 Left (Horizon, very thin) */}
                <path
                  d="M 500 100 C 485 110, 435 130, 450 165"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 2 : phase === 'montee' ? 4 : phase === 'crue' ? 7 : 3}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Loop 1 Right (Horizon, very thin) */}
                <path
                  d="M 510 100 C 525 110, 575 130, 560 165"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 2 : phase === 'montee' ? 4 : phase === 'crue' ? 7 : 3}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* LAYER 2: Mid-Far Left Spur & Mid-Far Loops */}
                <path d="M 0 135 Q 280 142, 510 165 L 510 380 L 0 380 Z" fill="#D8D6BC" />

                {/* Loop 2 Left (Mid-Far) */}
                <path
                  d="M 450 165 C 470 185, 545 190, 560 215"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 4 : phase === 'montee' ? 7 : phase === 'crue' ? 12 : 5}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Loop 2 Right (Mid-Far) */}
                <path
                  d="M 560 165 C 540 185, 465 190, 480 215"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 4 : phase === 'montee' ? 7 : phase === 'crue' ? 12 : 5}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* LAYER 3: Mid Right Spur & Mid Loops */}
                <path d="M 480 180 Q 740 190, 1000 175 L 1000 380 L 480 380 Z" fill="#CECCA9" />

                {/* Loop 3 Left (Mid) */}
                <path
                  d="M 560 215 C 555 240, 395 245, 410 280"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 7 : phase === 'montee' ? 12 : phase === 'crue' ? 20 : 9}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Loop 3 Right (Mid) */}
                <path
                  d="M 480 215 C 485 240, 615 245, 590 280"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 7 : phase === 'montee' ? 12 : phase === 'crue' ? 20 : 9}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Flow indicator on Mid Loop Left */}
                <path
                  d="M 560 215 C 555 240, 395 245, 410 280"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeDasharray="4,10"
                  className={`opacity-60 ${phase === 'crue' ? 'animate-[dash_0.8s_linear_infinite]' : 'animate-[dash_2.5s_linear_infinite]'}`}
                />

                {/* Flow indicator on Mid Loop Right */}
                <path
                  d="M 480 215 C 485 240, 615 245, 590 280"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  strokeDasharray="4,10"
                  className={`opacity-60 ${phase === 'crue' ? 'animate-[dash_0.8s_linear_infinite]' : 'animate-[dash_2.5s_linear_infinite]'}`}
                />

                {/* LAYER 4: Foreground-Mid Left Spur & Loops */}
                <path d="M 0 230 Q 330 245, 570 295 L 570 381 L 0 381 Z" fill="#C3C197" />

                {/* LAYER 5: Foreground Right Spur - RENDERED UNDER THE FOREGROUND MEANDERS */}
                <path d="M 420 295 Q 710 315, 1000 285 L 1000 381 L 420 381 Z" fill="#B9B78A" />

                {/* Loop 4 Left (Foreground-Mid Left connecting directly to Left Lit Mineur center) */}
                <path
                  d="M 410 280 C 425 315, 290 350, 330 432"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 12 : phase === 'montee' ? 24 : phase === 'crue' ? 44 : 16}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Loop 4 Right (Foreground-Mid Right connecting directly to Right Lit Mineur center) - NOW PERFECTLY IN FRONT */}
                <path
                  d="M 590 280 C 575 315, 710 350, 680 432"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth={phase === 'etiage' ? 12 : phase === 'montee' ? 24 : phase === 'crue' ? 44 : 16}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Flow Dash for Foreground Loop Left to Lit Mineur Left */}
                <path
                  d="M 410 280 C 425 315, 290 350, 330 432"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeDasharray="10,18"
                  className={`opacity-75 ${phase === 'crue' ? 'animate-[dash_1s_linear_infinite]' : 'animate-[dash_3s_linear_infinite]'}`}
                  style={{ strokeDashoffset: 5 }}
                />

                {/* Flow Dash for Foreground Loop Right to Lit Mineur Right */}
                <path
                  d="M 590 280 C 575 315, 710 350, 680 432"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  strokeDasharray="10,18"
                  className={`opacity-75 ${phase === 'crue' ? 'animate-[dash_1s_linear_infinite]' : 'animate-[dash_3s_linear_infinite]'}`}
                  style={{ strokeDashoffset: 5 }}
                />

                {/* FINE FLOODWATER LAYER RECOVERING THE ENTIRE NATURAL BACKGROUND VALLEYS */}
                {phase === 'crue' && (
                  <motion.rect
                    x="0"
                    y="100"
                    width="1000"
                    height="281"
                    fill="url(#waterGradNatural)"
                    fillOpacity="0.45"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="pointer-events-none"
                  />
                )}

                {/* Sinuous annotations indicating Meander */}
                <g 
                  className="cursor-pointer group" 
                  onClick={() => setSelectedLabel('meandres')}
                >
                  <path 
                    d="M 440 220 C 480 210, 540 210, 580 220" 
                    fill="none" 
                    stroke={selectedLabel === 'meandres' ? '#2A2D34' : '#6b705c'} 
                    strokeWidth="2" 
                    strokeDasharray="4,4" 
                  />
                  <rect x="470" y="175" width="100" height="28" rx="2" fill="#2a2d34" fillOpacity="0.9" className="group-hover:fill-brand-sage transition-colors" />
                  <text x="520" y="193" fill="#ffffff" fontSize="10" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                    ← Méandres &rarr;
                  </text>
                </g>
              </g>
            ) : (
              // Straight canal in artificial view with perspective and straight lines going far away
              <g id="amenaged-straight-background" className="transition-opacity duration-700">
                {/* 1. LAYERED GEOMETRIC AGRICULTURAL FIELDS representing the anthropized flood plain */}
                {/* Far agricultural parcels */}
                <polygon points="0,100 500,100 500,135 0,135" fill="#f1f0e4" stroke="#e0dec3" strokeWidth="0.5" />
                <polygon points="500,100 1000,100 1000,135 500,135" fill="#eae8ca" stroke="#e0dec3" strokeWidth="0.5" />

                {/* Mid-Far agricultural fields */}
                <polygon points="0,135 500,135 500,180 0,180" fill="#e5e3c1" stroke="#cccaa6" strokeWidth="1" />
                <polygon points="500,135 1000,135 1000,180 500,180" fill="#dedcb6" stroke="#cccaa6" strokeWidth="1" />

                {/* Mid fields */}
                <polygon points="0,180 500,180 500,230 0,230" fill="#dad8ab" stroke="#b6b490" strokeWidth="1" />
                <polygon points="500,180 1000,180 1000,230 500,230" fill="#d3d0a0" stroke="#b6b490" strokeWidth="1" />

                {/* Foreground-Mid fields */}
                <polygon points="0,230 500,230 500,295 0,295" fill="#ced198" stroke="#a0a278" strokeWidth="1.5" />
                <polygon points="500,230 1000,230 1000,295 500,295" fill="#c3c88e" stroke="#a0a278" strokeWidth="1.5" />
                
                {/* Foreground front fields */}
                <polygon points="0,295 500,295 500,381 0,381" fill="#c1c686" stroke="#8c9261" strokeWidth="1.5" />
                <polygon points="500,295 1000,295 1000,381 500,381" fill="#b5bc7b" stroke="#8c9261" strokeWidth="1.5" />

                {/* 2. TWO STRAIGHT CHANNELS RECTILINEAR PERSPECTIVE (Left and Right) */}
                {/* LEFT CONCRETE CHANNEL */}
                {/* Grey outer concrete canal banks */}
                <polygon 
                  points="234,432 491,100 497,100 436,432" 
                  fill="#cbced2" 
                  stroke="#94a3b8" 
                  strokeWidth="1.5" 
                />
                {/* Water inside Left channel */}
                <polygon 
                  points="244,432 492,100 496,100 426,432" 
                  fill="#0ea5e9"
                  className="transition-all duration-700 opacity-60"
                />
                <polygon 
                  points="244,432 492,100 496,100 426,432" 
                  fill="#0284c7"
                  className={`transition-all duration-700 ${
                    phase === 'etiage' ? 'opacity-30' :
                    phase === 'montee' ? 'opacity-75' :
                    phase === 'crue' ? 'opacity-100 fill-[#0ea5e9]' :
                    'opacity-60'
                  }`}
                />
                {/* Highlight/Reflection Left channel */}
                <polygon 
                  points="250,432 493,100 494,100 270,432" 
                  fill="#7dd3fc"
                  className="opacity-45"
                />

                {/* RIGHT CONCRETE CHANNEL */}
                {/* Grey outer concrete canal banks */}
                <polygon 
                  points="584,432 503,100 509,100 786,432" 
                  fill="#cbced2" 
                  stroke="#94a3b8" 
                  strokeWidth="1.5" 
                />
                {/* Water inside Right channel */}
                <polygon 
                  points="594,432 504,100 508,100 776,432" 
                  fill="#0ea5e9"
                  className="transition-all duration-700 opacity-60"
                />
                <polygon 
                  points="594,432 504,100 508,100 776,432" 
                  fill="#0284c7"
                  className={`transition-all duration-700 ${
                    phase === 'etiage' ? 'opacity-30' :
                    phase === 'montee' ? 'opacity-75' :
                    phase === 'crue' ? 'opacity-100 fill-[#0ea5e9]' :
                    'opacity-60'
                  }`}
                />
                {/* Highlight/Reflection Right channel */}
                <polygon 
                  points="600,432 505,100 506,100 620,432" 
                  fill="#7dd3fc"
                  className="opacity-45"
                />

                {/* 3. FAST CONCRETE WATER DYNAMICS (FLUID SPEED DASH) */}
                {/* Left fast dashed arrow */}
                <path 
                  d="M 335 432 L 494 100" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth={phase === 'etiage' ? '1.5' : phase === 'montee' ? '3' : phase === 'crue' ? '5' : '2'} 
                  strokeDasharray="12,14" 
                  className={`opacity-75 ${
                    phase === 'crue' ? 'animate-[dash_0.4s_linear_infinite]' : 
                    phase === 'montee' ? 'animate-[dash_1s_linear_infinite]' : 
                    'animate-[dash_2.5s_linear_infinite]'
                  }`}
                />
                {/* Right fast dashed arrow */}
                <path 
                  d="M 685 432 L 506 100" 
                  fill="none" 
                  stroke="#ffffff" 
                  strokeWidth={phase === 'etiage' ? '1.5' : phase === 'montee' ? '3' : phase === 'crue' ? '5' : '2'} 
                  strokeDasharray="12,14" 
                  className={`opacity-75 ${
                    phase === 'crue' ? 'animate-[dash_0.4s_linear_infinite]' : 
                    phase === 'montee' ? 'animate-[dash_1s_linear_infinite]' : 
                    'animate-[dash_2.5s_linear_infinite]'
                  }`}
                />

                {/* Dye/Concrete Straight alignment markers highlighting Artificiality */}
                <line x1="234" y1="432" x2="491" y2="100" stroke="#475569" strokeWidth="1" strokeDasharray="3,6" />
                <line x1="436" y1="432" x2="497" y2="100" stroke="#475569" strokeWidth="1" strokeDasharray="3,6" />
                <line x1="584" y1="432" x2="503" y2="100" stroke="#475569" strokeWidth="1" strokeDasharray="3,6" />
                <line x1="786" y1="432" x2="509" y2="100" stroke="#475569" strokeWidth="1" strokeDasharray="3,6" />

                {/* 4. PLAIN FLOODING OVERLAYS (CATASTROPHE IN THE CROP FIELDS) */}
                {phase === 'crue' && (
                  <g id="plaine-inondee-beton" className="transition-opacity duration-700">
                    {/* Massive geometric submersion layers illustrating lack of water retention */}
                    <polygon points="10,230 460,230 430,295 10,295" fill="#38bdf8" fillOpacity="0.5" className="animate-pulse" />
                    <polygon points="540,230 990,230 990,295 570,295" fill="#38bdf8" fillOpacity="0.5" className="animate-pulse" />
                    <polygon points="5,295 430,295 400,381 5,381" fill="#0284c7" fillOpacity="0.6" className="animate-pulse" />
                    <polygon points="570,295 995,295 995,381 600,381" fill="#0284c7" fillOpacity="0.6" className="animate-pulse" />
                  </g>
                )}

                {/* Straight annotation indicating artificial chenal */}
                <g 
                  className="cursor-pointer group" 
                  onClick={() => setSelectedLabel('human-assets')}
                >
                  <line 
                    x1="380" y1="200" x2="620" y2="200" 
                    fill="none" 
                    stroke={selectedLabel === 'human-assets' ? '#2A2D34' : '#6b705c'} 
                    strokeWidth="2" 
                    strokeDasharray="4,4" 
                  />
                  <rect x="440" y="185" width="120" height="28" rx="2" fill="#2a2d34" fillOpacity="0.9" className="group-hover:fill-brand-sage transition-colors" />
                  <text x="500" y="202" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                    ← Chenal Bétonné &rarr;
                  </text>
                </g>
              </g>
            )}

            {/* 2. THE MAIN SOILS / PROFILE CUTS */}
            {/* We sketch matching the brown landscape profile curves of the user image */}
            {isNatural ? (
              // Natural soil curve
              <g id="natural-landscape">
                {/* Wetland central hump dome with green marsh layer */}
                <path
                  d="M 0 380 L 295 380 Q 312 438, 330 438 Q 348 438, 365 380 L 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 645 380 Q 662 438, 680 438 Q 698 438, 715 380 L 1000 380 L 1000 500 L 0 500 Z"
                  fill="url(#groundGrad)"
                />
                
                {/* Soft natural vegetation & damp layer on top of the central mound */}
                <path
                  d="M 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 568 385 Q 545 358, 515 358 Q 485 358, 462 385 Z"
                  fill={phase === 'crue' || phase === 'decrue' ? 'url(#wetlandDamp)' : '#b7b7a4'}
                  className="transition-colors duration-1000"
                />

                {/* Left/Right high-bank grass lines */}
                <path d="M 0 380 L 295 380" stroke="#6b705c" strokeWidth="6" fill="none" />
                <path d="M 715 380 L 1000 380" stroke="#6b705c" strokeWidth="6" fill="none" />
                <path d="M 460 380 Q 485 348, 515 348 Q 545 348, 570 380" stroke="#6b705c" strokeWidth="4" fill="none" />

                {/* Left wetland shore & right wetland shore reeds */}
                <path d="M 295 380 Q 312 438, 330 438 Q 348 438, 365 380" stroke="#6b705c" strokeWidth="2" strokeDasharray="2,5" fill="none" />
                <path d="M 645 380 Q 662 438, 680 438 Q 698 438, 715 380" stroke="#6b705c" strokeWidth="2" strokeDasharray="2,5" fill="none" />
              </g>
            ) : (
              // Artificial channel profile - vertical straight dykes/concrete walls in profile
              <g id="amenaged-landscape">
                {/* Flattened terrain, deeply dredged trapezoidal rectangular channels */}
                <path
                  d="M 0 380 L 220 380 L 240 450 L 440 450 L 450 380 L 580 380 L 590 450 L 790 450 L 810 380 L 1000 380 L 1000 500 L 0 500 Z"
                  fill="url(#groundGrad)"
                />
                
                {/* Concrete lining details around the channels */}
                <path d="M 220 380 L 240 450 L 440 450 L 450 380" stroke="#475569" strokeWidth="5" fill="none" />
                <path d="M 580 380 L 590 450 L 790 450 L 810 380" stroke="#475569" strokeWidth="5" fill="none" />
                
                {/* Concrete texture blocks */}
                <path d="M 220 380 L 240 450" stroke="#22252a" strokeWidth="3" />
                <path d="M 440 450 L 450 380" stroke="#22252a" strokeWidth="3" />
                <path d="M 580 380 L 590 450" stroke="#22252a" strokeWidth="3" />
                <path d="M 790 450 L 810 380" stroke="#22252a" strokeWidth="3" />

                {/* Flat grass top */}
                <path d="M 0 380 L 220 380" stroke="#6b705c" strokeWidth="6" fill="none" />
                <path d="M 450 380 L 580 380" stroke="#6b705c" strokeWidth="4" fill="none" />
                <path d="M 810 380 L 1000 380" stroke="#6b705c" strokeWidth="6" fill="none" />
              </g>
            )}

            {/* 3. DYNAMIC WATER LEVEL LAYERS */}
            {isNatural ? (
              // Natural Water Channels (Water Level controlled dynamically by state)
              <g id="natural-water-layers">
                {/* Left Channel Water Loop in Profile */}
                <clipPath id="leftChannelClip">
                  <path d="M 295 380 Q 312 438, 330 438 Q 348 438, 365 380 L 365 500 L 295 500 Z" />
                </clipPath>
                
                <g clipPath="url(#leftChannelClip)">
                  {/* Water volume filling */}
                  <rect
                    x="200"
                    y={waterYLeftChannel}
                    width="270"
                    height="120"
                    fill="url(#waterGradNatural)"
                    className="transition-all duration-700 ease-in-out"
                  />
                  {/* Floating particles or flow ripples near x=330 */}
                  <g className="opacity-45">
                    <line x1="290" y1={waterYLeftChannel + 10} x2="355" y2={waterYLeftChannel + 10} stroke="#ffffff" strokeWidth="2" strokeDasharray="4,6" className="animate-[dash_1.5s_linear_infinite]" />
                    <line x1="310" y1={waterYLeftChannel + 25} x2="360" y2={waterYLeftChannel + 25} stroke="#ffffff" strokeWidth="1.5" strokeDasharray="5,8" className="animate-[dash_2s_linear_infinite]" />
                  </g>
                </g>

                {/* Right Channel Water Loop in Profile */}
                <clipPath id="rightChannelClip">
                  <path d="M 645 380 Q 662 438, 680 438 Q 698 438, 715 380 L 715 500 L 645 500 Z" />
                </clipPath>

                <g clipPath="url(#rightChannelClip)">
                  <rect
                    x="560"
                    y={waterYRightChannel}
                    width="270"
                    height="120"
                    fill="url(#waterGradNatural)"
                    className="transition-all duration-700 ease-in-out"
                  />
                  {/* Floating particles or flow ripples near x=680 */}
                  <g className="opacity-45">
                    <line x1="640" y1={waterYRightChannel + 10} x2="705" y2={waterYRightChannel + 10} stroke="#ffffff" strokeWidth="2" strokeDasharray="4,6" className="animate-[dash_1.5s_linear_infinite]" />
                    <line x1="660" y1={waterYRightChannel + 25} x2="710" y2={waterYRightChannel + 25} stroke="#ffffff" strokeWidth="1.5" strokeDasharray="5,8" className="animate-[dash_2s_linear_infinite]" />
                  </g>
                </g>

                {/* FLOOD OVERLAY: If Crue phase is active in Natural, water expands softly over the entire central wetland island */}
                {phase === 'crue' && (
                  <motion.path
                    d="M 295 340 L 295 380 Q 312 438, 330 438 Q 348 438, 365 380 L 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 645 380 Q 662 438, 680 438 Q 698 438, 715 380 L 715 340 Z"
                    fill="url(#waterGradNatural)"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.82 }}
                    transition={{ duration: 0.8 }}
                    className="filter backdrop-blur-[1px]"
                  />
                )}

                {/* FINE FLOODWATER LAYER RECOVERING THE RIPISYLVE FORESTS (Left and Right margins) */}
                {phase === 'crue' && (
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.75 }}
                    transition={{ duration: 0.8 }}
                    className="pointer-events-none"
                  >
                    {/* Left forest floor covered with a thick water layer */}
                    <rect x="0" y="360" width="295" height="22" fill="url(#waterGradNatural)" />
                    <line x1="0" y1="360" x2="295" y2="360" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6,4" />
                    
                    {/* Right forest floor covered with a thick water layer */}
                    <rect x="715" y="360" width="285" height="22" fill="url(#waterGradNatural)" />
                    <line x1="715" y1="360" x2="1000" y2="360" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6,4" />
                  </motion.g>
                )}
                
                {/* Half flooded mud texture overlay for Decrue phase */}
                {phase === 'decrue' && (
                  <motion.path
                    d="M 458 383 Q 485 353, 515 353 Q 545 353, 572 383 Z"
                    fill="#2a2d34"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.35 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </g>
            ) : (
              // Artificial Water Channels (Deeper, fast straight flows)
              <g id="amenaged-water-layers">
                {/* Left artificial channel water */}
                <clipPath id="leftChannelClipAmen">
                  <path d="M 220 380 L 240 450 L 440 450 L 450 380 Z" />
                </clipPath>
                
                <g clipPath="url(#leftChannelClipAmen)">
                  <rect
                    x="210"
                    // In artificial channel, water rises very step-like
                    y={phase === 'etiage' ? 440 : phase === 'montee' ? 418 : phase === 'crue' ? 380 : 425}
                    width="250"
                    height="80"
                    fill="url(#waterGradNatural)"
                    className="transition-all duration-700 ease-in-out"
                  />
                  {/* Ultra fast arrows */}
                  <g className="opacity-70">
                    <line x1="250" y1="430" x2="380" y2="430" stroke="#ffffff" strokeWidth="3" strokeDasharray="20,10" className="animate-[dash_0.4s_linear_infinite]" />
                  </g>
                </g>

                {/* Right artificial channel water */}
                <clipPath id="rightChannelClipAmen">
                  <path d="M 580 380 L 590 450 L 790 450 L 810 380 Z" />
                </clipPath>

                <g clipPath="url(#rightChannelClipAmen)">
                  <rect
                    x="570"
                    y={phase === 'etiage' ? 440 : phase === 'montee' ? 418 : phase === 'crue' ? 380 : 425}
                    width="250"
                    height="80"
                    fill="url(#waterGradNatural)"
                    className="transition-all duration-700 ease-in-out"
                  />
                  <g className="opacity-70">
                    <line x1="610" y1="430" x2="740" y2="430" stroke="#ffffff" strokeWidth="3" strokeDasharray="20,10" className="animate-[dash_0.4s_linear_infinite]" />
                  </g>
                </g>

                {/* OVERFLOW DIKE IN FLOOD FOR ARTIFICIAL: Water spills over brutally to the left and right extreme edges, touching assets! */}
                {phase === 'crue' && (
                  <motion.g
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 0.8, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    {/* Water flowing over left and right onto the roads and banks */}
                    <rect x="0" y="375" width="225" height="15" fill="url(#waterGradAmenaged)" fillOpacity="0.7" />
                    <rect x="805" y="375" width="200" height="15" fill="url(#waterGradAmenaged)" fillOpacity="0.7" />
                    <rect x="448" y="375" width="134" height="15" fill="url(#waterGradAmenaged)" fillOpacity="0.7" />
                    {/* Warning alerts on left road */}
                    <circle cx="110" cy="360" r="12" fill="#ef4444" className="animate-ping absolute" />
                    <path d="M 110 348 L 110 372" stroke="#ffffff" strokeWidth="2" />
                  </motion.g>
                )}
              </g>
            )}

            {/* 4. VEGETATION AND HUMAN ELEMENTS (TREES, BIRDS, CARS) */}
            {/* Left Ripisylve Forest Area */}
            <g id="left-ripisylve" className={`transition-all duration-500 ${isNatural ? 'opacity-100' : 'opacity-10'}`}>
              {/* Group of Deciduous Trees corresponding to ripisylve from image */}
              {/* Tree 1 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="65" cy="325" rx="20" ry="25" fill="#6b705c" />
                <ellipse cx="60" cy="315" rx="15" ry="18" fill="#a5a58d" />
                <rect x="62" y="340" width="6" height="42" fill="#3a1e0f" />
              </g>
              {/* Tree 2 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="105" cy="310" rx="30" ry="35" fill="#4d5340" />
                <ellipse cx="100" cy="295" rx="25" ry="28" fill="#6b705c" />
                <rect x="101" y="335" width="8" height="47" fill="#3a1e0f" />
              </g>
              {/* Tree 3 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="140" cy="320" rx="22" ry="28" fill="#6b705c" />
                <ellipse cx="135" cy="310" rx="17" ry="20" fill="#a5a58d" />
                <rect x="137" y="338" width="6" height="44" fill="#3a1e0f" />
              </g>
              {/* Tree 4 closer to river bank */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="195" cy="340" rx="18" ry="22" fill="#4d5340" />
                <rect x="192" y="352" width="5" height="30" fill="#3a1e0f" />
              </g>
              {/* Wild bushes */}
              <circle cx="165" cy="375" r="10" fill="#6b705c" />
              <circle cx="178" cy="376" r="8" fill="#a5a58d" />
              <circle cx="45" cy="375" r="12" fill="#4d5340" />
            </g>

            {/* Human Assets on the left side - showing road / car */}
            {/* Appears concrete/grey if chenalised or partially natural in the margin */}
            <g id="human-assets" className="cursor-pointer" onClick={() => setSelectedLabel('human-assets')}>
              {/* Paved road area */}
              <path d="M 0 376 L 50 376 L 45 382 L 0 382 Z" fill="#64748b" />
              {/* Little car inspired by the original image (left of the ripisylve) */}
              <g id="small-car" className={`transition-transform duration-700 ${phase === 'crue' && !isNatural ? 'translate-y-[-10px] rotate-12' : ''}`}>
                <rect x="8" y="360" width="22" height="10" rx="2" fill="#2a2d34" />
                <rect x="14" y="354" width="12" height="8" rx="1" fill="#f0efeb" />
                <circle cx="13" cy="370" r="3" fill="#1e293b" />
                <circle cx="25" cy="370" r="3" fill="#1e293b" />
              </g>
              
              {!isNatural && (
                // Extra houses representing high risk human elements in modified version with dynamic flashing warning alert
                <g id="houses-amenaged" className="transition-all duration-300">
                  {/* Warning Glow behind houses during flooding */}
                  {phase === 'crue' && (
                    <circle cx="120" cy="330" r="60" fill="#ef4444" fillOpacity="0.25" className="animate-ping" style={{ animationDuration: '2s' }} />
                  )}

                  {/* House 1 */}
                  <g>
                    {/* The main wall turns to warning light pink in floods, indicating danger/wetness */}
                    <rect x="80" y="340" width="30" height="35" fill={phase === 'crue' ? '#fee2e2' : '#fdfcfb'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="2" className="transition-colors duration-700" />
                    {/* Roof turns red-hot alarm in severe floods */}
                    <polygon points="75,340 95,320 115,340" fill={phase === 'crue' ? '#ef4444' : '#efa090'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="1.5" className="transition-all duration-700" />
                    {/* Flashing warning windows */}
                    <rect x="86" y="346" width="6" height="6" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                    <rect x="98" y="346" width="6" height="6" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                    <rect x="92" y="358" width="6" height="17" fill="#1e293b" />
                  </g>

                  {/* House 2 */}
                  <g>
                    <rect x="130" y="342" width="25" height="33" fill={phase === 'crue' ? '#fee2e2' : '#fdfcfb'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="2" className="transition-colors duration-700" />
                    <polygon points="125,342 142,325 160,342" fill={phase === 'crue' ? '#ef4444' : '#efa090'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="1.5" className="transition-all duration-700" />
                    {/* Flashing warning windows */}
                    <rect x="135" y="348" width="5" height="5" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                    <rect x="146" y="348" width="5" height="5" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                  </g>

                  {/* Water rising submerging bottom of houses in crue */}
                  {phase === 'crue' && (
                    <g id="water-submersion-houses">
                      <rect x="73" y="365" width="95" height="11" fill="#38bdf8" fillOpacity="0.75" />
                      <path d="M 73 365 Q 85 363, 97 365 Q 109 367, 121 365 Q 133 363, 145 365 Q 157 367, 168 365 L 168 376 L 73 376 Z" fill="#0284c7" fillOpacity="0.85" />
                      {/* Critical Alarm Text / Sign */}
                      <g className="animate-bounce">
                        <rect x="92" y="295" width="56" height="16" rx="3" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />
                        <text x="120" y="306" fill="#ffffff" fontSize="7" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                          ⚠️ CRUE !
                        </text>
                      </g>
                    </g>
                  )}
                </g>
              )}
            </g>

            {/* Central Wetland Wild Trees on the Island */}
            {isNatural && (
              <g id="central-wetland-fauna-flora">
                {/* Wet Tree 1 */}
                <g className="cursor-pointer" onClick={() => setSelectedLabel('zone-humide')}>
                  <ellipse cx="385" cy="328" rx="20" ry="24" fill="#6b705c" />
                  <ellipse cx="380" cy="320" rx="14" ry="18" fill="#a5a58d" />
                  <rect x="382" y="344" width="6" height="30" fill="#2a2d34" />
                </g>

                {/* Wet Tree 2 */}
                <g className="cursor-pointer" onClick={() => setSelectedLabel('zone-humide')}>
                  <ellipse cx="495" cy="290" rx="24" ry="32" fill="#6b705c" />
                  <ellipse cx="490" cy="275" rx="18" ry="24" fill="#b7b7a4" />
                  <rect x="492" y="312" width="6" height="42" fill="#2a2d34" />
                </g>
                
                {/* Wet Tree 3 */}
                <g className="cursor-pointer" onClick={() => setSelectedLabel('zone-humide')}>
                  <ellipse cx="545" cy="310" rx="22" ry="28" fill="#6b705c" />
                  <rect x="542" y="325" width="6" height="34" fill="#2a2d34" />
                </g>

                {/* Reeds and tall grass (roselière) */}
                <path d="M 430 365 L 433 345 M 434 365 L 439 342 M 438 365 L 445 350 M 442 367 L 444 344" stroke="#6b705c" strokeWidth="2" />
                <path d="M 552 365 L 555 345 M 556 365 L 561 342 M 560 365 L 567 350" stroke="#6b705c" strokeWidth="2" />
                <path d="M 470 358 L 472 342 M 473 358 L 477 338 M 476 358 L 481 345" stroke="#6b705c" strokeWidth="2" />

                {/* HERONS / EGRETS standing in wetland - high-fidelity ecological detailing */}
                {/* Bird 1 */}
                <g id="heron-left" className="transition-transform duration-[1200ms]" style={{ transform: phase === 'crue' ? 'translateY(-15px)' : 'none' }}>
                  {/* Leg */}
                  <line x1="265" x2="265" y1="388" y2="408" stroke="#334155" strokeWidth="1.5" />
                  <line x1="265" x2="261" y1="408" y2="408" stroke="#334155" strokeWidth="1.5" />
                  {/* Body & neck */}
                  <ellipse cx="265" cy="382" rx="8" ry="5" fill="#fdfcfb" stroke="#cbd5e1" strokeWidth="0.5" />
                  <path d="M 269 380 Q 274 372, 273 366" fill="none" stroke="#fdfcfb" strokeWidth="2" strokeLinecap="round" />
                  {/* Head & beak */}
                  <circle cx="273" cy="365" r="2.5" fill="#fdfcfb" />
                  <line x1="274" y1="365" x2="281" y2="366" stroke="#b7b7a4" strokeWidth="1" />
                </g>

                {/* Bird 2 */}
                <g id="heron-center" className="transition-transform duration-[1200ms]" style={{ transform: phase === 'crue' ? 'translateY(-22px)' : 'none' }}>
                  <line x1="405" x2="405" y1="362" y2="378" stroke="#334155" strokeWidth="1.5" />
                  <ellipse cx="405" cy="356" rx="8" ry="5" fill="#fdfcfb" stroke="#cbd5e1" strokeWidth="0.5" />
                  <path d="M 409 354 Q 414 346, 413 340" fill="none" stroke="#fdfcfb" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="413" cy="339" r="2.5" fill="#fdfcfb" />
                  <line x1="414" y1="339" x2="421" y2="340" stroke="#b7b7a4" strokeWidth="1" />
                </g>
              </g>
            )}

            {/* Safe houses on the edges in the natural profile */}
            {isNatural && (
              <g id="safe-houses-natural" className="transition-all duration-300">
                {/* House on the Left (positioned safely on the elevated bank) */}
                <g className="cursor-pointer" onClick={() => setSelectedLabel('human-assets')}>
                  {/* Main wall */}
                  <rect x="25" y="348" width="22" height="32" fill="#fdfcfb" stroke="#2a2d34" strokeWidth="2" />
                  {/* Roof */}
                  <polygon points="20,348 36,332 52,348" fill="#efa090" stroke="#2a2d34" strokeWidth="1.5" />
                  {/* Small round window */}
                  <circle cx="36" cy="358" r="3" fill="#fef08a" />
                </g>

                {/* House on the Right (positioned safely on the elevated bank) */}
                <g className="cursor-pointer" onClick={() => setSelectedLabel('human-assets')}>
                  {/* Main wall */}
                  <rect x="955" y="348" width="22" height="32" fill="#fdfcfb" stroke="#2a2d34" strokeWidth="2" />
                  {/* Roof */}
                  <polygon points="950,348 966,332 982,348" fill="#efa090" stroke="#2a2d34" strokeWidth="1.5" />
                  {/* Small round window */}
                  <circle cx="966" cy="358" r="3" fill="#fef08a" />
                </g>

                {/* Safety Status Indicators above the houses during Crue phase */}
                {phase === 'crue' && (
                  <g className="animate-pulse">
                    {/* Left Safe Banner */}
                    <rect x="9" y="306" width="54" height="15" rx="2" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <text x="36" y="316" fill="#ffffff" fontSize="7" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                      🛡️ PROTÉGÉ
                    </text>
                    <line x1="36" y1="321" x2="36" y2="332" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />

                    {/* Right Safe Banner */}
                    <rect x="939" y="306" width="54" height="15" rx="2" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    <text x="966" y="316" fill="#ffffff" fontSize="7" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                      🛡️ PROTÉGÉ
                    </text>
                    <line x1="966" y1="321" x2="966" y2="332" stroke="#10b981" strokeWidth="1" strokeDasharray="2,2" />
                  </g>
                )}
              </g>
            )}

            {/* Right Ripisylve Forest Area */}
            <g id="right-ripisylve" className={`transition-all duration-500 ${isNatural ? 'opacity-100' : 'opacity-10'}`}>
              {/* Tree 1 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="855" cy="320" rx="20" ry="26" fill="#6b705c" />
                <ellipse cx="850" cy="310" rx="15" ry="18" fill="#a5a58d" />
                <rect x="852" y="336" width="6" height="46" fill="#3a1e0f" />
              </g>
              {/* Tree 2 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="895" cy="330" rx="24" ry="28" fill="#4d5340" />
                <ellipse cx="890" cy="315" rx="18" ry="22" fill="#6b705c" />
                <rect x="892" y="348" width="6" height="34" fill="#3a1e0f" />
              </g>
              {/* Tree 3 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="935" cy="315" rx="28" ry="34" fill="#6b705c" />
                <ellipse cx="930" cy="300" rx="22" ry="28" fill="#a5a58d" />
                <rect x="931" y="338" width="8" height="44" fill="#3a1e0f" />
              </g>
              {/* Tree 4 */}
              <g className="cursor-pointer" onClick={() => setSelectedLabel('ripisylve')}>
                <ellipse cx="975" cy="335" rx="18" ry="22" fill="#4d5340" />
                <rect x="972" y="348" width="5" height="34" fill="#3a1e0f" />
              </g>
              {/* Bushes */}
              <circle cx="825" cy="376" r="10" fill="#6b705c" />
              <circle cx="833" cy="378" r="8" fill="#a5a58d" />
              <circle cx="915" cy="375" r="11" fill="#4d5340" />
            </g>

            {/* 5. INTERACTIVE HOTSPOT BUTTONS/LABELS (Matching Annotations) */}
            <g id="annotations-labels">
              {/* Ripisylve Left Label */}
              <g 
                className="cursor-pointer group"
                onClick={() => setSelectedLabel('ripisylve')}
              >
                <rect 
                  x="120" 
                  y="405" 
                  width="85" 
                  height="26" 
                  rx="2" 
                  fill={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} 
                  className="transition-colors group-hover:fill-brand-sage"
                />
                <text x="162" y="422" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                  RIPISYLVE
                </text>
                <line x1="162" y1="405" x2="162" y2="365" stroke={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
              </g>

              {/* Lit Mineur Left Label */}
              <g 
                className="cursor-pointer group"
                onClick={() => setSelectedLabel('lit-mineur')}
              >
                <rect 
                  x="300" 
                  y="450" 
                  width="100" 
                  height="26" 
                  rx="2" 
                  fill={selectedLabel === 'lit-mineur' ? '#6b705c' : '#2a2d34'} 
                  className="transition-colors group-hover:fill-brand-sage"
                />
                <text x="350" y="467" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                  LIT MINEUR
                </text>
                <line x1="350" y1="450" x2="350" y2={waterYLeftChannel + 15} stroke={selectedLabel === 'lit-mineur' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
              </g>

              {/* Lit Mineur Right Label */}
              <g 
                className="cursor-pointer group"
                onClick={() => setSelectedLabel('lit-mineur')}
              >
                <rect 
                  x="595" 
                  y="450" 
                  width="100" 
                  height="26" 
                  rx="2" 
                  fill={selectedLabel === 'lit-mineur' ? '#6b705c' : '#2a2d34'} 
                  className="transition-colors group-hover:fill-brand-sage"
                />
                <text x="645" y="467" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                  LIT MINEUR
                </text>
                <line x1="645" y1="450" x2="645" y2={waterYRightChannel + 15} stroke={selectedLabel === 'lit-mineur' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
              </g>

              {/* Central Zone Humide Label */}
              {isNatural && (
                <g 
                  className="cursor-pointer group"
                  onClick={() => setSelectedLabel('zone-humide')}
                >
                  <rect 
                    x="430" 
                    y="255" 
                    width="170" 
                    height="26" 
                    rx="2" 
                    fill={selectedLabel === 'zone-humide' ? '#6b705c' : '#2a2d34'} 
                    className="transition-colors group-hover:fill-brand-sage"
                  />
                  <text x="515" y="272" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                    ZONE HUMIDE / LIT MAJEUR
                  </text>
                  <line x1="515" y1="281" x2="515" y2="340" stroke={selectedLabel === 'zone-humide' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
                </g>
              )}

              {/* Ripisylve Right Label */}
              <g 
                className="cursor-pointer group"
                onClick={() => setSelectedLabel('ripisylve')}
              >
                <rect 
                  x="790" 
                  y="405" 
                  width="85" 
                  height="26" 
                  rx="2" 
                  fill={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} 
                  className="transition-colors group-hover:fill-brand-sage"
                />
                <text x="832" y="422" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">
                  RIPISYLVE
                </text>
                <line x1="832" y1="405" x2="832" y2="365" stroke={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
              </g>
            </g>
          </svg>
        </div>

        {/* Legend / Tip overlay */}
        <div className="relative z-10 flex gap-2 justify-between items-center text-xs text-brand-sage pt-3 border-t border-brand-ink/20">
          <div className="flex items-center gap-1.5 font-sans">
            <Info className="w-3.5 h-3.5 text-brand-ink" />
            <span>Astuce : interagir avec les étiquettes noires pour observer les dynamiques hydrogéologiques de chaque zone.</span>
          </div>
          <div className="font-mono bg-brand-panel border border-brand-ink/20 text-brand-ink px-2.5 py-0.5 text-[9px] uppercase font-bold hidden sm:inline-block">
            Perspective de Coupe 2D
          </div>
        </div>
      </div>

      {/* Scientific Explanation Card Column */}
      <div className="w-full lg:w-80 flex flex-col gap-4">
        {/* State Indicators */}
        <div className="bg-white rounded-sm p-4 border-2 border-brand-ink shadow-sm flex flex-col gap-3">
          <h4 className="font-serif font-bold uppercase italic text-brand-ink text-sm border-b border-brand-ink/10 pb-2">
            Indicateurs SVT
          </h4>
          
          {/* Hydrologic speed gage */}
          <div>
            <div className="flex justify-between text-xs font-mono font-bold text-brand-sage mb-1">
              <span>Vitesse de l'eau</span>
              <span className="text-brand-ink">{data.flowSpeed} m/s</span>
            </div>
            <div className="w-full h-2 bg-brand-panel border border-brand-ink/20 rounded-sm overflow-hidden">
              <motion.div 
                className="h-full bg-brand-ink"
                initial={{ width: '0%' }}
                animate={{ width: `${(data.flowSpeed / 10) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Sponge buffer absorption level */}
          <div>
            <div className="flex justify-between text-xs font-mono font-bold text-brand-sage mb-1">
              <span>Rétention lit majeur</span>
              <span className="text-brand-ink">{data.spongeSaturation}%</span>
            </div>
            <div className="w-full h-2 bg-brand-panel border border-brand-ink/20 rounded-sm overflow-hidden">
              <motion.div 
                className="h-full bg-brand-sage"
                initial={{ width: '0%' }}
                animate={{ width: `${data.spongeSaturation}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          {/* Flooding threat indicator */}
          <div className="pt-2 flex items-center justify-between border-t border-brand-ink/10">
            <span className="text-xs font-mono font-bold text-brand-sage">Risque de crue :</span>
            <span className="px-2.5 py-0.5 border border-brand-ink bg-brand-panel text-[10px] font-mono font-bold uppercase text-brand-ink">
              {data.riskLevel}
            </span>
          </div>
        </div>

        {/* Selected annotation interactive detail overlay */}
        <AnimatePresence mode="wait">
          {selectedLabel && labelDescriptions[selectedLabel] ? (
            <motion.div
              key={selectedLabel}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-brand-panel rounded-sm p-4 border-2 border-brand-ink shadow-sm flex flex-col gap-2.5 relative"
            >
              <button
                onClick={() => setSelectedLabel(null)}
                className="absolute top-2.5 right-2.5 text-brand-sage hover:text-brand-ink text-[9px] uppercase font-mono font-bold border border-brand-ink/30 px-2 py-0.5 bg-white cursor-pointer"
              >
                ✕ Fermer
              </button>
              <div className="flex items-center gap-2 text-brand-ink font-serif font-bold italic text-sm">
                {labelDescriptions[selectedLabel].title}
              </div>
              <p className="text-xs text-brand-sage font-sans leading-relaxed">
                {labelDescriptions[selectedLabel].desc}
              </p>
              <div className="bg-white p-3 border border-brand-ink/20 text-xs text-brand-ink font-sans leading-relaxed italic">
                {labelDescriptions[selectedLabel].role}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="no-label"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-[#FCFBFA] rounded-sm p-6 border border-brand-ink/25 flex flex-col items-center justify-center text-center py-10 gap-3"
            >
              <HelpCircle className="w-8 h-8 text-brand-wood stroke-[1.5]" />
              <div className="text-xs font-mono text-brand-sage">
                Sélectionnez un élément sur le diagramme de profil pour décoder sa fonction hydrologique.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fullscreen Overlay Modal for Simulation Profile */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#FDFCFB]/95 backdrop-blur-sm flex flex-col p-6 overflow-y-auto"
          >
            {/* Fullscreen Top Header Bar */}
            <div className="flex flex-wrap items-center justify-between pb-4 border-b border-brand-ink/10 mb-6 shrink-0 gap-4">
              <div className="flex items-center gap-2">
                <Trees className="w-6 h-6 text-brand-sage" />
                <div>
                  <h3 className="font-serif font-bold text-brand-ink text-lg uppercase italic leading-none">
                    Simulation Interactive en Plein Écran
                  </h3>
                  <p className="text-[11px] text-brand-sage font-sans mt-1">
                    Analysez de façon vivante l'hydromorphologie et les aménagements de la vallée
                  </p>
                </div>
              </div>

              {/* Dynamic Interactive Toggles in Fullscreen */}
              <div className="flex items-center gap-4">
                {setRiverType && (
                  <div className="flex bg-brand-panel p-1 rounded-sm border border-brand-ink/20 shrink-0 gap-1 text-xs font-mono font-bold">
                    <button
                      onClick={() => {
                        setRiverType('naturel');
                        setSelectedLabel(null);
                      }}
                      className={`px-3 py-1.5 rounded-sm transition-all select-none cursor-pointer ${
                        isNatural 
                          ? 'bg-brand-ink text-white' 
                          : 'text-brand-sage hover:text-brand-ink'
                      }`}
                    >
                      🌳 Cours Naturel
                    </button>
                    <button
                      onClick={() => {
                        setRiverType('amenage');
                        setSelectedLabel(null);
                      }}
                      className={`px-3 py-1.5 rounded-sm transition-all select-none cursor-pointer ${
                        !isNatural 
                          ? 'bg-brand-ink text-white' 
                          : 'text-brand-sage hover:text-brand-ink'
                      }`}
                    >
                      🧱 Chenalisé (Béton)
                    </button>
                  </div>
                )}

                <button
                  onClick={() => setIsFullscreen(false)}
                  className="px-4 py-2 bg-brand-ink hover:bg-brand-sage text-white rounded-sm font-mono font-bold uppercase text-xs flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  Quitter le Plein Écran
                </button>
              </div>
            </div>

            {/* Quick Simulation Phase Selector for Fullscreen Mode */}
            {setPhase && (
              <div className="bg-brand-panel border border-brand-ink/15 p-3 rounded-sm mb-6 flex flex-wrap gap-2 items-center justify-between">
                <span className="text-[10px] uppercase font-mono font-bold text-brand-sage tracking-wider">
                  Changer de phase hydrologique en plein écran :
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['etiage', 'montee', 'crue', 'decrue'] as SimulationPhase[]).map((p) => {
                    const isSelected = phase === p;
                    const labels: Record<SimulationPhase, { title: string; emoji: string }> = {
                      etiage: { title: 'Étiage', emoji: '☀️' },
                      montee: { title: 'Montée d\'eau', emoji: '🌧️' },
                      crue: { title: 'Pic de Crue', emoji: '⛈️' },
                      decrue: { title: 'Décrue', emoji: '📉' },
                    };
                    return (
                      <button
                        key={p}
                        onClick={() => {
                          setPhase(p);
                        }}
                        className={`px-4 py-1.5 text-xs font-mono font-bold uppercase rounded-sm border transition-all cursor-pointer select-none flex items-center gap-1.5 ${
                          isSelected
                            ? 'border-brand-ink bg-white text-brand-ink shadow-sm'
                            : 'border-slate-300 bg-transparent text-brand-sage hover:text-brand-ink hover:bg-white/50'
                        }`}
                      >
                        <span>{labels[p].emoji}</span>
                        {labels[p].title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Main Interactive Space */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* Giant SVG Simulation Component (8 cols) */}
              <div className="lg:col-span-8 bg-white rounded-sm p-6 border-2 border-brand-ink shadow-sm relative flex flex-col justify-center overflow-hidden max-h-[65vh]">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#F4F4F1_1px,transparent_1px),linear-gradient(to_bottom,#F4F4F1_1px,transparent_1px)] bg-[size:5rem_5rem] opacity-40 pointer-events-none" />
                
                {/* Lit Majeur indicator spanning across */}
                <div className="relative z-10 w-full flex justify-center mb-4">
                  <div className="bg-brand-panel text-brand-ink border border-brand-ink text-[11px] font-mono uppercase tracking-widest px-6 py-2 rounded-sm flex items-center gap-1.5 shadow-sm">
                    <span>&larr;</span> {isNatural ? 'ZONE HUMIDE D\'EXPANSION INONDABLE (LIT MAJEUR NATUREL)' : 'LIT MAJEUR COUCHÉ/AMÉNAGÉ (SANS PROTECTION ÉPONGE)'} <span>&rarr;</span>
                  </div>
                </div>

                <div className="relative w-full aspect-[2/1] my-auto">
                  <svg
                    id="simulation-svg-fullscreen"
                    viewBox="0 0 1000 500"
                    className="w-full h-full select-none"
                    style={{ filter: 'drop-shadow(0 2px 4px rgba(42, 45, 52, 0.08))' }}
                  >
                    {/* Definitions for gradients and patterns inside FS Svg */}
                    <defs>
                      <linearGradient id="skyGradFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fdfcfb" />
                        <stop offset="100%" stopColor="#f0efeb" />
                      </linearGradient>
                      <linearGradient id="groundGradFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a5a58d" />
                        <stop offset="20%" stopColor="#6b705c" />
                        <stop offset="100%" stopColor="#2a2d34" />
                      </linearGradient>
                      <linearGradient id="concreteGradFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#cbced2" />
                        <stop offset="100%" stopColor="#64748b" />
                      </linearGradient>
                      <linearGradient id="waterGradNaturalFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.95" />
                      </linearGradient>
                      <linearGradient id="waterGradAmenagedFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f87171" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#dc2626" stopOpacity="0.95" />
                      </linearGradient>
                      <linearGradient id="wetlandDampFs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#b7b7a4" />
                        <stop offset="100%" stopColor="#6b705c" />
                      </linearGradient>
                      <pattern id="soilPatternFs" width="20" height="20" patternUnits="userSpaceOnUse">
                        <line x1="0" y1="20" x2="20" y2="0" stroke="#6b705c" strokeOpacity="0.15" strokeWidth="2" />
                      </pattern>
                    </defs>

                    <rect width="1000" height="500" rx="4" fill="url(#skyGradFs)" fillOpacity="0.15" />

                    {isNatural ? (
                      <g id="natural-meander-background-fs" className="transition-opacity duration-700">
                        <rect x="0" y="90" width="1000" height="290" fill="#f5f4ef" />
                        <path d="M 0 100 Q 250 112, 490 112 L 490 380 L 0 380 Z" fill="#EBE9D4" />
                        <path d="M 450 112 Q 725 112, 1000 100 L 1000 380 L 450 380 Z" fill="#E1DFCA" />
                        <path
                          d="M 500 100 C 485 110, 435 130, 450 165"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth={phase === 'etiage' ? 2 : phase === 'montee' ? 4 : phase === 'crue' ? 7 : 3}
                          strokeLinecap="round"
                        />
                        <path
                          d="M 510 100 C 525 110, 575 130, 560 165"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth={phase === 'etiage' ? 2 : phase === 'montee' ? 4 : phase === 'crue' ? 7 : 3}
                          strokeLinecap="round"
                        />
                        <path
                          d="M 450 165 C 470 205, 590 205, 608 262"
                          fill="none"
                          stroke="#02b4c7"
                          strokeWidth={phase === 'etiage' ? 4 : phase === 'montee' ? 7 : phase === 'crue' ? 12 : 5}
                          strokeLinecap="round"
                        />
                        <path
                          d="M 560 165 C 540 205, 420 205, 402 262"
                          fill="none"
                          stroke="#02b4c7"
                          strokeWidth={phase === 'etiage' ? 4 : phase === 'montee' ? 7 : phase === 'crue' ? 12 : 5}
                          strokeLinecap="round"
                        />
                        <path
                          d="M 608 262 C 625 310, 410 325, 330 380"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth={phase === 'etiage' ? 7 : phase === 'montee' ? 12 : phase === 'crue' ? 20 : 9}
                          strokeLinecap="round"
                        />
                        <path
                          d="M 402 262 C 385 310, 600 325, 680 380"
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth={phase === 'etiage' ? 7 : phase === 'montee' ? 12 : phase === 'crue' ? 20 : 9}
                          strokeLinecap="round"
                        />
                        
                        {/* Flow direction indicators */}
                        <g opacity="0.45">
                          <path
                            d="M 450 165 C 470 205, 590 205, 608 262"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            strokeDasharray="8,10"
                            className={`opacity-60 ${phase === 'crue' ? 'animate-[dash_0.8s_linear_infinite]' : 'animate-[dash_2.5s_linear_infinite]'}`}
                          />
                          <path
                            d="M 402 262 C 385 310, 600 325, 680 380"
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            strokeDasharray="8,10"
                            className={`opacity-60 ${phase === 'crue' ? 'animate-[dash_0.8s_linear_infinite]' : 'animate-[dash_2.5s_linear_infinite]'}`}
                          />
                        </g>

                        {/* Foreground river connection */}
                        <path
                          d="M 330 380 Q 500 450, 680 380"
                          fill="none"
                          stroke="url(#waterGradNaturalFs)"
                          strokeWidth={phase === 'etiage' ? 12 : phase === 'montee' ? 24 : phase === 'crue' ? 44 : 16}
                        />
                        <path
                          d="M 330 380 Q 500 450, 680 380"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeDasharray="10,12"
                          className={`opacity-75 ${phase === 'crue' ? 'animate-[dash_1s_linear_infinite]' : 'animate-[dash_3s_linear_infinite]'}`}
                        />
                        
                        {/* Forest Trees (Left bank) */}
                        <g id="natural-forest-flora-fs">
                          <rect x="20" y="270" width="10" height="20" fill="#713f12" />
                          <circle cx="25" cy="260" r="18" fill="#15803d" />
                          <rect x="70" y="280" width="8" height="15" fill="#713f12" />
                          <circle cx="74" cy="270" r="14" fill="#166534" />
                          <circle cx="50" cy="290" r="20" fill="#a1a1aa" fillOpacity="0.05" />
                        </g>
                        {/* Forest Trees (Right bank) */}
                        <g id="natural-forest-right-fs">
                          <rect x="910" y="270" width="10" height="20" fill="#713f12" />
                          <circle cx="915" cy="260" r="18" fill="#15803d" />
                          <rect x="850" y="280" width="8" height="15" fill="#713f12" />
                          <circle cx="854" cy="270" r="14" fill="#166534" />
                        </g>
                      </g>
                    ) : (
                      // Articiel meander background
                      <g id="amenaged-straight-background-fs" className="transition-opacity duration-700">
                        <rect x="0" y="90" width="1000" height="290" fill="#efebe4" />
                        <path d="M 450 100 L 430 380 L 570 380 L 550 100 Z" fill="#b1a7a6" />
                        <path
                          d="M 500 100 L 500 380"
                          fill="none"
                          stroke="url(#waterGradAmenagedFs)"
                          strokeWidth={phase === 'etiage' ? 14 : phase === 'montee' ? 32 : phase === 'crue' ? 64 : 22}
                        />
                        <path
                          d="M 500 100 L 500 380"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeDasharray="8,10"
                          className={`opacity-75 ${phase === 'crue' ? 'animate-[dash_0.5s_linear_infinite]' : 'animate-[dash_1.5s_linear_infinite]'}`}
                        />
                        <line x1="450" y1="100" x2="430" y2="380" stroke="#7f7f7f" strokeWidth="3" />
                        <line x1="550" y1="100" x2="570" y2="380" stroke="#7f7f7f" strokeWidth="3" />
                      </g>
                    )}

                    {/* Valley solid profile */}
                    {isNatural ? (
                      <g id="natural-valley-profile-fs">
                        <path
                          d="M 0 380 H 295 Q 312 438, 330 438 Q 348 438, 365 380 L 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 645 380 Q 662 438, 680 438 Q 698 438, 715 380 H 1000 V 500 H 0 Z"
                          fill="url(#groundGradFs)"
                          stroke="#2A2D34"
                          strokeWidth="2"
                        />
                        <path
                          d="M 0 380 H 295 Q 312 438, 330 438 Q 348 438, 365 380 L 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 645 380 Q 662 438, 680 438 Q 698 438, 715 380 H 1000 V 500 H 0 Z"
                          fill="url(#soilPatternFs)"
                          fillOpacity="0.4"
                        />
                        <rect
                          x="0"
                          y="380"
                          width="1000"
                          height="120"
                          fill={phase === 'crue' || phase === 'decrue' ? 'url(#wetlandDampFs)' : '#b7b7a4'}
                          fillOpacity={phase === 'crue' ? 0.8 : phase === 'decrue' ? 0.45 : 0.1}
                          className="transition-all duration-700 pointer-events-none"
                        />

                        {/* Foreground water levels */}
                        <rect x="295" y={waterYLeftChannel} width="70" height={waterHeightLeft} fill="url(#waterGradNaturalFs)" className="transition-all duration-700" />
                        <rect x="645" y={waterYRightChannel} width="70" height={waterHeightRight} fill="url(#waterGradNaturalFs)" className="transition-all duration-700" />

                        <path d={`M 295 ${waterYLeftChannel} H 365 L 365 438 H 295 Z`} fill="url(#waterGradNaturalFs)" className="transition-all duration-700 pointer-events-none opacity-40" />
                        <path d={`M 645 ${waterYRightChannel} H 715 L 715 438 H 645 Z`} fill="url(#waterGradNaturalFs)" className="transition-all duration-700 pointer-events-none opacity-40" />

                        {phase === 'crue' && (
                          <motion.path
                            d="M 295 340 L 295 380 Q 312 438, 330 438 Q 348 438, 365 380 L 460 380 Q 485 348, 515 348 Q 545 348, 570 380 L 645 380 Q 662 438, 680 438 Q 698 438, 715 380 L 715 340 Z"
                            fill="url(#waterGradNaturalFs)"
                            stroke="#38bdf8"
                            strokeWidth="1.5"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.82 }}
                            transition={{ duration: 0.8 }}
                          />
                        )}

                        {phase === 'crue' && (
                          <motion.g
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.75 }}
                            transition={{ duration: 0.8 }}
                            className="pointer-events-none"
                          >
                            <rect x="0" y="360" width="295" height="22" fill="url(#waterGradNaturalFs)" />
                            <line x1="0" y1="360" x2="295" y2="360" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6,4" />
                            <rect x="715" y="360" width="285" height="22" fill="url(#waterGradNaturalFs)" />
                            <line x1="715" y1="360" x2="1000" y2="360" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6,4" />
                          </motion.g>
                        )}
                      </g>
                    ) : (
                      <g id="amenaged-valley-profile-fs">
                        <path
                          d="M 0 380 H 330 L 350 455 H 650 L 670 380 H 1000 V 500 H 0 Z"
                          fill="url(#concreteGradFs)"
                          stroke="#2A2D34"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M 330 380 L 350 455 H 650 L 670 380 Z"
                          fill="#475569"
                          stroke="#1e293b"
                          strokeWidth="2"
                        />
                        <rect
                          x={phase === 'crue' ? '0' : '345'}
                          y={phase === 'etiage' ? '440' : phase === 'montee' ? '418' : phase === 'crue' ? '310' : '425'}
                          width={phase === 'crue' ? '1000' : '310'}
                          height={phase === 'etiage' ? '15' : phase === 'montee' ? '37' : phase === 'crue' ? '190' : '30'}
                          fill="url(#waterGradAmenagedFs)"
                          className="transition-all duration-700"
                        />
                        <line x1="330" y1="380" x2="350" y2="455" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,3" />
                        <line x1="670" y1="380" x2="650" y2="455" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3,3" />
                      </g>
                    )}

                    {/* Flora & assets */}
                    {isNatural ? (
                      <g id="natural-ripisylve-plants-fs" className="transition-all">
                        <ellipse cx="120" cy="378" rx="8" ry="3" fill="#3f6212" />
                        <ellipse cx="220" cy="378" rx="8" ry="3" fill="#3f6212" />
                        <circle cx="215" cy="375" r="5" fill="#4d7c0f" />
                        <ellipse cx="800" cy="378" rx="10" ry="4" fill="#3f6212" />

                        <g id="swamp-trees-left-fs">
                          <rect x="250" y="320" width="10" height="60" fill="#7c2d12" stroke="#2a2d34" strokeWidth="1.5" />
                          <circle cx="255" cy="310" r="28" fill="#15803d" stroke="#2a2d34" strokeWidth="1.5" />
                          <circle cx="270" cy="320" r="20" fill="#166534" stroke="#2a2d34" strokeWidth="1" />
                        </g>

                        <g id="swamp-trees-right-fs">
                          <rect x="735" y="325" width="10" height="55" fill="#7c2d12" stroke="#2a2d34" strokeWidth="1.5" />
                          <circle cx="740" cy="310" r="28" fill="#15803d" stroke="#2a2d34" strokeWidth="1.5" />
                        </g>

                        <g id="heron-left-fs" className="transition-transform duration-[1200ms]" style={{ transform: phase === 'crue' ? 'translateY(-15px)' : 'none' }}>
                          <path d="M 120 310 Q 125 305, 130 310 Q 135 305, 140 310" fill="none" stroke="#2A2D34" strokeWidth="1.5" />
                        </g>
                        <g id="heron-center-fs" className="transition-transform duration-[1200ms]" style={{ transform: phase === 'crue' ? 'translateY(-22px)' : 'none' }}>
                          <path d="M 460 270 Q 465 265, 470 270 Q 475 265, 480 270" fill="none" stroke="#2A2D34" strokeWidth="1.5" />
                          <path d="M 490 255 Q 495 250, 500 255 Q 505 250, 510 255" fill="none" stroke="#2A2D34" strokeWidth="1.5" />
                        </g>
                      </g>
                    ) : (
                      <g id="civilian-structures-at-risk-fs">
                        <g id="left-houses-group-fs">
                          <rect x="80" y="340" width="30" height="35" fill={phase === 'crue' ? '#fee2e2' : '#fdfcfb'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="2" className="transition-colors duration-700" />
                          <polygon points="75,340 95,320 115,340" fill={phase === 'crue' ? '#ef4444' : '#efa090'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="1.5" className="transition-all duration-700" />
                          <rect x="86" y="346" width="6" height="6" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                          <rect x="98" y="346" width="6" height="6" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                        </g>

                        <g id="right-houses-group-fs">
                          <rect x="130" y="342" width="25" height="33" fill={phase === 'crue' ? '#fee2e2' : '#fdfcfb'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="2" className="transition-colors duration-700" />
                          <polygon points="125,342 142,325 160,342" fill={phase === 'crue' ? '#ef4444' : '#efa090'} stroke={phase === 'crue' ? '#ef4444' : '#2a2d34'} strokeWidth="1.5" className="transition-all duration-700" />
                          <rect x="135" y="348" width="5" height="5" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                          <rect x="146" y="348" width="5" height="5" fill={phase === 'crue' ? '#ef4444' : '#fef08a'} className={phase === 'crue' ? 'animate-alert-blink' : ''} />
                        </g>

                        <path d="M 0 380 H 330 V 420 H 0 Z" fill="#94a3b8" fillOpacity="0.25" />
                        <path d="M 670 380 H 1000 V 420 H 0 Z" fill="#94a3b8" fillOpacity="0.25" />

                        <g transform="translate(850, 310)">
                          <line x1="20" y1="0" x2="20" y2="70" stroke="#2a2d34" strokeWidth="2" />
                          <line x1="5" y1="15" x2="35" y2="15" stroke="#2a2d34" strokeWidth="1.5" />
                          <line x1="8" y1="15" x2="8" y2="25" stroke="#475569" strokeWidth="1" />
                          <line x1="32" y1="15" x2="32" y2="25" stroke="#475569" strokeWidth="1" />
                        </g>

                        {phase === 'crue' && (
                          <g transform="translate(95, 290)">
                            <circle cx="0" cy="0" r="12" fill="#ef4444" fillOpacity="0.4" className="animate-ping" />
                            <circle cx="0" cy="0" r="4" fill="#ef4444" />
                          </g>
                        )}
                      </g>
                    )}

                    {/* Interactive overlay labels */}
                    <g id="svg-labels-overlay-group-fs">
                      {isNatural ? (
                        <>
                          <g className="cursor-pointer group" onClick={() => setSelectedLabel('lit-majeur')}>
                            <rect x="430" y="255" width="170" height="26" rx="2" fill={selectedLabel === 'lit-majeur' ? '#6b705c' : '#2a2d34'} className="transition-colors group-hover:fill-brand-sage" />
                            <text x="515" y="272" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">ZONE HUMIDE / LIT MAJEUR</text>
                            <line x1="515" y1="281" x2="515" y2="340" stroke={selectedLabel === 'lit-majeur' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
                          </g>
                          <g className="cursor-pointer group" onClick={() => setSelectedLabel('ripisylve')}>
                            <rect x="790" y="405" width="85" height="26" rx="2" fill={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} className="transition-colors group-hover:fill-brand-sage" />
                            <text x="832" y="422" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">RIPISYLVE</text>
                            <line x1="832" y1="405" x2="832" y2="365" stroke={selectedLabel === 'ripisylve' ? '#6b705c' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
                          </g>
                        </>
                      ) : (
                        <g className="cursor-pointer group" onClick={() => setSelectedLabel('human-assets')}>
                          <rect x="65" y="270" width="130" height="26" rx="2" fill={selectedLabel === 'human-assets' ? '#ef4444' : '#2a2d34'} className="transition-colors group-hover:fill-red-500" />
                          <text x="130" y="287" fill="#ffffff" fontSize="9" fontFamily="Space Mono" fontWeight="bold" textAnchor="middle">COMPRESSÉ / RETRÉCI</text>
                          <line x1="130" y1="296" x2="130" y2="340" stroke={selectedLabel === 'human-assets' ? '#ef4444' : '#2a2d34'} strokeWidth="1.5" strokeDasharray="3,3" />
                        </g>
                      )}
                    </g>
                  </svg>
                </div>

                <div className="relative z-10 flex gap-2 justify-between items-center text-xs text-brand-sage pt-3 border-t border-brand-ink/20">
                  <div className="flex items-center gap-1.5 font-sans">
                    <Info className="w-3.5 h-3.5 text-brand-ink" />
                    <span>Astuce : interagir avec les étiquettes noires pour observer les dynamiques hydrogéologiques de chaque zone.</span>
                  </div>
                  <div className="font-mono bg-brand-panel border border-brand-ink/20 text-brand-ink px-2.5 py-0.5 text-[9px] uppercase font-bold">
                    Coupe 2D de la Vallée (Plein Écran)
                  </div>
                </div>
              </div>

              {/* Sidebar metrics in Fullscreen (4 cols) */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* SVT Indicators Card */}
                <div className="bg-white rounded-sm p-6 border-2 border-brand-ink shadow-sm flex flex-col gap-5">
                  <span className="text-[10px] font-mono font-bold uppercase text-brand-sage tracking-widest block border-b border-brand-ink/10 pb-1.5">MESURES & INDICATEURS SVT</span>
                  
                  {/* Water flow speed indicator */}
                  <div>
                    <div className="flex justify-between text-xs font-mono font-bold text-brand-sage mb-1.5">
                      <span>Vitesse de l'écoulement</span>
                      <span className="text-brand-ink font-mono font-extrabold">{data.flowSpeed} m/s</span>
                    </div>
                    <div className="w-full h-3 bg-brand-panel border border-brand-ink/25 rounded-sm overflow-hidden">
                      <motion.div 
                        className="h-full bg-brand-ink"
                        initial={{ width: '0%' }}
                        animate={{ width: `${(data.flowSpeed / 10) * 100}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Sponge water retention saturation */}
                  <div>
                    <div className="flex justify-between text-xs font-mono font-bold text-brand-sage mb-1.5">
                      <span>Rétention naturelle d'eau</span>
                      <span className="text-brand-ink font-mono font-extrabold">{data.spongeSaturation}%</span>
                    </div>
                    <div className="w-full h-3 bg-brand-panel border border-brand-ink/25 rounded-sm overflow-hidden">
                      <motion.div 
                        className="h-full bg-brand-sage"
                        initial={{ width: '0%' }}
                        animate={{ width: `${data.spongeSaturation}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>

                  {/* Risk Level gauge */}
                  <div className="pt-3 border-t border-brand-ink/10 flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-brand-sage uppercase">Risque en aval :</span>
                    <span className={`px-3.5 py-1 border-2 font-mono font-bold uppercase rounded-sm ${
                      data.riskLevel === 'Faible' 
                        ? 'bg-green-50 border-emerald-600 text-emerald-800' 
                        : data.riskLevel === 'Modéré'
                        ? 'bg-yellow-50 border-yellow-600 text-yellow-800'
                        : 'bg-red-50 border-red-600 text-red-800 animate-pulse'
                    }`}>
                      {data.riskLevel}
                    </span>
                  </div>
                </div>

                {/* Selected Label Card / Pedagogical info in Fullscreen */}
                <div className="flex-1 flex flex-col">
                  {selectedLabel && labelDescriptions[selectedLabel] ? (
                    <div className="bg-brand-panel rounded-sm p-6 border-2 border-brand-ink shadow-sm flex flex-col gap-4 relative flex-1">
                      <button
                        onClick={() => setSelectedLabel(null)}
                        className="absolute top-4 right-4 text-brand-sage hover:text-brand-ink text-[10px] uppercase font-mono font-bold border border-brand-ink/30 px-2 py-1 bg-white cursor-pointer"
                      >
                        ✕ Fermer
                      </button>
                      
                      <span className="text-[10px] font-mono font-bold text-brand-sage uppercase tracking-wider">ZONE ÉTUDIÉE</span>
                      <div className="text-brand-ink font-serif font-bold italic text-base leading-none">
                        {labelDescriptions[selectedLabel].title}
                      </div>
                      
                      <p className="text-xs text-brand-sage font-sans leading-relaxed">
                        {labelDescriptions[selectedLabel].desc}
                      </p>
                      
                      <div className="bg-white p-4 border border-brand-ink/20 text-xs text-brand-ink font-sans leading-relaxed italic rounded-sm shadow-sm">
                        {labelDescriptions[selectedLabel].role}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FCFBFA] rounded-sm p-6 border border-brand-ink/25 flex flex-col items-center justify-center text-center flex-1 py-14 gap-3">
                      <HelpCircle className="w-8 h-8 text-brand-wood stroke-[1.5]" />
                      <div className="text-xs font-mono text-brand-sage max-w-[200px]">
                        Cliquez directement sur un élément noir du diagramme pour étudier sa fonction mécanique et biologique.
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
