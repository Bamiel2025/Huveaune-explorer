import { useState, useEffect, useRef, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
  life: number;
}

interface Label {
  x: number;
  y: number;
  text: string;
  sub?: string;
  side: "top" | "bottom";
  speciesIds?: string[];
}

interface Species {
  id: string;
  name: string;
  latin: string;
  type: "flora" | "fauna";
  image: string;
  desc: string;
  habitat: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const W = 1200;
const H = 560;

const GROUND_Y_BASE = 320;
const RIVER1_X = 230;
const RIVER2_X = 820;
const LIT_MINEUR_R = 45; // rayon du lit mineur

// Flood stages: 0=normal, 1=rising, 2=flood, 3=receding
const STAGE_LABELS = ["Étiage (niveau bas)", "Montée des eaux", "Crue (plein débit)", "Décrue"];
const STAGE_COLORS = ["#3b82f6", "#f59e0b", "#ef4444", "#06b6d4"];

// Water levels per stage (pixels above river bed)
const WATER_LEVELS = [14, 32, 80, 38];

const SPECIES_DATA: Record<string, Species> = {
  populus: {
    id: "populus",
    name: "Peuplier blanc",
    latin: "Populus alba L.",
    type: "flora",
    image: "images/peuplier blanc.jpg",
    desc: "Arbre majestueux de la ripisylve, reconnaissable à ses feuilles blanches argentées au revers.",
    habitat: "Bords de cours d'eau, ripisylve"
  },
  salix: {
    id: "salix",
    name: "Saule pourpre",
    latin: "Salix purpurea L.",
    type: "flora",
    image: "images/saule.jpg",
    desc: "Essence caractéristique des zones humides, utilisée pour le génie végétal (fascines).",
    habitat: "Ripisylve, berges humides"
  },
  orme: {
    id: "orme",
    name: "Orme champêtre",
    latin: "Ulmus minor Mill.",
    type: "flora",
    image: "images/orme.jpg",
    desc: "Arbre robuste de la ripisylve, reconnaissable à ses feuilles asymétriques à la base.",
    habitat: "Ripisylve, sols frais et humides"
  },
  laiche: {
    id: "laiche",
    name: "Laiche pendante",
    latin: "Carex pendula L.",
    type: "flora",
    image: "images/laiche pendante.jpg",
    desc: "Grande plante herbacée aux inflorescences pendantes, typique des lieux frais et ombragés.",
    habitat: "Zones humides, sous-bois"
  },
  frene: {
    id: "frene",
    name: "Frêne oxyphylle",
    latin: "Fraxinus angustifolia V.",
    type: "flora",
    image: "images/frene.jpg",
    desc: "Arbre de la ripisylve aimant les sols riches et frais, typique des bords de l'Huveaune.",
    habitat: "Berges, ripisylve méditerranéenne"
  },
  houblon: {
    id: "houblon",
    name: "Houblon sauvage",
    latin: "Humulus lupulus L.",
    type: "flora",
    image: "images/houblon.jpg",
    desc: "Plante grimpante vigoureuse (lianes) se développant sur les arbres de la ripisylve.",
    habitat: "Lisières de bois humides, ripisylve"
  },
  epilobe: {
    id: "epilobe",
    name: "Épilobe à feuilles étroites",
    latin: "Chamaenerion angustifolium L.",
    type: "flora",
    image: "images/epilobe.jpg",
    desc: "Plante aux fleurs roses spectaculaires, colonisatrice des sols perturbés ou humides.",
    habitat: "Talus, bordures humides"
  },
  heron: {
    id: "heron",
    name: "Héron cendré",
    latin: "Ardea cinerea L.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/cdn.download.ams.birds.cornell.edu/eb28ccfc010ab520396ea6f1d48f12ef6d07d5c4",
    desc: "Grand échassier gris qui patiemment pêche le long des berges de l'Huveaune.",
    habitat: "Berges, lit mineur"
  },
  crapaud: {
    id: "crapaud",
    name: "Crapaud épineux",
    latin: "Bufo spinosus D.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/wildsideholidays.co.uk/044a97a5a3cb58f8f1c6734e04c566fdac622df1.jpg",
    desc: "Amphibien terrestre reconnaissable à ses glandes parotoides et sa peau granuleuse.",
    habitat: "Zones humides, sous-bois"
  },
  barbeau: {
    id: "barbeau",
    name: "Barbeau fluvial",
    latin: "Barbus meridionalis R.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/www.fishbase.se/0c68022502d1b7e8002c96176a456a87c664ce1e.jpg",
    desc: "Poisson endémique du sud de la France, indicatrice d'une eau de bonne qualité.",
    habitat: "Lit mineur, eaux vives"
  },
  blageon: {
    id: "blageon",
    name: "Blageon",
    latin: "Leuciscus souffia R.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/c8.alamy.com/76f57953ec6e0891679c612e86796b91cf7e7efc.jpg",
    desc: "Petit poisson argenté vivant en bancs dans les eaux claires et oxygénées.",
    habitat: "Lit mineur, courants"
  },
  prele: {
    id: "prele",
    name: "Prêle des champs",
    latin: "Equisetum arvense L.",
    type: "flora",
    image: "images/prele.jpg",
    desc: "Plante primitive sans fleurs ni graines, typique des sols humides et sablonneux.",
    habitat: "Zones humides, bords de chemins"
  },
  roseau: {
    id: "roseau",
    name: "Roseau commun",
    latin: "Phragmites australis L.",
    type: "flora",
    image: "images/roseau.jpg",
    desc: "Grande graminée formant des roselières denses, essentielle pour la filtration de l'eau.",
    habitat: "Berges, zones marécageuses"
  },
  martin: {
    id: "martin",
    name: "Martin-pêcheur d'Europe",
    latin: "Alcedo atthis L.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/cdn.download.ams.birds.cornell.edu/46924341.jpg",
    desc: "Petit oiseau aux couleurs éclatantes, expert en plongée pour capturer de petits poissons.",
    habitat: "Cours d'eau calmes et poissonneux"
  },
  butterfly: {
    id: "butterfly",
    name: "Vulcain",
    latin: "Vanessa atalanta L.",
    type: "fauna",
    image: "https://kimi-web-img.moonshot.cn/img/www.britishbutterflies.co.uk/vulcain.jpg",
    desc: "Papillon migrateur très commun, reconnaissable à ses ailes noires barrées d'orange.",
    habitat: "Lisières, jardins, bords de rivières"
  },
  aulne: {
    id: "aulne",
    name: "Aulne glutineux",
    latin: "Alnus glutinosa L.",
    type: "flora",
    image: "images/zone humide.jpg", // Using zone humide as placeholder or check if I have better
    desc: "Arbre emblématique des berges, capable de vivre les pieds dans l'eau grâce à ses racines symbiotiques.",
    habitat: "Bords de rivières, marécages"
  }
};

// ─── SVG helpers ─────────────────────────────────────────────────────────────
function groundPath() {
  return `
    M 0 ${GROUND_Y_BASE + 70}
    L 90 ${GROUND_Y_BASE + 25}
    Q 130 ${GROUND_Y_BASE + 5} 160 ${GROUND_Y_BASE + 8}
    Q 190 ${GROUND_Y_BASE + 12} ${RIVER1_X - 35} ${GROUND_Y_BASE + 18}
    Q ${RIVER1_X - 15} ${GROUND_Y_BASE + 22} ${RIVER1_X} ${GROUND_Y_BASE + 36}
    Q ${RIVER1_X + 15} ${GROUND_Y_BASE + 22} ${RIVER1_X + 45} ${GROUND_Y_BASE + 12}
    Q 340 ${GROUND_Y_BASE - 2} 440 ${GROUND_Y_BASE - 8}
    Q 520 ${GROUND_Y_BASE - 10} 580 ${GROUND_Y_BASE - 6}
    Q 660 ${GROUND_Y_BASE + 2} ${RIVER2_X - 45} ${GROUND_Y_BASE + 10}
    Q ${RIVER2_X - 15} ${GROUND_Y_BASE + 22} ${RIVER2_X} ${GROUND_Y_BASE + 36}
    Q ${RIVER2_X + 15} ${GROUND_Y_BASE + 22} ${RIVER2_X + 45} ${GROUND_Y_BASE + 12}
    Q 880 ${GROUND_Y_BASE + 2} 940 ${GROUND_Y_BASE - 3}
    Q 1010 ${GROUND_Y_BASE + 12} 1060 ${GROUND_Y_BASE + 32}
    L ${W} ${GROUND_Y_BASE + 55}
    L ${W} ${H}
    L 0 ${H}
    Z
  `;
}

function riverBed(riverX: number) {
  const r = LIT_MINEUR_R;
  return `M ${riverX - r} ${GROUND_Y_BASE + 36} Q ${riverX} ${GROUND_Y_BASE + 56} ${riverX + r} ${GROUND_Y_BASE + 36}`;
}

function getWaterY(stage: number) {
  const wl = WATER_LEVELS[stage];
  return GROUND_Y_BASE + 36 - wl + 20;
}

function waterPath(stage: number) {
  const wy = getWaterY(stage);
  if (stage === 2) {
    // Flood: covers both channels + active zone
    return `M 80 ${wy} Q ${RIVER1_X} ${wy - 10} 500 ${wy - 6} Q ${RIVER2_X} ${wy - 10} ${W - 80} ${wy} L ${W - 80} ${H} L 80 ${H} Z`;
  }
  if (stage === 1) {
    return `
      M ${RIVER1_X - 60} ${wy + 22}
      Q ${RIVER1_X} ${wy - 6} ${RIVER1_X + 60} ${wy + 22}
      L ${RIVER1_X + 60} ${H} L ${RIVER1_X - 60} ${H} Z
      M ${RIVER2_X - 60} ${wy + 22}
      Q ${RIVER2_X} ${wy - 6} ${RIVER2_X + 60} ${wy + 22}
      L ${RIVER2_X + 60} ${H} L ${RIVER2_X - 60} ${H} Z
    `;
  }
  if (stage === 3) {
    return `
      M ${RIVER1_X - 52} ${wy + 12}
      Q ${RIVER1_X} ${wy} ${RIVER1_X + 52} ${wy + 12}
      L ${RIVER1_X + 52} ${H} L ${RIVER1_X - 52} ${H} Z
      M ${RIVER2_X - 52} ${wy + 12}
      Q ${RIVER2_X} ${wy} ${RIVER2_X + 52} ${wy + 12}
      L ${RIVER2_X + 52} ${H} L ${RIVER2_X - 52} ${H} Z
    `;
  }
  // Normal
  return `
    M ${RIVER1_X - 44} ${wy + 22}
    Q ${RIVER1_X} ${wy + 6} ${RIVER1_X + 44} ${wy + 22}
    L ${RIVER1_X + 44} ${H} L ${RIVER1_X - 44} ${H} Z
    M ${RIVER2_X - 44} ${wy + 22}
    Q ${RIVER2_X} ${wy + 6} ${RIVER2_X + 44} ${wy + 22}
    L ${RIVER2_X + 44} ${H} L ${RIVER2_X - 44} ${H} Z
  `;
}

// ─── Meander arrows ───────────────────────────────────────────────────────────
function MeanderArrows({ stage }: { stage: number }) {
  const opacity = stage >= 1 ? Math.min(1, stage === 2 ? 1 : 0.6) : 0.25;
  const strokeW = stage === 2 ? 3.5 : 2.5;
  const color = stage === 2 ? "#ef4444" : "#2563eb";

  return (
    <g opacity={opacity}>
      <path
        d={`M ${RIVER1_X - 65} ${GROUND_Y_BASE - 20} C ${RIVER1_X - 25} ${GROUND_Y_BASE + 15} ${RIVER1_X + 25} ${GROUND_Y_BASE + 15} ${RIVER1_X + 65} ${GROUND_Y_BASE - 20}`}
        fill="none" stroke={color} strokeWidth={strokeW} strokeDasharray="8 4"
        markerEnd="url(#arrow)"
      />
      <path
        d={`M ${RIVER2_X - 65} ${GROUND_Y_BASE - 20} C ${RIVER2_X - 25} ${GROUND_Y_BASE + 15} ${RIVER2_X + 25} ${GROUND_Y_BASE + 15} ${RIVER2_X + 65} ${GROUND_Y_BASE - 20}`}
        fill="none" stroke={color} strokeWidth={strokeW} strokeDasharray="8 4"
        markerEnd="url(#arrow)"
      />
    </g>
  );
}

// ─── Trees ────────────────────────────────────────────────────────────────────
function Tree({ x, y, h, type }: { x: number; y: number; h: number; type: "willow" | "alder" | "poplar" | "shrub" }) {
  if (type === "willow") {
    return (
      <g>
        <line x1={x} y1={y} x2={x} y2={y - h} stroke="#5d4e37" strokeWidth={4} />
        <ellipse cx={x - 8} cy={y - h - 22} rx={24} ry={38} fill="#6b8f47" opacity={0.85} />
        <ellipse cx={x + 10} cy={y - h - 32} rx={20} ry={42} fill="#7aa352" opacity={0.8} />
        {[-15, -5, 8, 18].map((dx, i) => (
          <path key={i} d={`M ${x + dx} ${y - h - 10} Q ${x + dx + 5} ${y - h + 22} ${x + dx - 3} ${y - h + 38}`}
            stroke="#5a7a34" strokeWidth={1.5} fill="none" opacity={0.7} />
        ))}
      </g>
    );
  }
  if (type === "alder") {
    return (
      <g>
        <line x1={x} y1={y} x2={x} y2={y - h} stroke="#4a3728" strokeWidth={5} />
        <ellipse cx={x} cy={y - h - 16} rx={30} ry={40} fill="#4a7c3f" opacity={0.85} />
        <ellipse cx={x - 12} cy={y - h - 6} rx={20} ry={26} fill="#5a9249" opacity={0.7} />
        <ellipse cx={x + 14} cy={y - h - 1} rx={18} ry={24} fill="#5a9249" opacity={0.7} />
      </g>
    );
  }
  if (type === "poplar") {
    return (
      <g>
        <line x1={x} y1={y} x2={x} y2={y - h} stroke="#3d2f1e" strokeWidth={6} />
        <ellipse cx={x} cy={y - h - 22} rx={18} ry={52} fill="#5e8b3e" opacity={0.9} />
        <ellipse cx={x - 5} cy={y - h - 2} rx={12} ry={32} fill="#6fa04a" opacity={0.7} />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx={x} cy={y - h / 2} rx={h * 0.65} ry={h / 2} fill="#7aab52" opacity={0.8} />
      <ellipse cx={x - 8} cy={y - h / 2 + 5} rx={h * 0.42} ry={h * 0.36} fill="#8fbd64" opacity={0.7} />
    </g>
  );
}

// ─── Vegetation ───────────────────────────────────────────────────────────────
function Vegetation() {
  return (
    <g>
      {/* Left bank */}
      <Tree x={60} y={GROUND_Y_BASE + 20} h={32} type="shrub" />
      <Tree x={92} y={GROUND_Y_BASE + 16} h={26} type="shrub" />
      <Tree x={118} y={GROUND_Y_BASE + 14} h={22} type="shrub" />
      {/* Left channel */}
      <Tree x={165} y={GROUND_Y_BASE + 10} h={58} type="willow" />
      <Tree x={185} y={GROUND_Y_BASE + 6} h={48} type="shrub" />
      {/* Island center */}
      <Tree x={350} y={GROUND_Y_BASE - 10} h={100} type="alder" />
      <Tree x={390} y={GROUND_Y_BASE - 12} h={115} type="willow" />
      <Tree x={435} y={GROUND_Y_BASE - 12} h={135} type="poplar" />
      <Tree x={480} y={GROUND_Y_BASE - 10} h={120} type="alder" />
      <Tree x={520} y={GROUND_Y_BASE - 8} h={105} type="willow" />
      <Tree x={560} y={GROUND_Y_BASE - 6} h={90} type="alder" />
      <Tree x={590} y={GROUND_Y_BASE - 5} h={75} type="shrub" />
      {/* Right of island */}
      <Tree x={630} y={GROUND_Y_BASE} h={58} type="shrub" />
      <Tree x={660} y={GROUND_Y_BASE + 2} h={48} type="shrub" />
      {/* Right channel */}
      <Tree x={710} y={GROUND_Y_BASE + 4} h={42} type="willow" />
      {/* Right bank */}
      <Tree x={830} y={GROUND_Y_BASE - 4} h={38} type="shrub" />
      <Tree x={865} y={GROUND_Y_BASE - 2} h={30} type="shrub" />
      <Tree x={895} y={GROUND_Y_BASE} h={24} type="shrub" />
      <Tree x={930} y={GROUND_Y_BASE + 5} h={20} type="shrub" />
      {/* Background trees */}
      <Tree x={300} y={GROUND_Y_BASE - 32} h={85} type="poplar" />
      <Tree x={610} y={GROUND_Y_BASE - 22} h={75} type="alder" />
      <Tree x={960} y={GROUND_Y_BASE - 10} h={85} type="poplar" />
      <Tree x={990} y={GROUND_Y_BASE - 8} h={75} type="alder" />
      <Tree x={1040} y={GROUND_Y_BASE + 5} h={95} type="poplar" />
      <Tree x={1070} y={GROUND_Y_BASE + 10} h={85} type="alder" />
    </g>
  );
}

// ─── Wildlife icons ───────────────────────────────────────────────────────────
function Wildlife({ stage, onSelect }: { stage: number, onSelect: (id: string) => void }) {
  const birdOpacity = stage === 2 ? 0.25 : 1;
  return (
    <g className="cursor-pointer">
      <g opacity={birdOpacity} transform={`translate(${RIVER1_X - 58} ${GROUND_Y_BASE + 4})`} onClick={() => onSelect("heron")}>
        <text fontSize={22} textAnchor="middle">🦢</text>
      </g>
      <g opacity={birdOpacity} transform={`translate(${RIVER2_X - 32} ${GROUND_Y_BASE + 6})`} onClick={() => onSelect("martin")}>
        <text fontSize={16} textAnchor="middle">🐦</text>
      </g>
      <g opacity={birdOpacity} transform={`translate(52 ${GROUND_Y_BASE + 17})`} onClick={() => onSelect("crapaud")}>
        <text fontSize={14} textAnchor="middle">🐸</text>
      </g>
      <g opacity={stage >= 1 ? 0.9 : 0.7} transform={`translate(${RIVER1_X} ${GROUND_Y_BASE + 24})`} onClick={() => onSelect("barbeau")}>
        <text fontSize={13} textAnchor="middle">🐟</text>
      </g>
      <g opacity={stage >= 1 ? 0.9 : 0.7} transform={`translate(${RIVER2_X} ${GROUND_Y_BASE + 24})`} onClick={() => onSelect("blageon")}>
        <text fontSize={13} textAnchor="middle">🐟</text>
      </g>
      <g opacity={birdOpacity} transform={`translate(845 ${GROUND_Y_BASE - 8})`} onClick={() => onSelect("butterfly")}>
        <text fontSize={14} textAnchor="middle">🦋</text>
      </g>
    </g>
  );
}

// ─── Species Modal ───────────────────────────────────────────────────────────
function SpeciesModal({ species, onClose }: { species: Species | Species[], onClose: () => void }) {
  const items = Array.isArray(species) ? species : [species];
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">
            {items.length > 1 ? "Espèces observées" : "Fiche Espèce"}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div className="p-6 flex flex-col gap-8">
          {items.map((item, idx) => (
            <div key={item.id} className={`flex flex-col md:flex-row gap-6 ${idx > 0 ? "pt-8 border-t border-slate-100" : ""}`}>
              <div className="md:w-1/2 aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-inner">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://placehold.co/400x400/e2e8f0/64748b?text=Image+non+disponible";
                  }}
                />
              </div>
              <div className="md:w-1/2 flex flex-col">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.type === "flora" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                    {item.type === "flora" ? "Flore" : "Faune"}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 leading-tight">{item.name}</h3>
                <p className="text-sm italic text-slate-500 mb-4">{item.latin}</p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Description</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Habitat</h4>
                    <p className="text-sm text-slate-600">{item.habitat}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold text-sm hover:bg-slate-700 transition"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Stones / gravel ──────────────────────────────────────────────────────────
function Gravel() {
  const stones = [
    { x: RIVER1_X - 28, y: GROUND_Y_BASE + 32, r: 5.5 },
    { x: RIVER1_X - 10, y: GROUND_Y_BASE + 36, r: 4.5 },
    { x: RIVER1_X + 14, y: GROUND_Y_BASE + 34, r: 6.5 },
    { x: RIVER1_X + 24, y: GROUND_Y_BASE + 32, r: 4.5 },
    { x: RIVER2_X - 24, y: GROUND_Y_BASE + 34, r: 5.5 },
    { x: RIVER2_X + 10, y: GROUND_Y_BASE + 36, r: 4.5 },
    { x: RIVER2_X + 22, y: GROUND_Y_BASE + 32, r: 6.5 },
    { x: 310, y: GROUND_Y_BASE + 10, r: 3.5 },
    { x: 330, y: GROUND_Y_BASE + 12, r: 4.5 },
    { x: 270, y: GROUND_Y_BASE + 14, r: 3.5 },
    { x: 660, y: GROUND_Y_BASE + 14, r: 3.5 },
    { x: 680, y: GROUND_Y_BASE + 12, r: 4.5 },
  ];
  return (
    <g>
      {stones.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={s.r * 1.5} ry={s.r * 0.75} fill="#b5a89a" opacity={0.85} />
      ))}
    </g>
  );
}

// ─── Water particles ──────────────────────────────────────────────────────────
function useParticles(stage: number) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const frameRef = useRef<number>(0);
  const counterRef = useRef(0);

  const spawnRate = [1, 4, 10, 5][stage];
  const speed = [0.6, 1.5, 3.2, 1.8][stage];

  const tick = useCallback(() => {
    setParticles(prev => {
      let next = prev
        .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 1, opacity: Math.max(0, p.opacity - 0.007) }))
        .filter(p => p.life > 0 && p.x < W + 20 && p.y < H + 20);

      counterRef.current++;
      if (counterRef.current % Math.max(1, Math.round(3 / spawnRate)) === 0) {
        const wy = getWaterY(stage);
        const spawnSets = stage === 2
          ? [{ sx: 0, sy: wy + Math.random() * 70 }]
          : [
            { sx: RIVER1_X - 40, sy: GROUND_Y_BASE + 22 + Math.random() * 14 },
            { sx: RIVER2_X - 40, sy: GROUND_Y_BASE + 22 + Math.random() * 14 },
          ];

        spawnSets.forEach(({ sx, sy }) => {
          next = [...next, {
            id: Math.random(),
            x: sx,
            y: sy,
            vx: speed * (0.8 + Math.random() * 0.4),
            vy: (Math.random() - 0.5) * 0.35,
            r: 2.5 + Math.random() * 3.5,
            opacity: 0.65 + Math.random() * 0.3,
            life: 90 + Math.random() * 70,
          }];
        });
      }
      return next.slice(-140);
    });
    frameRef.current = requestAnimationFrame(tick);
  }, [stage, spawnRate, speed]);

  useEffect(() => {
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [tick]);

  return particles;
}

// ─── Flood level indicator ────────────────────────────────────────────────────
function FloodMeter({ stage }: { stage: number }) {
  const levels = [18, 38, 90, 45];
  const pct = levels[stage];
  const color = STAGE_COLORS[stage];
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Niveau</span>
      <div className="w-7 h-32 bg-gray-200 rounded-full overflow-hidden relative border border-gray-300">
        <div
          className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-700"
          style={{ height: `${pct}%`, backgroundColor: color }}
        />
        <div className="absolute left-0 right-0 border-t-2 border-red-400 border-dashed" style={{ bottom: "72%" }} />
      </div>
      <span className="text-xs text-red-500 font-medium">crue</span>
    </div>
  );
}

// ─── Fullscreen hook ──────────────────────────────────────────────────────────
function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const toggle = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return { isFullscreen, toggle };
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [showLitMajeur, setShowLitMajeur] = useState(true);
  const [showFlow, setShowFlow] = useState(true);
  const [showExplanation, setShowExplanation] = useState(true);
  const [selectedSpecies, setSelectedSpecies] = useState<Species | Species[] | null>(null);

  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const particles = useParticles(stage);
  const { isFullscreen, toggle } = useFullscreen();

  useEffect(() => {
    if (auto) {
      autoRef.current = setInterval(() => {
        setStage(s => (s + 1) % 4);
      }, 4000);
    } else {
      if (autoRef.current) clearInterval(autoRef.current);
    }
    return () => { if (autoRef.current) clearInterval(autoRef.current); };
  }, [auto]);

  const handleSelectSpecies = useCallback((id: string) => {
    if (SPECIES_DATA[id]) {
      setSelectedSpecies(SPECIES_DATA[id]);
    }
  }, []);

  const handleSelectMultiple = useCallback((ids: string[]) => {
    const items = ids.map(id => SPECIES_DATA[id]).filter(Boolean) as Species[];
    if (items.length > 0) {
      setSelectedSpecies(items);
    }
  }, []);

  const waterColor = [
    "rgba(59,130,246,0.50)",
    "rgba(245,158,11,0.48)",
    "rgba(239,68,68,0.45)",
    "rgba(6,182,212,0.42)",
  ][stage];

  const waterStroke = STAGE_COLORS[stage];

  const explanations = [
    {
      title: "🔵 Étiage – Niveau normal",
      text: "Le cours d'eau s'écoule dans ses deux chenaux (lit mineur) séparés par un îlot alluvial. La zone humide (lit majeur) est sèche. Les méandres ralentissent la vitesse de l'eau et favorisent la biodiversité.",
      points: ["Lit mineur actif en eau", "Lit majeur hors d'eau", "Faune aquatique abondante"],
    },
    {
      title: "🟡 Montée des eaux – Alerte",
      text: "Les débits augmentent. L'eau commence à déborder dans le lit majeur (zone humide). Les méandres absorbent l'énergie hydraulique : l'eau sinue, freine, et se répand latéralement sans déborder en aval.",
      points: ["Débordement dans le lit majeur", "Méandres = freins hydrauliques", "Ralentissement du flux vers l'aval"],
    },
    {
      title: "🔴 Crue – Débit maximum",
      text: "Le lit majeur est entièrement inondé. C'est ici que la nature joue son rôle tampon essentiel ! L'eau stockée dans la zone humide diminue drastiquement le pic de crue en aval, évitant l'inondation des zones habitées.",
      points: ["Zone humide = zone tampon naturelle", "Stockage de millions de m³ d'eau", "Pic de crue absorbé et retardé", "Villes en aval protégées"],
    },
    {
      title: "🩵 Décrue – Retour progressif",
      text: "L'eau se retire lentement. La zone humide restitue progressivement l'eau vers le cours d'eau, alimentant les nappes phréatiques. Le sol enrichi par les sédiments fertilise les berges.",
      points: ["Recharge des nappes phréatiques", "Restitution progressive de l'eau", "Dépôt de sédiments fertiles", "Retour progressif de la faune"],
    },
  ];

  const exp = explanations[stage];

  const labels: Label[] = [
    { x: 55, y: GROUND_Y_BASE - 22, text: "Crapaud épineux", side: "top", speciesIds: ["crapaud"] },
    { x: RIVER1_X - 32, y: GROUND_Y_BASE - 38, text: "Héron cendré", side: "top", speciesIds: ["heron"] },
    { x: 435, y: GROUND_Y_BASE - 158, text: "Saule pourpre & blanc,", sub: "Peuplier, Aulne glutineux", side: "top", speciesIds: ["salix", "populus", "aulne"] },
    { x: 575, y: GROUND_Y_BASE - 108, text: "Laîche pendante", side: "top", speciesIds: ["laiche"] },
    { x: RIVER2_X - 17, y: GROUND_Y_BASE - 42, text: "Martin pêcheur", side: "top", speciesIds: ["martin"] },
    { x: 835, y: GROUND_Y_BASE - 32, text: "Barbeau fluvial, Blageon", side: "top", speciesIds: ["barbeau", "blageon"] },
    { x: 945, y: GROUND_Y_BASE - 22, text: "Épilobe, Lamier,", sub: "Carex, Ronce", side: "top", speciesIds: ["epilobe", "laiche"] },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">🌊 Simulation – Zone Humide & Méandres</h1>
          <p className="text-sm text-slate-500">Comprendre le rôle du lit majeur (zone humide) lors d'une crue</p>
        </div>
        <div className="flex gap-3 items-center flex-wrap">
          <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={showLabels} onChange={e => setShowLabels(e.target.checked)} className="rounded" />
            Espèces
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={showLitMajeur} onChange={e => setShowLitMajeur(e.target.checked)} className="rounded" />
            Lit majeur
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={showFlow} onChange={e => setShowFlow(e.target.checked)} className="rounded" />
            Flux d'eau
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600 cursor-pointer select-none">
            <input type="checkbox" checked={showExplanation} onChange={e => setShowExplanation(e.target.checked)} className="rounded" />
            Explications
          </label>
          <button
            onClick={() => setAuto(a => !a)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${auto ? "bg-amber-500 text-white" : "bg-slate-700 text-white"}`}
          >
            {auto ? "⏸ Pause" : "▶ Auto"}
          </button>
          <button
            onClick={toggle}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-all"
            title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
          >
            {isFullscreen ? "⛶ Réduire" : "⛶ Plein écran"}
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 gap-0">
        {/* SVG simulation */}
        <div className="flex-1 flex flex-col">
          {/* Stage selector */}
          <div className="flex gap-2 px-6 pt-4 pb-2">
            {STAGE_LABELS.map((label, i) => (
              <button
                key={i}
                onClick={() => { setStage(i); setAuto(false); }}
                className={`flex-1 py-2 px-3 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${stage === i ? "text-white shadow-lg scale-105 border-transparent" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"}`}
                style={stage === i ? { backgroundColor: STAGE_COLORS[i] } : {}}
              >
                {label}
              </button>
            ))}
          </div>

          {/* SVG canvas */}
          <div className="flex-1 px-4 pb-2">
            <div className="bg-white rounded-2xl shadow-inner border border-slate-200 overflow-hidden" style={{ height: 570 }}>
              <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ display: "block" }}>
                <defs>
                  <marker id="arrow" markerWidth="9" markerHeight="7" refX="7" refY="3.5" orient="auto">
                    <path d="M0,0 L0,7 L9,3.5 z" fill="#2563eb" />
                  </marker>
                  <marker id="arrowRed" markerWidth="9" markerHeight="7" refX="7" refY="3.5" orient="auto">
                    <path d="M0,0 L0,7 L9,3.5 z" fill="#ef4444" />
                  </marker>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e0f2fe" />
                    <stop offset="100%" stopColor="#f0fdf4" />
                  </linearGradient>
                  <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c8b89a" />
                    <stop offset="30%" stopColor="#9e8a6a" />
                    <stop offset="100%" stopColor="#7a6348" />
                  </linearGradient>
                  <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={waterColor} />
                    <stop offset="100%" stopColor="rgba(30,80,180,0.35)" />
                  </linearGradient>
                  {/* Hatching pattern for lit majeur */}
                  <pattern id="hatchMajeur" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(34,197,94,0.25)" strokeWidth="1.5" />
                  </pattern>
                  <pattern id="hatchMineur" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                    <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(59,130,246,0.20)" strokeWidth="1" />
                  </pattern>
                </defs>

                {/* Sky background */}
                <rect width={W} height={H} fill="url(#skyGrad)" />

                {/* ─── LIT MAJEUR (Zone humide) highlight ─── */}
                {showLitMajeur && (
                  <g>
                    {/* Lit majeur area - the floodable zone between banks */}
                    <rect
                      x={80} y={0} width={1040} height={H}
                      fill={stage === 2 ? "rgba(239,68,68,0.08)" : "url(#hatchMajeur)"}
                      stroke={stage === 2 ? "rgba(239,68,68,0.6)" : "rgba(34,197,94,0.5)"}
                      strokeWidth={2} strokeDasharray="10 6"
                    />
                    {/* Lit majeur label */}
                    <text x={W / 2} y={20} textAnchor="middle"
                      fontSize={13} fontWeight="bold"
                      fill={stage === 2 ? "#dc2626" : "#16a34a"}
                      className="font-mono"
                    >
                      ← LIT MAJEUR (ZONE HUMIDE) →
                    </text>

                    {/* Left bank label */}
                    <text x={40} y={20} textAnchor="middle" fontSize={10} fill="#64748b" fontStyle="italic" fontWeight="bold">
                      rive gauche
                    </text>
                    <text x={40} y={32} textAnchor="middle" fontSize={9} fill="#94a3b8">
                      (hors lit majeur)
                    </text>

                    {/* Right bank label */}
                    <text x={W - 40} y={20} textAnchor="middle" fontSize={10} fill="#64748b" fontStyle="italic" fontWeight="bold">
                      rive droite
                    </text>
                    <text x={W - 40} y={32} textAnchor="middle" fontSize={9} fill="#94a3b8">
                      (hors lit majeur)
                    </text>
                  </g>
                )}

                {/* ─── LIT MINEUR (Chenaux) highlight ─── */}
                {showLitMajeur && (
                  <g>
                    {/* Channel 1 lit mineur */}
                    <ellipse
                      cx={RIVER1_X} cy={GROUND_Y_BASE + 36}
                      rx={LIT_MINEUR_R + 8} ry={22}
                      fill="url(#hatchMineur)"
                      stroke="#3b82f6" strokeWidth={2} strokeDasharray="6 3" opacity={0.8}
                    />
                    <text x={RIVER1_X} y={GROUND_Y_BASE + 80} textAnchor="middle" fontSize={10} fill="#2563eb" fontWeight="bold">
                      LIT MINEUR
                    </text>

                    {/* Channel 2 lit mineur */}
                    <ellipse
                      cx={RIVER2_X} cy={GROUND_Y_BASE + 36}
                      rx={LIT_MINEUR_R + 8} ry={22}
                      fill="url(#hatchMineur)"
                      stroke="#3b82f6" strokeWidth={2} strokeDasharray="6 3" opacity={0.8}
                    />
                    <text x={RIVER2_X} y={GROUND_Y_BASE + 80} textAnchor="middle" fontSize={10} fill="#2563eb" fontWeight="bold">
                      LIT MINEUR
                    </text>
                  </g>
                )}

                {/* Meander flow arrows */}
                {showFlow && <MeanderArrows stage={stage} />}

                {/* Meander path annotation */}
                {showFlow && (
                  <g opacity={0.55}>
                    <path
                      d={`M 0 ${GROUND_Y_BASE - 2} Q ${RIVER1_X} ${GROUND_Y_BASE - 55} ${(RIVER1_X + RIVER2_X) / 2} ${GROUND_Y_BASE - 20} Q ${RIVER2_X} ${GROUND_Y_BASE - 55} ${W} ${GROUND_Y_BASE - 2}`}
                      fill="none"
                      stroke={stage >= 2 ? "#ef4444" : "#2563eb"}
                      strokeWidth={stage === 2 ? 3.5 : 2.5}
                      strokeDasharray="12 6"
                    />
                    <text x={(RIVER1_X + RIVER2_X) / 2} y={GROUND_Y_BASE - 30} textAnchor="middle"
                      fontSize={11} fill={stage >= 2 ? "#dc2626" : "#1d4ed8"} fontWeight="bold">
                      → Méandre (ralentit + stocke) →
                    </text>
                  </g>
                )}

                {/* Ground terrain */}
                <path d={groundPath()} fill="url(#groundGrad)" />

                {/* River bed */}
                <path d={riverBed(RIVER1_X)} fill="none" stroke="#7a6348" strokeWidth={3} />
                <path d={riverBed(RIVER2_X)} fill="none" stroke="#7a6348" strokeWidth={3} />

                {/* Gravel */}
                <Gravel />

                {/* Water */}
                <path d={waterPath(stage)} fill="url(#waterGrad)" stroke={waterStroke} strokeWidth={2} strokeOpacity={0.8} />

                {/* Water surface ripples */}
                {[RIVER1_X, RIVER2_X].map((rx, ri) => (
                  <g key={ri} opacity={0.6}>
                    {[-14, 0, 14].map((dx, i) => (
                      <ellipse key={i} cx={rx + dx} cy={getWaterY(stage) + 7} rx={7} ry={2}
                        fill="none" stroke="white" strokeWidth={1.2} />
                    ))}
                  </g>
                ))}

                {/* Water particles */}
                {showFlow && particles.map(p => (
                  <circle key={p.id} cx={p.x} cy={p.y} r={p.r}
                    fill={waterStroke} opacity={p.opacity * 0.7} />
                ))}

                {/* Flow arrows upstream → downstream */}
                {showFlow && stage >= 1 && (
                  <g>
                    <defs>
                      <marker id="arrowFlow" markerWidth="9" markerHeight="7" refX="7" refY="3.5" orient="auto">
                        <path d="M0,0 L0,7 L9,3.5 z" fill={STAGE_COLORS[stage]} />
                      </marker>
                    </defs>
                    <path d={`M 35 ${getWaterY(stage) + 18} L 170 ${getWaterY(stage) + 18}`}
                      stroke={STAGE_COLORS[stage]} strokeWidth={3} markerEnd="url(#arrowFlow)" opacity={0.85} />
                    <text x={102} y={getWaterY(stage) + 12} textAnchor="middle" fontSize={10} fill={STAGE_COLORS[stage]} fontWeight="bold">
                      amont
                    </text>
                    <path d={`M ${W - 170} ${getWaterY(stage) + 18} L ${W - 35} ${getWaterY(stage) + 18}`}
                      stroke={STAGE_COLORS[stage]} strokeWidth={3} markerEnd="url(#arrowFlow)" opacity={0.85} />
                    <text x={W - 102} y={getWaterY(stage) + 12} textAnchor="middle" fontSize={10} fill={STAGE_COLORS[stage]} fontWeight="bold">
                      aval
                    </text>
                  </g>
                )}

                {/* Vegetation */}
                <Vegetation />

                {/* Wildlife */}
                <Wildlife stage={stage} onSelect={handleSelectSpecies} />

                {/* Species Labels */}
                {showLabels && labels.map((lbl, i) => (
                  <g 
                    key={i} 
                    className="cursor-pointer group" 
                    onClick={() => lbl.speciesIds && handleSelectMultiple(lbl.speciesIds)}
                  >
                    <line x1={lbl.x} y1={lbl.y} x2={lbl.x} y2={lbl.y - 38} stroke="#94a3b8" strokeWidth={1} strokeDasharray="3 2" />
                    <text x={lbl.x} y={lbl.y - 42} textAnchor="middle" fontSize={10}
                      fill="#334155" fontFamily="serif" fontStyle="italic"
                      className="group-hover:fill-blue-600 transition-colors font-bold"
                    >
                      {lbl.text}
                    </text>
                    {lbl.sub && (
                      <text x={lbl.x} y={lbl.y - 30} textAnchor="middle" fontSize={9}
                        fill="#64748b" fontFamily="serif" fontStyle="italic"
                        className="group-hover:fill-blue-500 transition-colors"
                      >
                        {lbl.sub}
                      </text>
                    )}
                  </g>
                ))}

                {/* Flood zone annotation during crue */}
                {stage === 2 && (
                  <g>
                    <rect x={W / 2 - 90} y={getWaterY(2) - 8} width={180} height={34} rx={6}
                      fill="rgba(239,68,68,0.9)" />
                    <text x={W / 2} y={getWaterY(2) + 7} textAnchor="middle" fontSize={11} fill="white" fontWeight="bold">
                      ⚠ LIT MAJEUR INONDÉ
                    </text>
                    <text x={W / 2} y={getWaterY(2) + 19} textAnchor="middle" fontSize={9} fill="white">
                      Stockage naturel → aval protégé ✓
                    </text>
                    {/* City protected downstream */}
                    <text x={W - 45} y={GROUND_Y_BASE - 65} textAnchor="middle" fontSize={22}>🏘️</text>
                    <text x={W - 45} y={GROUND_Y_BASE - 45} textAnchor="middle" fontSize={9} fill="#16a34a" fontWeight="bold">PROTÉGÉ</text>
                  </g>
                )}

                {/* Scale bar */}
                <g transform={`translate(24, ${H - 30})`}>
                  <rect width={90} height={3} fill="#64748b" />
                  <line x1={0} y1={0} x2={0} y2={7} stroke="#64748b" strokeWidth={1.5} />
                  <line x1={90} y1={0} x2={90} y2={7} stroke="#64748b" strokeWidth={1.5} />
                  <text x={45} y={20} textAnchor="middle" fontSize={9} fill="#64748b">~200 m</text>
                </g>

              </svg>
            </div>
          </div>
        </div>

        {/* Right panel */}
        {showExplanation && (
          <div className="w-80 flex flex-col gap-3 px-4 py-4 overflow-y-auto">
            {/* Flood meter + status */}
            <div className="bg-white rounded-2xl shadow border border-slate-200 p-4 flex gap-4 items-start">
              <FloodMeter stage={stage} />
              <div className="flex-1">
                <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: STAGE_COLORS[stage] }}>
                  Stade {stage + 1}/4
                </div>
                <div className="text-base font-bold text-slate-800 leading-tight mb-2">{exp.title}</div>
                <p className="text-sm text-slate-600 leading-relaxed">{exp.text}</p>
              </div>
            </div>

            {/* Key points */}
            <div className="bg-white rounded-2xl shadow border border-slate-200 p-4">
              <div className="text-sm font-bold text-slate-700 mb-2">Points clés</div>
              <ul className="space-y-2">
                {exp.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-0.5 text-lg leading-none" style={{ color: STAGE_COLORS[stage] }}>●</span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>

            {/* Role of meanders */}
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4">
              <div className="text-sm font-bold text-emerald-800 mb-2">🌿 Rôle des méandres</div>
              <ul className="text-sm text-emerald-700 space-y-1.5">
                <li>↪ <b>Allongent</b> le trajet de l'eau</li>
                <li>🐌 <b>Ralentissent</b> la vitesse du flux</li>
                <li>💧 <b>Favorisent l'infiltration</b> dans les nappes</li>
                <li>🐟 <b>Diversifient</b> les habitats aquatiques</li>
                <li>🌾 <b>Déposent</b> les sédiments fertiles</li>
              </ul>
            </div>

            {/* Role of lit majeur / zone humide */}
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-4">
              <div className="text-sm font-bold text-blue-800 mb-2">🏞 Lit majeur (zone humide)</div>
              <ul className="text-sm text-blue-700 space-y-1.5">
                <li>📦 <b>Stocke</b> les volumes de crue</li>
                <li>⏱ <b>Retarde</b> l'onde de crue en aval</li>
                <li>🧲 <b>Filtre</b> les polluants naturellement</li>
                <li>🌳 <b>Supporte</b> une végétation riveraine riche</li>
                <li>🏙 <b>Protège</b> les zones urbanisées en aval</li>
              </ul>
            </div>

            {/* Flow speed indicator */}
            <div className="bg-white rounded-2xl shadow border border-slate-200 p-4">
              <div className="text-sm font-bold text-slate-700 mb-2">Vitesse du flux</div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Lent</span>
                <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${[18, 48, 98, 52][stage]}%`,
                      backgroundColor: STAGE_COLORS[stage]
                    }}
                  />
                </div>
                <span className="text-xs text-slate-500">Rapide</span>
              </div>
              <div className="text-center text-xs font-semibold mt-1" style={{ color: STAGE_COLORS[stage] }}>
                {["Faible", "Modéré", "Fort – Crue !", "Décroissant"][stage]}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex gap-2">
              <button
                onClick={() => { setStage(s => Math.max(0, s - 1)); setAuto(false); }}
                disabled={stage === 0}
                className="flex-1 py-2 rounded-xl bg-slate-200 text-slate-700 font-semibold text-sm disabled:opacity-30 hover:bg-slate-300 transition"
              >
                ← Précédent
              </button>
              <button
                onClick={() => { setStage(s => Math.min(3, s + 1)); setAuto(false); }}
                disabled={stage === 3}
                className="flex-1 py-2 rounded-xl font-semibold text-sm text-white transition"
                style={{ backgroundColor: STAGE_COLORS[Math.min(3, stage + 1)] }}
              >
                Suivant →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom legend */}
      <footer className="bg-white border-t border-slate-200 px-6 py-2 flex gap-6 flex-wrap items-center justify-center">
        {[
          { color: "#3b82f6", label: "Eau – étiage" },
          { color: "#f59e0b", label: "Eau – montée" },
          { color: "#ef4444", label: "Eau – crue" },
          { color: "#06b6d4", label: "Eau – décrue" },
          { color: "#22c55e", label: "Lit majeur (zone humide)" },
          { color: "#3b82f6", label: "Lit mineur (chenaux)" },
          { color: "#5d4e37", label: "Berge / alluvions" },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-slate-600">{item.label}</span>
          </div>
        ))}
        <span className="text-xs text-slate-400 ml-4">Vue en coupe transversale – Simulation pédagogique</span>
      </footer>

      {/* Species Modal */}
      {selectedSpecies && (
        <SpeciesModal 
          species={selectedSpecies} 
          onClose={() => setSelectedSpecies(null)} 
        />
      )}
    </div>
  );
}
