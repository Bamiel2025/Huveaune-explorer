import { PhaseInfo, QuizQuestion, GlossaryItem, SimulationPhase } from './types';

export const NATURAL_PHASES: Record<SimulationPhase, PhaseInfo> = {
  etiage: {
    id: 'etiage',
    name: 'Étiage (Basses eaux)',
    scientificName: 'Niveau d\'eau minimum',
    description: 'Période de l\'année où le débit d\'un cours d\'eau atteint son point le plus bas (généralement en fin d\'été). L\'eau reste localisée uniquement au fond du lit mineur.',
    wetlandEffect: 'La zone humide est asséchée ou légèrement humide en surface. Elle agit comme une réserve foncière prête à recevoir l\'eau.',
    meanderEffect: 'Les méandres prolongent le parcours de l\'eau, maintenant un écoulement minimal et conservant l\'humidité locale.',
    ripisylveEffect: 'La forêt riveraine fournit de l\'ombre, régulant la température de l\'eau pour préserver la faune aquatique en détresse thermique.',
    riskLevel: 'Faible',
    waterLevelPct: 15,
    flowSpeed: 1.5,
    spongeSaturation: 10,
  },
  montee: {
    id: 'montee',
    name: 'Montée des eaux',
    scientificName: 'Crue naissante',
    description: 'Suite à des précipitations importantes en amont, le niveau d\'eau augmente progressivement. Le lit mineur commence à se remplir entièrement.',
    wetlandEffect: 'La nappe phréatique sous la zone humide remonte. Le sol commence à s\'imbiber doucement d\'eau comme une éponge.',
    meanderEffect: 'Le courant s\'accélère dans les virages extérieurs des méandres, mais le tracé sinueux commence déjà à dissiper l\'énergie cinétique.',
    ripisylveEffect: 'Les racines et les troncs de la ripisylve freinent doucement les premiers débordements sur les berges.',
    riskLevel: 'Modéré',
    waterLevelPct: 45,
    flowSpeed: 3.2,
    spongeSaturation: 40,
  },
  crue: {
    id: 'crue',
    name: 'Pic de Crue',
    scientificName: 'Débordement majeur',
    description: 'Le cours d\'eau déborde largement de ses lits mineurs pour envahir le lit majeur (la zone humide). L\'eau est stockée en surface et l\'inondation reste contrôlée dans l\'espace naturel.',
    wetlandEffect: 'Fonction d\'éponge maximale : la zone humide stocke d\'immenses volumes de crue, diminuant drastiquement la hauteur d\'eau en aval.',
    meanderEffect: 'La sinuosité des méandres allonge le temps de parcours de l\'eau. Elle étale la crue dans le temps, diminuant le débit de pointe.',
    ripisylveEffect: 'La végétation dense de la ripisylve crée une rugosité majeure qui freine puissamment la vitesse du courant dévastateur.',
    riskLevel: 'Élevé',
    waterLevelPct: 85,
    flowSpeed: 4.8,
    spongeSaturation: 100,
  },
  decrue: {
    id: 'decrue',
    name: 'Décrue progressive',
    scientificName: 'Retour progressif au lit',
    description: 'Les pluies se sont arrêtées. L\'eau se retire lentement du lit majeur pour retourner se concentrer au sein du seul lit mineur.',
    wetlandEffect: 'Restitution lente : la zone humide libère progressivement l\'eau stockée, évitant un tarissement brutal et filtrant les sédiments.',
    meanderEffect: 'L\'écoulement sinueux aide à redéposer les sédiments fertiles (limons) de manière homogène sur le sol.',
    ripisylveEffect: 'Les arbres stabilisent les berges humides fragilisées par la décrue, empêchant les éboulements ou glissements de terrain.',
    riskLevel: 'Modéré',
    waterLevelPct: 40,
    flowSpeed: 2.5,
    spongeSaturation: 60,
  },
};

export const AMENAGED_PHASES: Record<SimulationPhase, PhaseInfo> = {
  etiage: {
    id: 'etiage',
    name: 'Étiage (Basses eaux)',
    scientificName: 'Canal à sec',
    description: 'En période d\'étiage, le lit rectiligne bétonné ou creusé évacue l\'eau trop vite. Il n\'y a aucune rétention d\'humidité ambiante.',
    wetlandEffect: 'Aucune zone humide : le sol avoisinant est complètement drainé et stérile. La biodiversité locale a disparu.',
    meanderEffect: 'L\'absence de méandres empêche la création d\'habitats aquatiques profonds (fosses) indispensables à la survie des poissons.',
    ripisylveEffect: 'Absence d\'arbres : l\'eau est exposée au soleil direct, surchauffe rapidement, entraînant l\'eutrophisation et la mort des poissons.',
    riskLevel: 'Modéré',
    waterLevelPct: 10,
    flowSpeed: 2.8,
    spongeSaturation: 0,
  },
  montee: {
    id: 'montee',
    name: 'Montée des eaux',
    scientificName: 'Accélération hydraulique',
    description: 'Sans méandres pour freiner l\'eau, le niveau d\'eau monte avec une rapidité fulgurante dans le chenal artificiel.',
    wetlandEffect: 'Le sol imperméabilisé ou asséché ne joue aucun rôle tampon. L\'énergie hydraulique brute reste entière.',
    meanderEffect: 'Le canal droit agit comme un toboggan géant : l\'eau glisse sans aucune entrave de frottement.',
    ripisylveEffect: 'L\'absence de végétation sur les berges artificielles élimine tout frottement latéral capable de ralentir la crue.',
    riskLevel: 'Élevé',
    waterLevelPct: 60,
    flowSpeed: 6.5,
    spongeSaturation: 0,
  },
  crue: {
    id: 'crue',
    name: 'Pic de Crue Catastrophique',
    scientificName: 'Onde de crue violente',
    description: 'L\'eau s\'accumule à une vitesse extrême et déborde violemment. N\'ayant pas d\'espace naturel pour s\'étendre, elle frappe de plein fouet les zones habitées en aval.',
    wetlandEffect: 'Pas d\'éponge : sans zone d\'expansion, l\'onde de crue est abrupte, massive et déferle sans aucun amorti disponible.',
    meanderEffect: 'Le temps de transit très court rassemble toute l\'eau en un seul pic de débit ultra-violent et destructeur.',
    ripisylveEffect: 'Sans racines pour maintenir le terrain, les berges non bétonnées s\'effondrent, créant des embâcles dangereux de boue.',
    riskLevel: 'Très Élevé',
    waterLevelPct: 100,
    flowSpeed: 10.0,
    spongeSaturation: 0,
  },
  decrue: {
    id: 'decrue',
    name: 'Décrue ultra-rapide',
    scientificName: 'Tarissement brutal',
    description: 'L\'eau s\'évacue très rapidement vers l\'aval, laissant derrière elle un milieu stérile et des infrastructures dévastées.',
    wetlandEffect: 'Aucune restitution d\'eau progressive : le fleuve retourne immédiatement à un débit très faible sans transition.',
    meanderEffect: 'La rectitude empêche le dépôt sédimentaire bénéfique, provoquant une érosion importante du fond du lit.',
    ripisylveEffect: 'Pas de protection : le lit est sujet à une érosion régressive majeure en cas de fortes pluies futures.',
    riskLevel: 'Modéré',
    waterLevelPct: 20,
    flowSpeed: 4.5,
    spongeSaturation: 0,
  },
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Quel est le rôle principal d'une zone humide lors d'une crue ?",
    options: [
      "Faire couler l'eau le plus rapidement possible vers la mer.",
      "Stocker l'excédent d'eau comme une éponge pour réduire la hauteur d'eau en aval.",
      "Empêcher totalement la pluie de tomber sur le bassin versant.",
      "Produire de l'électricité grâce au courant fort."
    ],
    correctIndex: 1,
    explanation: "La zone humide agit comme une éponge géante (zone d'expansion de crue). En absorbant et retenant l'excédent d'eau, elle diminue significativement le pic de crue et protège les zones habitées en aval."
  },
  {
    id: 2,
    question: "Comment les méandres (courbes de la rivière) aident-ils à limiter les risques ?",
    options: [
      "Ils augmentent la vitesse de l'eau pour vider la rivière.",
      "Ils créent des tourbillons pour faire couler l'eau dans le sol.",
      "Ils allongent le tracé et freinent l'eau par frottement, étalant le pic de crue dans le temps.",
      "Ils sont uniquement esthétiques mais n'ont aucun rôle hydraulique."
    ],
    correctIndex: 2,
    explanation: "Un parcours sinueux (méandres) allonge la distance parcourue par l'eau et augmente les frottements. Cela ralentit le courant et répartit l'arrivée d'eau sur une plus longue durée, réduisant l'intensité de la crue (écrêtement de la crue)."
  },
  {
    id: 3,
    question: "Qu'est-ce que la ripisylve ?",
    options: [
      "La forêt présente le long des berges d'un cours d'eau.",
      "Un type d'argile très imperméable.",
      "Une digue artificielle construite en béton armé.",
      "La faune vivant exclusivement au fond de l'eau."
    ],
    correctIndex: 0,
    explanation: "La ripisylve désigne l'ensemble des formations boisées, buissonnantes et herbacées situées sur les rives d'un cours d'eau. Ses racines maintiennent le sol et ses troncs font obstacle au courant."
  },
  {
    id: 4,
    question: "Quel est l'effet de la chenalisation ou rectification (rendre une rivière toute droite) ?",
    options: [
      "Cela protège mieux toutes les villes d'un coup.",
      "Cela recrée d'excellents écosystèmes pour la biodiversité.",
      "Cela accélère le courant et transfère une crue plus violente et rapide vers l'aval.",
      "Cela assainit complètement la qualité de l'eau."
    ],
    correctIndex: 2,
    explanation: "Rendre une rivière droite (rectificatrice) supprime les méandres et accélère grandement la vitesse de l'eau. Au lieu d'absorber l'énergie, le lit rectiligne envoie une onde de crue massive et dévastatrice sur les communes situées en aval."
  },
  {
    id: 5,
    question: "Comment appelle-t-on le débit bas ou niveau d'eau le plus bas d'un fleuve ?",
    options: [
      "L'inondation",
      "L'étiage",
      "Le lit majeur",
      "La décantation"
    ],
    correctIndex: 1,
    explanation: "L'étiage correspond à la période de basses eaux d'un cours d'eau. C'est l'opposé de la crue. Pendant l'étiage, la zone humide restitue de l'eau pour maintenir un débit minimal suffisant pour la survie des poissons."
  }
];

export const GLOSSARY: GlossaryItem[] = [
  {
    term: "Zone Humide",
    category: "Écosystème / Aménagement",
    definition: "Région où l'eau est le principal facteur contrôlant le milieu et la vie végétale et animale associée. Elle comprend des marais, des tourbières ou des prairies alluviales inondables.",
    role: "Agit comme une éponge naturelle géante : stocke l'eau lors des crues pour la relâcher doucement en période de sécheresse tout en la filtrant.",
    icon: "Droplets"
  },
  {
    term: "Méandre",
    category: "Hydrologie",
    definition: "Sinuosité large et régulière d'un cours d'eau en pente faible. Il se forme naturellement sous l'effet de l'érosion de la berge externe et du dépôt de sédiments sur la berge interne.",
    role: "Allonge le parcours de l'eau, ralentit la vitesse d'écoulement du courant et dissipe l'énergie cinétique du flux pendant une crue.",
    icon: "TrendingUp"
  },
  {
    term: "Ripisylve",
    category: "Botanique / Écosystème",
    definition: "Forêt ou ripisylve riveraine constituée d'arbres (saules, aulnes, peupliers), d'arbustes et de plantes herbacées qui se développent le long des berges rivulaires.",
    role: "Retient mécaniquement la terre des berges grâce à son réseau de racines, ralentit l'eau en créant un obstacle naturel (rugosité), et offre des zones d'ombrage bénéfiques à la faune.",
    icon: "Trees"
  },
  {
    term: "Lit Mineur",
    category: "Hydrologie / Topographie",
    definition: "Espace délimité par les berges dans lequel l'eau s'écoule la majeure partie du temps en dehors des périodes de crues extrêmes.",
    role: "Canalise l'écoulement ordinaire et maintient de l'eau stagnante ou courante pour l'écosystème en temps normal ou d'étiage.",
    icon: "Anchor"
  },
  {
    term: "Lit Majeur",
    category: "Hydrologie / Topographie",
    definition: "Espace occupé temporairement par le cours d'eau lors de ses débordements lors des crues les plus fortes. Sa limite correspond au niveau de la plus grande crue historique.",
    role: "Zone d'expansion naturelle d'une crue offrant l'espace nécessaire au fleuve pour s'étendre sans toucher directement des infrastructures humaines.",
    icon: "Maximize"
  },
  {
    term: "Étiage",
    category: "Hydrologie",
    definition: "Débit minimal ou niveau le plus bas atteint par un cours d'eau à une période donnée (souvent en été sous l'effet de l'évaporation et de l'absence de pluie).",
    role: "Indique la phase critique pour la biodiversité aquatique, où le soutien apporté par les zones humides environnantes est indispensable.",
    icon: "CloudSun"
  },
  {
    term: "Écrêtement de Crue",
    category: "Gestion des Risques",
    definition: "Phénomène de diminution de la hauteur maximale (le pic) d'une crue par étalement du volume d'eau dans le temps et dans l'espace.",
    role: "Réduit la violence du pic d'inondation en aval en répartissant la libération des masses d'eau, évitant ainsi la submersion soudaine des habitations.",
    icon: "Shield"
  }
];
