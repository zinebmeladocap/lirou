// Correspondances graphème → phonèmes (tokens simplifiés).
// Un id de graphème est son écriture, suivie éventuellement de ":valeur" pour
// distinguer une lecture contextuelle (ex. "s:z" = s qui chante z dans "rose").
export const GRAPHEMES: Record<string, string[]> = {
  a: ['a'], à: ['a'], â: ['a'],
  i: ['i'], î: ['i'], y: ['i'],
  o: ['o'], ô: ['o'],
  u: ['u'], û: ['u'],
  é: ['é'], e: ['ə'],
  l: ['l'], ll: ['l'], r: ['r'], rr: ['r'], m: ['m'], mm: ['m'],
  s: ['s'], ss: ['s'], f: ['f'], ff: ['f'], ch: ['ch'], n: ['n'], nn: ['n'],
  v: ['v'], j: ['j'], p: ['p'], pp: ['p'], t: ['t'], tt: ['t'], d: ['d'],
  b: ['b'], c: ['k'], k: ['k'], g: ['g'],
  ou: ['ou'], où: ['ou'], on: ['on'], om: ['on'],
  an: ['an'], en: ['an'], am: ['an'], em: ['an'],
  in: ['in'], ain: ['in'], ein: ['in'], im: ['in'],
  oi: ['wa'], oî: ['wa'],
  è: ['è'], ê: ['è'], 'e:è': ['è'],
  ai: ['è'], aî: ['è'], ei: ['è'],
  eu: ['eu'], œu: ['eu'], au: ['o'], eau: ['o'],
  z: ['z'], 's:z': ['z'], 'c:s': ['s'], ç: ['s'], 'g:j': ['j'],
  gu: ['g'], qu: ['k'], q: ['k'],
  gn: ['gn'],
  ill: ['i', 'y'], eil: ['è', 'y'], eill: ['è', 'y'], ail: ['a', 'y'], aill: ['a', 'y'],
  euil: ['eu', 'y'], euill: ['eu', 'y'], ouill: ['ou', 'y'],
  ph: ['f'], er: ['é'], ez: ['é'], es: ['é'], et: ['è'],
  x: ['k', 's'], w: ['w'],
  ien: ['y', 'in'], oin: ['w', 'in'], un: ['in'],
  h: [],
}

export const CONSONANT_PHONEMES = new Set([
  'l', 'r', 'm', 's', 'f', 'ch', 'n', 'v', 'j', 'p', 't', 'd', 'b', 'k', 'g', 'z', 'gn',
])

export const graphemeText = (id: string) => id.split(':')[0]

export type SoundKind = 'vowel' | 'consonant' | 'special'

export interface Sound {
  id: string
  /** Affichage principal (ex. "an · en") */
  label: string
  /** Graphèmes enseignés dans cette leçon */
  graphemes: string[]
  /** Texte prononcé par la synthèse vocale pour faire entendre le son */
  say: string
  /** Mot-repère (doit exister dans WORDS) */
  key: string
  /** Phonème à détecter à l'oral (exercices "j'entends / je n'entends pas") */
  detect?: string
  kind: SoundKind
  tip: string
}

export const SOUNDS: Sound[] = [
  { id: 'a', label: 'a', graphemes: ['a', 'à', 'â'], say: 'a', key: 'ananas', detect: 'a', kind: 'vowel', tip: 'Ouvre grand la bouche : aaa ! Comme chez le docteur.' },
  { id: 'i', label: 'i', graphemes: ['i', 'î'], say: 'i', key: 'lit', detect: 'i', kind: 'vowel', tip: 'Fais un grand sourire : iii !' },
  { id: 'o', label: 'o', graphemes: ['o', 'ô'], say: 'oh', key: 'moto', detect: 'o', kind: 'vowel', tip: 'Fais une bouche toute ronde : ooo !' },
  { id: 'u', label: 'u', graphemes: ['u', 'û'], say: 'u', key: 'lune', detect: 'u', kind: 'vowel', tip: 'Avance tes lèvres comme pour un bisou : uuu !' },
  { id: 'é', label: 'é', graphemes: ['é'], say: 'et', key: 'épée', detect: 'é', kind: 'vowel', tip: 'Souris un petit peu : ééé !' },
  { id: 'e', label: 'e', graphemes: ['e'], say: 'e', key: 'cheval', detect: 'ə', kind: 'vowel', tip: 'Bouche un peu ouverte, comme dans « le » : eee.' },
  { id: 'l', label: 'l', graphemes: ['l', 'll'], say: 'le', key: 'lune', detect: 'l', kind: 'consonant', tip: 'Ta langue touche le haut de ta bouche : llll. Les lettres grises ne se lisent pas !' },
  { id: 'r', label: 'r', graphemes: ['r', 'rr'], say: 're', key: 'rat', detect: 'r', kind: 'consonant', tip: 'Ça gratte au fond de la gorge, comme un tigre : rrrr !' },
  { id: 'm', label: 'm', graphemes: ['m', 'mm'], say: 'me', key: 'mamie', detect: 'm', kind: 'consonant', tip: 'Ferme la bouche : mmm, comme quand c’est bon !' },
  { id: 's', label: 's', graphemes: ['s', 'ss'], say: 'se', key: 'sumo', detect: 's', kind: 'consonant', tip: 'Le serpent siffle : sssss !' },
  { id: 'f', label: 'f', graphemes: ['f', 'ff'], say: 'feu', key: 'fée', detect: 'f', kind: 'consonant', tip: 'Tes dents touchent ta lèvre et tu souffles : ffff.' },
  { id: 'ch', label: 'ch', graphemes: ['ch'], say: 'che', key: 'chat', detect: 'ch', kind: 'consonant', tip: 'Deux lettres pour un son : chhhh ! Chut !' },
  { id: 'n', label: 'n', graphemes: ['n', 'nn'], say: 'ne', key: 'nid', detect: 'n', kind: 'consonant', tip: 'Ça vibre dans le nez : nnnn.' },
  { id: 'v', label: 'v', graphemes: ['v'], say: 'veu', key: 'vélo', detect: 'v', kind: 'consonant', tip: 'Comme f, mais ta gorge vibre : vvvv, l’avion !' },
  { id: 'j', label: 'j', graphemes: ['j'], say: 'je', key: 'jus', detect: 'j', kind: 'consonant', tip: 'Comme ch, mais ta gorge vibre : jjjj.' },
  { id: 'p', label: 'p', graphemes: ['p', 'pp'], say: 'peu', key: 'papa', detect: 'p', kind: 'consonant', tip: 'Tes lèvres font une petite explosion : p !' },
  { id: 't', label: 't', graphemes: ['t', 'tt'], say: 'te', key: 'tomate', detect: 't', kind: 'consonant', tip: 'Ta langue tape derrière tes dents : t !' },
  { id: 'd', label: 'd', graphemes: ['d'], say: 'de', key: 'dodo', detect: 'd', kind: 'consonant', tip: 'Comme t, mais ta gorge vibre : d !' },
  { id: 'b', label: 'b', graphemes: ['b'], say: 'beu', key: 'bébé', detect: 'b', kind: 'consonant', tip: 'Comme p, mais ta gorge vibre : b !' },
  { id: 'k', label: 'c · k', graphemes: ['c', 'k'], say: 'que', key: 'café', detect: 'k', kind: 'consonant', tip: 'Ça claque au fond de la bouche : k ! On l’écrit c (devant a, o, u) ou k.' },
  { id: 'g', label: 'g', graphemes: ['g'], say: 'gueu', key: 'gare', detect: 'g', kind: 'consonant', tip: 'Comme k, mais ta gorge vibre : g ! (devant a, o, u)' },
  { id: 'ou', label: 'ou', graphemes: ['ou', 'où'], say: 'ou', key: 'loup', detect: 'ou', kind: 'vowel', tip: 'Deux lettres, un seul son : ou, comme le loup !' },
  { id: 'on', label: 'on', graphemes: ['on', 'om'], say: 'on', key: 'mouton', detect: 'on', kind: 'vowel', tip: 'o + n = on. Le son passe par le nez !' },
  { id: 'an', label: 'an · en', graphemes: ['an', 'en', 'am', 'em'], say: 'an', key: 'maman', detect: 'an', kind: 'vowel', tip: 'an et en font le même son, comme maman et la dent.' },
  { id: 'in', label: 'in · ain', graphemes: ['in', 'ain', 'ein', 'im'], say: 'hein', key: 'lapin', detect: 'in', kind: 'vowel', tip: 'in, ain, ein : même son, comme le lapin et le pain.' },
  { id: 'oi', label: 'oi', graphemes: ['oi', 'oî'], say: 'oua', key: 'roi', detect: 'wa', kind: 'vowel', tip: 'o + i = oi, ça se lit « oua », comme le roi !' },
  { id: 'è', label: 'è · ê', graphemes: ['è', 'ê', 'e:è'], say: 'ait', key: 'fête', detect: 'è', kind: 'vowel', tip: 'è, ê, ou e devant deux consonnes (la mer) : la bouche s’ouvre un peu.' },
  { id: 'ai', label: 'ai · ei', graphemes: ['ai', 'aî', 'ei'], say: 'ait', key: 'lait', detect: 'è', kind: 'vowel', tip: 'ai et ei se lisent « è », comme le lait et la reine.' },
  { id: 'eu', label: 'eu', graphemes: ['eu', 'œu'], say: 'eux', key: 'feu', detect: 'eu', kind: 'vowel', tip: 'eu ou œu, comme le feu et l’œuf !' },
  { id: 'au', label: 'au · eau', graphemes: ['au', 'eau'], say: 'eau', key: 'bateau', detect: 'o', kind: 'vowel', tip: 'au et eau se lisent « o », comme le bateau.' },
  { id: 'cl', label: 'br · pl', graphemes: [], say: 'bra', key: 'arbre', kind: 'special', tip: 'Deux consonnes collées : on les lit vite, l’une après l’autre. b + r + a = bra !' },
  { id: 'z', label: 'z', graphemes: ['z'], say: 'zeu', key: 'zèbre', detect: 'z', kind: 'consonant', tip: 'L’abeille fait zzzz !' },
  { id: 'sz', label: 's = z', graphemes: ['s:z'], say: 'zeu', key: 'rose', detect: 'z', kind: 'special', tip: 'Entre deux voyelles, la lettre s chante « z » : une rose.' },
  { id: 'cs', label: 'ce · ci · ç', graphemes: ['c:s', 'ç'], say: 'se', key: 'citron', detect: 's', kind: 'special', tip: 'Devant e, i, y, le c se lit « s » : un citron. Avec ç aussi : un garçon.' },
  { id: 'gj', label: 'ge · gi', graphemes: ['g:j'], say: 'je', key: 'girafe', detect: 'j', kind: 'special', tip: 'Devant e, i, y, le g se lit « j » : une girafe.' },
  { id: 'guqu', label: 'gu · qu', graphemes: ['gu', 'qu', 'q'], say: 'que', key: 'requin', kind: 'special', tip: 'gu se lit « g » (une bague) et qu se lit « k » (un requin).' },
  { id: 'gn', label: 'gn', graphemes: ['gn'], say: 'gne', key: 'montagne', detect: 'gn', kind: 'consonant', tip: 'g + n = gn, comme dans la montagne.' },
  { id: 'ill', label: 'ill · eil', graphemes: ['ill', 'eil', 'eill', 'ail', 'aill', 'euil', 'euill', 'ouill'], say: 'ille', key: 'soleil', detect: 'y', kind: 'special', tip: 'ill, eil, ail : comme la fille, le soleil et l’ail.' },
  { id: 'ph', label: 'ph', graphemes: ['ph'], say: 'feu', key: 'éléphant', detect: 'f', kind: 'special', tip: 'p + h = ph, ça se lit « f » comme l’éléphant !' },
  { id: 'er', label: 'er · ez · et', graphemes: ['er', 'ez', 'es', 'et'], say: 'et', key: 'panier', kind: 'special', tip: 'À la fin d’un mot, er, ez, es se lisent « é » (le nez) et et se lit « è » (le jouet).' },
  { id: 'x', label: 'x', graphemes: ['x'], say: 'ks', key: 'taxi', detect: 'k', kind: 'special', tip: 'x se lit souvent « ks », comme dans taxi.' },
  { id: 'yw', label: 'y · w · h', graphemes: ['y', 'w'], say: 'i', key: 'pyjama', kind: 'special', tip: 'y se lit comme i (un pyjama), w se lit « ou » (un kiwi) et le h ne se lit pas (un hibou).' },
  { id: 'ien', label: 'ien · oin', graphemes: ['ien', 'oin', 'un'], say: 'ien', key: 'chien', kind: 'special', tip: 'ien comme le chien, oin comme le pingouin, et un comme… un !' },
]

export const SOUND_BY_ID: Record<string, Sound> = Object.fromEntries(SOUNDS.map((s) => [s.id, s]))

/** Pour chaque graphème, le son (leçon) qui l'enseigne. */
export const SOUND_OF_GRAPHEME: Record<string, string> = Object.fromEntries(
  SOUNDS.flatMap((s) => s.graphemes.map((g) => [g, s.id])),
)

export const VOWEL_PARTNERS = ['a', 'i', 'o', 'u', 'é', 'e', 'ou', 'on', 'an', 'in', 'oi', 'è', 'ai', 'eu', 'au']
export const CONSONANT_SOUNDS = ['l', 'r', 'm', 's', 'f', 'ch', 'n', 'v', 'j', 'p', 't', 'd', 'b', 'k', 'g', 'z', 'gn']
