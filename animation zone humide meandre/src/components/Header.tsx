import React from 'react';
import { Waves, Trees, Droplet } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-brand-paper border-b-2 border-brand-ink py-6 px-6 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end justify-between gap-4">
        
        {/* Brand identity */}
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-brand-sage mb-2">
            Sciences de la Terre & Hydrologie
          </p>
          <div className="flex items-center gap-3">
            <h1 className="font-serif font-bold text-3xl md:text-4.5xl leading-none italic uppercase tracking-tighter text-brand-ink">
              Zones Humides & Méandres
            </h1>
            <span className="text-brand-sage text-2xl font-light italic font-serif opacity-75 hidden sm:inline">&mdash; Le Rôle Protecteur</span>
          </div>
          <p className="text-xs text-brand-sage font-serif italic mt-1.5">
            Simulation scientifique sur l'écrêtement naturel des risques de crues fluviales.
          </p>
        </div>

        {/* Indicators or academic module info */}
        <div className="text-right flex flex-col items-end gap-1 shrink-0">
          <span className="block text-4xl font-mono font-thin tracking-widest text-brand-wood leading-none">01/04</span>
          <span className="text-[10px] uppercase font-sans tracking-widest font-bold text-brand-ink bg-brand-panel px-3 py-1 border border-brand-ink/20">
            Module SVT Pédagogique
          </span>
        </div>

      </div>
    </header>
  );
}

