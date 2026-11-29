import { SOUNDS } from '../data/sounds'

/**
 * Certaines voix (Android, iOS) épellent les syllabes courtes qu'elles ne
 * connaissent pas (« lo » → « elle, o »). On fait donc prononcer un mot
 * réel homophone (« lot ») ou une graphie que la voix lit sans hésiter.
 */
const HOMOPHONES: Record<string, string> = {
  // a
  ra: 'rat', cha: 'chat', pa: 'pas', ba: 'bas', ca: 'cas', ga: 'gars', qua: 'cas', ça: 'sa', pha: 'fa',
  // i
  li: 'lit', ri: 'riz', mi: 'mie', fi: 'fit', ni: 'nid', vi: 'vie', ji: 'j’y', pi: 'pie', di: 'dit', ki: 'qui', qui: 'qui', ci: 'si', gi: 'j’y', phi: 'fit', gui: 'gui',
  // o
  lo: 'lot', ro: 'rot', mo: 'mot', so: 'seau', fo: 'faux', cho: 'chaud', no: 'nos', vo: 'veau', po: 'pot', to: 'tôt', do: 'dos', bo: 'beau', co: 'Caux', zo: 'zoo', ço: 'seau', quo: 'Caux', pho: 'faux',
  // u
  ru: 'rue', mu: 'mue', fu: 'fut', ju: 'jus', çu: 'su',
  // é
  lé: 'les', ré: 'rez', mé: 'mes', sé: 'ses', fé: 'fée', ché: 'chez', né: 'nez', jé: 'j’ai', té: 'thé', dé: 'dé', bé: 'bée', ké: 'quai', cé: 'ces', gé: 'j’ai', gué: 'gué', phé: 'fée',
  // e
  fe: 'feu', ve: 'veu', pe: 'peu', be: 'beu', ke: 'que', ge: 'je', gue: 'gueu', ce: 'ce', ze: 'zeu',
  // ou
  lou: 'loup', rou: 'roue', nou: 'nous', vou: 'vous', jou: 'joue', tou: 'tout', dou: 'doux', bou: 'boue', gou: 'goût', chou: 'chou',
  // on
  lon: 'long', ron: 'rond', fon: 'fond', von: 'vont', jon: 'jonc', pon: 'pont', con: 'qu’on', gon: 'gond',
  // an
  lan: 'lent', ran: 'rang', man: 'ment', san: 'sang', fan: 'faon', chan: 'chant', van: 'vent', jan: 'gens', pan: 'paon', tan: 'temps', dan: 'dent', ban: 'banc', can: 'camp', gan: 'gant',
  // in
  rin: 'rein', min: 'main', sin: 'saint', nin: 'nain', tin: 'teint', din: 'daim', bin: 'bain', kin: 'quint',
  // oi
  choi: 'choix', noi: 'noix', voi: 'voix', joi: 'joie', poi: 'pois', doi: 'doigt', boi: 'bois', coi: 'quoi',
  // è / ai
  lè: 'lait', rè: 'raie', mè: 'mais', sè: 'sait', fè: 'fait', nè: 'naît', vè: 'vais', jè: 'jet', pè: 'paix', tè: 'tait', bè: 'baie',
  lai: 'lait', rai: 'raie', sai: 'sait', fai: 'fait', chai: 'chai', nai: 'naît', vai: 'vais', jai: 'geai', pai: 'paix', tai: 'tait', dai: 'dais', bai: 'baie', gai: 'gai',
  // eu
  seu: 'ceux', neu: 'nœud', veu: 'veut', deu: 'deux', keu: 'queue',
  // au / eau
  lau: 'lot', rau: 'rot', mau: 'mot', sau: 'seau', fau: 'faux', chau: 'chaud', nau: 'nos', vau: 'veau', pau: 'pot', tau: 'tôt', dau: 'dos', bau: 'beau', cau: 'Caux',
  // syllabes à 3 lettres
  gro: 'gros', pla: 'plat', bri: 'brie', clo: 'clos', flo: 'flot', tro: 'trop', bra: 'bras', dra: 'drap', fri: 'frit', pri: 'prix', cri: 'cri', gri: 'gris',
}

const VOWEL_SAY: Record<string, string> = Object.fromEntries(
  SOUNDS.filter((s) => s.kind === 'vowel').flatMap((s) => s.graphemes.map((g) => [g.split(':')[0], s.say])),
)

/** Texte à envoyer à la synthèse vocale pour faire entendre une syllabe ou un son écrit. */
export function sayable(text: string): string {
  const t = text.toLowerCase()
  return HOMOPHONES[t] ?? VOWEL_SAY[t] ?? text
}

export const hasHomophone = (text: string) => text.toLowerCase() in HOMOPHONES
