import React, { useState } from 'react';
import Header from './components/Header';
import RiverProfile from './components/RiverProfile';
import HydrologyLab from './components/HydrologyLab';
import QuizView from './components/QuizView';
import GlossaryView from './components/GlossaryView';
import { SimulationPhase, RiverType } from './types';
import { NATURAL_PHASES, AMENAGED_PHASES } from './data';
import { motion } from 'motion/react';
import { 
  Waves, 
  BookOpen, 
  HelpCircle, 
  Trees, 
  ShieldAlert, 
  Droplet, 
  ArrowRight, 
  Info,
  Layers,
  Sparkles,
  ToggleLeft,
  ChevronRight,
  MapPin
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'lab' | 'quiz' | 'glossary'>('simulator');
  const [phase, setPhase] = useState<SimulationPhase>('etiage');
  const [riverType, setRiverType] = useState<RiverType>('naturel');
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const isNatural = riverType === 'naturel';
  const phaseData = isNatural ? NATURAL_PHASES[phase] : AMENAGED_PHASES[phase];

  // Quick explanations for the current state in the sidebar/lower bar
  const phaseDetails: Record<SimulationPhase, { keyConcept: string; impactText: string }> = {
    etiage: {
      keyConcept: "Soutien d'étiage",
      impactText: "En milieu naturel, la rivière sinueuse coule doucement et conserve la fraîcheur grâce à l'ombre de la ripisylve. La zone humide agit comme un réservoir d'humidité qui alimente doucement la faune locale. En milieu artificiel d'étiage, le fleuve s'assèche, l'eau surchauffe sous le soleil direct et l'écosystème étouffe."
    },
    montee: {
      keyConcept: "Amortissement initial",
      impactText: "Dès le début de la hausse du niveau d'eau, le parcours tortueux des méandres allonge le temps de trajet de l'eau. Dans l'aménagement chenalisé rectiligne (artificiel), le canal agit comme un toboggan qui précipite d'un seul coup toute la masse d'eau brute vers les communes situées en aval."
    },
    crue: {
      keyConcept: "expansion de crue & effet éponge",
      impactText: "Durant le pic d'inondation maximum, la zone humide (le lit majeur naturel) absorbe d'immenses volumes d'eau diminuant significativement sa hauteur en aval. En plus, les troncs et branches de la forêt de rive (ripisylve) forment une barrière qui freine la vitesse destructrice du courant."
    },
    decrue: {
      keyConcept: "Restitution progressive & filtration",
      impactText: "Après la tempête, la zone humide restitue l'eau absorbée très lentement tout en piégeant naturellement les sédiments toxiques et alluvions fertiles. Dans le canal bétonné, l'inondation s'arrête brusquement, provoquant un ravinement destructeur et laissant les berges nues sujettes aux éboulements."
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper flex flex-col justify-between selection:bg-brand-sand">
      
      {/* Premium Header */}
      <Header />

      {/* Main interactive area */}
      <main className="max-w-7xl mx-auto w-full px-4 md:px-6 py-8 flex-1 flex flex-col gap-6">
        
        {/* Navigation Tabs Menu */}
        <div className="flex border-b-2 border-brand-ink overflow-x-auto scrollbar-none gap-1">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`py-3 px-5 text-xs uppercase tracking-wider font-mono font-bold flex items-center gap-2 border-t border-x transition-all shrink-0 select-none cursor-pointer ${
              activeTab === 'simulator'
                ? 'border-brand-ink border-b-brand-paper bg-brand-paper text-brand-ink -mb-[2px] z-10'
                : 'border-transparent text-brand-sage hover:text-brand-ink'
            }`}
          >
            <Waves className="w-3.5 h-3.5 text-brand-sage" />
            1. Simulateur de Profil
          </button>
          
          <button
            onClick={() => setActiveTab('lab')}
            className={`py-3 px-5 text-xs uppercase tracking-wider font-mono font-bold flex items-center gap-2 border-t border-x transition-all shrink-0 select-none cursor-pointer ${
              activeTab === 'lab'
                ? 'border-brand-ink border-b-brand-paper bg-brand-paper text-brand-ink -mb-[2px] z-10'
                : 'border-transparent text-brand-sage hover:text-brand-ink'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-sage" />
            2. Atelier d'Expériences
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`py-3 px-5 text-xs uppercase tracking-wider font-mono font-bold flex items-center gap-2 border-t border-x transition-all shrink-0 select-none cursor-pointer ${
              activeTab === 'quiz'
                ? 'border-brand-ink border-b-brand-paper bg-brand-paper text-brand-ink -mb-[2px] z-10'
                : 'border-transparent text-brand-sage hover:text-brand-ink'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 text-brand-sage" />
            3. Exercices d'Évaluation
          </button>

          <button
            onClick={() => setActiveTab('glossary')}
            className={`py-3 px-5 text-xs uppercase tracking-wider font-mono font-bold flex items-center gap-2 border-t border-x transition-all shrink-0 select-none cursor-pointer ${
              activeTab === 'glossary'
                ? 'border-brand-ink border-b-brand-paper bg-brand-paper text-brand-ink -mb-[2px] z-10'
                : 'border-transparent text-brand-sage hover:text-brand-ink'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-brand-sage" />
            4. Glossaire & Notions
          </button>
        </div>

        {/* Dynamic content render depending on Active Tab */}
        <div className="focus:outline-none">
          {activeTab === 'simulator' && (
            <div className="flex flex-col gap-6">
              
              {/* Introduction & Config Selector Row */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white border border-brand-ink/30 p-6 rounded-sm shadow-sm">
                <div className="max-w-2xl">
                  <h2 className="font-serif font-bold text-brand-ink text-xl italic uppercase tracking-tight">
                    Comprendre le rôle protecteur de la nature
                  </h2>
                  <p className="text-xs text-brand-sage font-sans mt-2.5 leading-relaxed">
                    Comparez une rivière naturelle préservée (méandres longs, lit majeur d'expansion inondable et forêt ripisylve de rive) avec une rivière canalisée rectiligne et bétonnée. Sélectionnez une phase hydrologique pour observer ce qu'il se passe en temps réel.
                  </p>
                </div>
                
                {/* Dynamic Comparative Toggle Switch */}
                <div className="flex bg-brand-panel p-1 rounded-sm border border-brand-ink/20 shrink-0 self-start md:self-center gap-1">
                  <button
                    onClick={() => {
                      setRiverType('naturel');
                      setSelectedLabel(null);
                    }}
                    className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-sm transition-all select-none cursor-pointer ${
                      isNatural 
                        ? 'bg-brand-ink text-white shadow-sm' 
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
                    className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-sm transition-all select-none cursor-pointer ${
                      !isNatural 
                        ? 'bg-brand-ink text-white shadow-sm' 
                        : 'text-brand-sage hover:text-brand-ink'
                    }`}
                  >
                    🧱 Chenalisé (Béton)
                  </button>
                </div>
              </div>

              {/* Graphical simulation and information columns */}
              <RiverProfile 
                phase={phase} 
                riverType={riverType} 
                selectedLabel={selectedLabel}
                setSelectedLabel={setSelectedLabel}
                setPhase={setPhase}
                setRiverType={setRiverType}
              />

              {/* Hydraulic Phase Selector bar - Buttons */}
              <div className="bg-white border border-brand-ink/30 rounded-sm p-6 shadow-sm flex flex-col gap-5">
                <span className="text-xs font-mono font-bold text-brand-sage uppercase tracking-widest">
                  Cycle hydrologique : Phase de la rivière
                </span>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {(['etiage', 'montee', 'crue', 'decrue'] as SimulationPhase[]).map((p) => {
                    const isSelected = phase === p;
                    const labels: Record<SimulationPhase, { title: string; desc: string; emoji: string }> = {
                      etiage: { title: 'Étiage', desc: 'Basses eaux d\'été', emoji: '☀️' },
                      montee: { title: 'Montée', desc: 'Début des pluies', emoji: '🌧️' },
                      crue: { title: 'Pic de Crue', desc: 'Débordement / Éponge', emoji: '⛈️' },
                      decrue: { title: 'Décrue', desc: 'Retour au lit mineur', emoji: '📉' },
                    };

                    return (
                      <button
                        key={p}
                        onClick={() => {
                          setPhase(p);
                        }}
                        className={`p-4 text-left rounded-sm border transition-all select-none cursor-pointer flex flex-col gap-1.5 ${
                          isSelected
                            ? 'border-brand-ink bg-[#F0EFEB] text-brand-ink shadow-sm ring-1 ring-brand-ink/10'
                            : 'border-slate-200 hover:border-brand-ink hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-sm font-serif font-bold flex justify-between items-center uppercase italic">
                          {labels[p].title}
                          <span className="text-base">{labels[p].emoji}</span>
                        </span>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-brand-sage">
                          {labels[p].desc}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Highly Pedagogical Summary Card about selected Phase comparison */}
                <div className="rounded-sm p-5 border border-brand-ink/20 bg-brand-panel/60 transition-colors leading-relaxed mt-1">
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <div className="p-3 rounded-sm bg-white border border-brand-ink/20 shrink-0 shadow-sm text-brand-ink">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold uppercase text-brand-ink text-sm flex items-center gap-2">
                        Note Hydrologique : {phaseDetails[phase].keyConcept}
                      </h4>
                      <p className="text-xs text-brand-sage font-sans mt-2 leading-relaxed">
                        {phaseDetails[phase].impactText}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'lab' && (
            <HydrologyLab />
          )}

          {activeTab === 'quiz' && (
            <QuizView />
          )}

          {activeTab === 'glossary' && (
            <GlossaryView />
          )}
        </div>

      </main>

      {/* Modern footer with educational focus */}
      <footer className="bg-brand-panel border-t-2 border-brand-ink py-6 px-6 mt-12 text-center text-xs text-brand-sage font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-sage" />
            <span className="uppercase font-bold tracking-wider">Modélisation Hydrologique Interactive SVT</span>
          </div>
          <div className="italic">
            Outil d'apprentissage libre conçu pour l'Enseignement Scientifique & Géographie Physique • Édition Académique
          </div>
        </div>
      </footer>

    </div>
  );
}
