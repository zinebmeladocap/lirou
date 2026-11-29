export interface Sentence {
  text: string
  /** Son (id) à partir duquel la phrase est entièrement lisible */
  after: string
  /** La première option est la bonne réponse */
  options: [string, string, string]
}

// Phrases décodables (+ quelques mots-outils : un, une, est, dans, sur, il y a).
export const SENTENCES: Sentence[] = [
  { text: 'Le rat a une pomme.', after: 'p', options: ['🐀🍎', '🐀🍅', '🐱🍎'] },
  { text: 'Le chat a une tomate.', after: 't', options: ['🐱🍅', '🐱🥔', '🐀🍅'] },
  { text: 'Mamie a une moto.', after: 't', options: ['👵🏍️', '👵🚲', '👨🏍️'] },
  { text: 'La tortue a une tulipe.', after: 't', options: ['🐢🌷', '🐢🍅', '🐀🌷'] },
  { text: 'Papa est malade.', after: 'd', options: ['👨🤒', '👨😂', '👵🤒'] },
  { text: 'Le puma dort.', after: 'd', options: ['🐆😴', '🐆😂', '🐱😴'] },
  { text: 'Le bébé a un robot.', after: 'b', options: ['👶🤖', '👶🚌', '👨🤖'] },
  { text: 'Le canard est sur le lac.', after: 'k', options: ['🦆🏞️', '🦆🌵', '🐢🏞️'] },
  { text: 'Le koala a un café.', after: 'k', options: ['🐨☕', '🐨🥕', '🐆☕'] },
  { text: 'Le bus est à la gare.', after: 'g', options: ['🚌🚉', '🚌🏫', '🏍️🚉'] },
  { text: 'Le loup a un ballon.', after: 'on', options: ['🐺🎈', '🐺🍬', '🐔🎈'] },
  { text: 'La souris a un bonbon.', after: 'on', options: ['🐭🍬', '🐭🎈', '🐱🍬'] },
  { text: 'Maman a une banane.', after: 'an', options: ['👩🍌', '👩🍲', '👶🍌'] },
  { text: 'Le mouton dort dans la tente.', after: 'an', options: ['🐑⛺', '🐑🚚', '🐔⛺'] },
  { text: 'Le lion a mal à la dent.', after: 'an', options: ['🦁🦷', '🦁🦵', '🐺🦷'] },
  { text: 'Le roi a une étoile.', after: 'oi', options: ['🤴⭐', '🤴🍐', '🐟⭐'] },
  { text: 'Le poisson est dans la mer.', after: 'è', options: ['🐟🌊', '🐟🌲', '🐱🌊'] },
  { text: 'Il y a un lapin dans la forêt.', after: 'è', options: ['🐰🌲', '🐰🌊', '🦃🌲'] },
  { text: 'Le chef a du pain.', after: 'è', options: ['👨‍🍳🍞', '👨‍🍳🧂', '🤴🍞'] },
  { text: 'Le chat boit du lait.', after: 'ai', options: ['🐱🥛', '🐱💧', '🐶🥛'] },
  { text: 'La reine a un gâteau.', after: 'au', options: ['👸🎂', '👸🎁', '🐋🎂'] },
  { text: 'Le bateau est sur la mer.', after: 'au', options: ['⛵🌊', '🚗🌊', '⛵🌲'] },
  { text: 'Le docteur a un chapeau.', after: 'au', options: ['🧑‍⚕️🎩', '🧑‍⚕️🎁', '🧑‍🎤🎩'] },
  { text: 'Il y a deux œufs.', after: 'au', options: ['🥚🥚', '🥚', '🥚🥚🥚'] },
  { text: 'Le dragon crache du feu.', after: 'cl', options: ['🐉🔥', '🐉💧', '🦎🔥'] },
  { text: 'La fusée va sur la lune.', after: 'sz', options: ['🚀🌙', '🚀☀️', '🚲🌙'] },
  { text: 'Le tigre a une rose.', after: 'sz', options: ['🐯🌹', '🐯🍓', '🦓🌹'] },
  { text: 'Il y a une fraise sur la chaise.', after: 'sz', options: ['🍓🪑', '🍓🛏️', '🍒🪑'] },
  { text: 'La girafe mange une orange.', after: 'gj', options: ['🦒🍊', '🦒🍋', '🐒🍊'] },
  { text: 'Le garçon fait de la luge.', after: 'gj', options: ['👦🛷', '👦🚲', '👧🛷'] },
  { text: 'Le singe joue de la guitare.', after: 'guqu', options: ['🐒🎸', '🐒🎺', '🦒🎸'] },
  { text: 'Le requin a un masque.', after: 'guqu', options: ['🦈🎭', '🦈🎩', '🐬🎭'] },
  { text: 'La fille a une abeille sur l’oreille.', after: 'ill', options: ['👧🐝', '👧🦋', '👦🐝'] },
  { text: 'Le soleil brille sur la montagne.', after: 'ill', options: ['☀️⛰️', '🌙⛰️', '☀️🌊'] },
  { text: 'L’éléphant a un téléphone.', after: 'ph', options: ['🐘📞', '🐘📷', '🐬📞'] },
  { text: 'Le dauphin saute dans l’eau.', after: 'ph', options: ['🐬🌊', '🐬🌲', '🦭🌊'] },
  { text: 'Le pompier monte sur l’escalier.', after: 'er', options: ['🧑‍🚒🪜', '🧑‍🚒🚗', '🧙🪜'] },
  { text: 'Le sorcier a un balai.', after: 'er', options: ['🧙🧹', '🧙🎸', '🧑‍🌾🧹'] },
  { text: 'Le taxi est jaune.', after: 'x', options: ['🚕', '🚌', '🚲'] },
  { text: 'Le chien joue avec le pingouin.', after: 'ien', options: ['🐕🐧', '🐕🐦', '🐱🐧'] },
]

export interface StoryQuestion {
  q: string
  /** La première option est la bonne réponse */
  options: [string, string, string]
}

export interface Story {
  id: string
  title: string
  cover: string
  lines: string[]
  questions: StoryQuestion[]
}

export const STORIES: Story[] = [
  {
    id: 'gateau',
    title: 'Lirou et le gâteau',
    cover: '🦊🎂',
    lines: [
      'Lirou a faim.',
      'Il va chez mamie.',
      'Mamie a fait un gâteau au chocolat.',
      'Lirou mange une part. Miam !',
    ],
    questions: [
      { q: 'Chez qui va Lirou ?', options: ['👵', '👨', '🤴'] },
      { q: 'Qu’a fait mamie ?', options: ['🎂', '🍕', '🥗'] },
      { q: 'Comment est Lirou à la fin ?', options: ['😋', '😢', '😡'] },
    ],
  },
  {
    id: 'fusee',
    title: 'La fusée de Léo',
    cover: '🚀🌙',
    lines: [
      'Léo monte dans une fusée.',
      'La fusée part vers la lune.',
      'Sur la lune, Léo voit une étoile bleue.',
      'Le soir, il rentre pour dîner.',
    ],
    questions: [
      { q: 'Où va la fusée ?', options: ['🌙', '☀️', '🌊'] },
      { q: 'Que voit Léo ?', options: ['⭐', '🐱', '🌳'] },
      { q: 'De quelle couleur est l’étoile ?', options: ['🔵', '🔴', '🟢'] },
    ],
  },
  {
    id: 'plage',
    title: 'Le pique-nique',
    cover: '🧺🏖️',
    lines: [
      'Samedi, Zoé et papa vont à la plage.',
      'Dans le panier, il y a du pain, du fromage et des fraises.',
      'Un crabe arrive et pince le pied de papa !',
      'Zoé rigole.',
    ],
    questions: [
      { q: 'Où vont Zoé et papa ?', options: ['🏖️', '⛰️', '🏫'] },
      { q: 'Qui pince papa ?', options: ['🦀', '🐝', '🐕'] },
      { q: 'Quels fruits sont dans le panier ?', options: ['🍓', '🍌', '🍐'] },
    ],
  },
  {
    id: 'chien',
    title: 'Le chien perdu',
    cover: '🐕🔎',
    lines: [
      'Ce matin, Max ne trouve plus son chien.',
      'Il le cherche dans le jardin, puis sous le lit.',
      'Enfin, il l’entend aboyer : le chien est dans la cabane !',
      'Max lui fait un gros câlin.',
    ],
    questions: [
      { q: 'Qui est perdu ?', options: ['🐕', '🐱', '🐰'] },
      { q: 'Où est le chien ?', options: ['🛖', '🛏️', '🚗'] },
      { q: 'Que fait Max à la fin ?', options: ['🤗', '😴', '😡'] },
    ],
  },
]
