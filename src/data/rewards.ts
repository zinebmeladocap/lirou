export const AVATARS = ['🦊', '🐻', '🐼', '🐰', '🐯', '🦁', '🐸', '🐵', '🦄', '🐧', '🐨', '🐶']

export const STICKERS: { e: string; n: string }[] = [
  { e: '🦊', n: 'Renard' }, { e: '🐶', n: 'Chien' }, { e: '🐱', n: 'Chat' }, { e: '🐭', n: 'Souris' },
  { e: '🐹', n: 'Hamster' }, { e: '🐰', n: 'Lapin' }, { e: '🐻', n: 'Ours' }, { e: '🐼', n: 'Panda' },
  { e: '🐨', n: 'Koala' }, { e: '🐯', n: 'Tigre' }, { e: '🦁', n: 'Lion' }, { e: '🐮', n: 'Vache' },
  { e: '🐷', n: 'Cochon' }, { e: '🐸', n: 'Grenouille' }, { e: '🐵', n: 'Singe' }, { e: '🐔', n: 'Poule' },
  { e: '🐧', n: 'Pingouin' }, { e: '🐦', n: 'Oiseau' }, { e: '🦆', n: 'Canard' }, { e: '🦉', n: 'Hibou' },
  { e: '🦄', n: 'Licorne' }, { e: '🐝', n: 'Abeille' }, { e: '🦋', n: 'Papillon' }, { e: '🐞', n: 'Coccinelle' },
  { e: '🐢', n: 'Tortue' }, { e: '🐍', n: 'Serpent' }, { e: '🦖', n: 'Dinosaure' }, { e: '🐙', n: 'Pieuvre' },
  { e: '🐬', n: 'Dauphin' }, { e: '🐳', n: 'Baleine' }, { e: '🦈', n: 'Requin' }, { e: '🐠', n: 'Poisson' },
  { e: '🦀', n: 'Crabe' }, { e: '🦒', n: 'Girafe' }, { e: '🐘', n: 'Éléphant' }, { e: '🦓', n: 'Zèbre' },
  { e: '🦘', n: 'Kangourou' }, { e: '🦥', n: 'Paresseux' }, { e: '🦔', n: 'Hérisson' }, { e: '🐿️', n: 'Écureuil' },
  { e: '🦩', n: 'Flamant' }, { e: '🦜', n: 'Perroquet' }, { e: '🦚', n: 'Paon' }, { e: '🐉', n: 'Dragon' },
  { e: '🌈', n: 'Arc-en-ciel' }, { e: '🌟', n: 'Étoile' }, { e: '🌙', n: 'Lune' }, { e: '☀️', n: 'Soleil' },
  { e: '🍩', n: 'Beignet' }, { e: '🍭', n: 'Sucette' }, { e: '🧁', n: 'Gâteau' }, { e: '🍉', n: 'Pastèque' },
  { e: '🚀', n: 'Fusée' }, { e: '🚂', n: 'Train' }, { e: '🎈', n: 'Ballon' }, { e: '🎸', n: 'Guitare' },
  { e: '🏰', n: 'Château' }, { e: '🎠', n: 'Manège' }, { e: '⚽', n: 'Foot' }, { e: '🪁', n: 'Cerf-volant' },
]

export interface ShopItem {
  id: string
  emoji: string
  name: string
  price: number
  kind: 'wear' | 'freeze'
}

export const SHOP: ShopItem[] = [
  { id: 'freeze', emoji: '🧊', name: 'Gel de série', price: 40, kind: 'freeze' },
  { id: 'bow', emoji: '🎀', name: 'Nœud rose', price: 30, kind: 'wear' },
  { id: 'cap', emoji: '🧢', name: 'Casquette', price: 50, kind: 'wear' },
  { id: 'flower', emoji: '🌼', name: 'Fleur', price: 50, kind: 'wear' },
  { id: 'glasses', emoji: '🕶️', name: 'Lunettes de star', price: 80, kind: 'wear' },
  { id: 'tophat', emoji: '🎩', name: 'Chapeau magique', price: 100, kind: 'wear' },
  { id: 'party', emoji: '🥳', name: 'Chapeau de fête', price: 120, kind: 'wear' },
  { id: 'crown', emoji: '👑', name: 'Couronne', price: 200, kind: 'wear' },
]

export interface BadgeDef {
  id: string
  emoji: string
  name: string
  desc: string
}

export const BADGES: BadgeDef[] = [
  { id: 'first', emoji: '🎉', name: 'C’est parti !', desc: 'Terminer sa première leçon' },
  { id: 'perfect', emoji: '💯', name: 'Sans faute', desc: 'Réussir une leçon sans erreur' },
  { id: 'combo10', emoji: '⚡', name: 'Éclair', desc: '10 bonnes réponses d’affilée' },
  { id: 'streak3', emoji: '🔥', name: 'Petite flamme', desc: '3 jours de suite' },
  { id: 'streak7', emoji: '🔥', name: 'Grande flamme', desc: '7 jours de suite' },
  { id: 'streak30', emoji: '🌋', name: 'Volcan', desc: '30 jours de suite' },
  { id: 'xp100', emoji: '🥉', name: '100 XP', desc: 'Gagner 100 points' },
  { id: 'xp500', emoji: '🥈', name: '500 XP', desc: 'Gagner 500 points' },
  { id: 'xp1000', emoji: '🥇', name: '1000 XP', desc: 'Gagner 1000 points' },
  { id: 'stickers20', emoji: '📒', name: 'Collectionneur', desc: 'Avoir 20 autocollants' },
  { id: 'stories', emoji: '📚', name: 'Lecteur', desc: 'Lire les 4 histoires' },
  { id: 'unit-0', emoji: '🅰️', name: 'Les voyelles', desc: 'Finir l’unité 1' },
  { id: 'unit-4', emoji: '🔤', name: 'Syllabes', desc: 'Finir l’unité 5' },
  { id: 'unit-8', emoji: '🏰', name: 'Les sons complexes', desc: 'Finir l’unité 9' },
  { id: 'diploma', emoji: '🎓', name: 'Diplôme de lecteur', desc: 'Finir tout le parcours' },
]
