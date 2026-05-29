import React, { useState } from 'react';
import { GLOSSARY } from '../data';
import { Search, Trees, Droplets, ArrowUpRight, BookOpen, Layers } from 'lucide-react';

export default function GlossaryView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Extract unique categories
  const categories = Array.from(new Set(GLOSSARY.map((item) => item.category)));

  // Filter items
  const filteredGlossary = GLOSSARY.filter((item) => {
    const matchesSearch =
      item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6">
      
      {/* Filters and search banner */}
      <div className="bg-brand-panel flex flex-col md:flex-row gap-4 items-center justify-between border-2 border-brand-ink p-4 rounded-sm shadow-sm">
        <div className="relative w-full md:w-72">
          <span className="absolute inset-y-0 left-3 flex items-center justify-center text-brand-sage">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Rechercher un terme..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-brand-ink rounded-sm focus:outline-none focus:ring-1 focus:ring-brand-sage font-mono"
          />
        </div>

        {/* Filter categories pills */}
        <div className="flex flex-wrap gap-1.5 justify-end w-full md:w-auto">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-sm text-xs font-mono font-bold select-none transition-colors border-2 ${
              selectedCategory === null
                ? 'bg-brand-ink border-brand-ink text-white'
                : 'bg-white border-brand-ink text-brand-ink hover:bg-brand-panel'
            }`}
          >
            Tous les mots
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-sm text-xs font-mono font-bold select-none transition-colors border-2 ${
                selectedCategory === cat
                  ? 'bg-brand-ink border-brand-ink text-white'
                  : 'bg-white border-brand-ink text-brand-ink hover:bg-brand-panel'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of cards */}
      {filteredGlossary.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGlossary.map((item) => (
            <div
              key={item.term}
              className="bg-white rounded-sm border-2 border-brand-ink p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-brand-ink/10">
                  <span className="text-[9px] font-bold text-brand-sage uppercase tracking-widest font-mono">
                    {item.category}
                  </span>
                  <div className="w-7 h-7 rounded-sm bg-brand-panel text-brand-ink border border-brand-ink/20 flex items-center justify-center">
                    <BookOpen className="w-3.5 h-3.5" />
                  </div>
                </div>

                <h3 className="font-serif font-bold text-brand-ink text-lg italic mb-2">
                  {item.term}
                </h3>
                <p className="text-xs text-brand-sage leading-relaxed mb-4 font-sans">
                  {item.definition}
                </p>
              </div>

              <div className="bg-brand-panel rounded-sm p-3 border border-brand-ink/10">
                <span className="text-[9px] uppercase font-mono font-bold text-brand-ink tracking-widest flex items-center gap-1 mb-1.5">
                  Rôle Écologique / Hydraulique
                </span>
                <p className="text-[11px] text-brand-sage font-serif italic leading-relaxed">
                  {item.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-brand-sage flex flex-col items-center justify-center gap-2">
          <BookOpen className="w-8 h-8 text-brand-wood stroke-[1.5]" />
          <div className="text-sm font-serif italic text-brand-sage">Aucun résultat trouvé pour votre recherche.</div>
        </div>
      )}

    </div>
  );
}
