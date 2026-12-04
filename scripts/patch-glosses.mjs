// Clearer English for Collins-only entries whose first dictionary sense was a one-word cross-reference.
import { readFileSync, writeFileSync } from 'node:fs';

const fix = {
  abate: ['verb', 'To become less strong or intense.'],
  accuse: ['verb', 'To say that someone has done something wrong.'],
  means: ['noun', 'A way of doing something, or the money and resources someone has.'],
  adjust: ['verb', 'To change something slightly so that it works better or fits.'],
  alert: ['noun', 'A warning of danger, or the state of being watchful and ready.'],
  harass: ['verb', 'To trouble or annoy someone repeatedly.'],
  cop: ['noun', 'A police officer.'],
  defy: ['verb', 'To refuse to obey, or to resist openly.'],
  discard: ['verb', 'To get rid of something you no longer want.'],
  mar: ['verb', 'To spoil or damage the appearance or quality of something.'],
  memorial: ['noun', 'Something built or done to honour a person who has died.'],
  prune: ['verb', 'To cut unwanted parts off a plant, or a dried plum.'],
  retrieve: ['verb', 'To get something back.'],
  scan: ['verb', 'To look through something carefully, or to examine it with a machine.'],
  adjourn: ['verb', 'To pause a meeting so that it continues at a later time.'],
  amenity: ['noun', 'A feature that makes a place more pleasant or convenient.'],
  apparel: ['noun', 'Clothing.'],
  axle: ['noun', 'A rod on which a wheel turns.'],
  bleach: ['verb', 'To make something whiter or lighter.'],
  budge: ['verb', 'To move slightly, often when it is difficult to move.'],
  capsize: ['verb', 'To turn over in the water.'],
  carving: ['noun', 'An object shaped by cutting, or the act of cutting it.'],
  covert: ['adjective', 'Secret or not shown openly.'],
  cuff: ['noun', 'The end of a sleeve, or a blow with an open hand.'],
  deference: ['noun', 'Polite respect for someone.'],
  derivative: ['adjective', 'Coming from or based on something else, often without new ideas.'],
  devout: ['adjective', 'Having deep religious feeling, or sincere.'],
  dismal: ['adjective', 'Gloomy, or depressingly bad.'],
  dispense: ['verb', 'To give something out, or to manage without it.'],
  dribble: ['verb', 'To let liquid fall in small drops, or to move a ball with short kicks or bounces.'],
  drizzle: ['noun', 'Very light rain.'],
  ecstasy: ['noun', 'A feeling of overwhelming happiness.'],
  erstwhile: ['adjective', 'Former; from an earlier time.'],
  exchequer: ['noun', 'A national treasury, or the funds it holds.'],
  exhale: ['verb', 'To breathe out.'],
  falter: ['verb', 'To hesitate, or to become weaker and less steady.'],
  fester: ['verb', 'To become infected, or for resentment to grow worse.'],
  fictitious: ['adjective', 'Invented rather than true or real.'],
  fleck: ['noun', 'A small mark, spot, or particle.'],
  fleeting: ['adjective', 'Lasting only a very short time.'],
  frolic: ['verb', 'To play or behave in a lively, cheerful way.'],
  furtive: ['adjective', 'Secretive, as if trying not to be noticed.'],
  gallant: ['adjective', 'Brave, or politely attentive.'],
  gobble: ['verb', 'To eat something quickly and noisily.'],
  hale: ['adjective', 'Strong and healthy.'],
  impenetrable: ['adjective', 'Impossible to get through, or impossible to understand.'],
  inhale: ['verb', 'To breathe in.'],
  insular: ['adjective', 'Narrow in outlook, or relating to an island.'],
  lethargic: ['adjective', 'Lacking energy; feeling unwilling to move or act.'],
  lurid: ['adjective', 'Unpleasantly vivid, shocking, or sensational.'],
  lush: ['adjective', 'Growing thickly and healthily, or luxuriously rich.'],
  maternal: ['adjective', 'Relating to a mother.'],
  matrix: ['noun', 'The setting in which something develops, or an arrangement in rows and columns.'],
  mete: ['verb', 'To give out a measure of something, especially a punishment.'],
  optic: ['adjective', 'Relating to the eye or to sight.'],
  predominant: ['adjective', 'More common or more powerful than others.'],
  prohibitive: ['adjective', 'So high in cost, or so strict, that it prevents something.'],
  qualitative: ['adjective', 'Concerned with quality rather than with a measured amount.'],
  quell: ['verb', 'To put an end to something, usually unrest or a feeling.'],
  ramshackle: ['adjective', 'Badly built and in poor condition.'],
  rebellious: ['adjective', 'Refusing to obey authority.'],
  redirect: ['verb', 'To send someone or something in a different direction.'],
  revere: ['verb', 'To respect and admire someone deeply.'],
  rind: ['noun', 'The tough outer skin of fruit, cheese, or bacon.'],
  sanitary: ['adjective', 'Clean, and concerned with protecting health.'],
  scurry: ['verb', 'To move hurriedly with short quick steps.'],
  secrete: ['verb', 'To produce and release a substance, or to hide something.'],
  seethe: ['verb', 'To be full of anger that you do not fully show, or to boil.'],
  seminal: ['adjective', 'Having a strong influence on later work.'],
  shoplift: ['verb', 'To steal goods from a shop while pretending to be a customer.'],
  solicit: ['verb', 'To ask someone for something, such as money, help, or support.'],
  sublime: ['adjective', 'Of such beauty or excellence that it inspires awe.'],
  swagger: ['verb', 'To walk or behave with too much confidence.'],
  tally: ['noun', 'A current score or count, or a match between two amounts.'],
  treacherous: ['adjective', 'Likely to betray, or dangerous to deal with.'],
  veritable: ['adjective', 'Used to stress that something really is what you call it.'],
  vie: ['verb', 'To compete eagerly with someone.'],
  wry: ['adjective', 'Dryly humorous, often with a twist of irony, or twisted to one side.'],
  CD: ['noun', 'A compact disc used to store music or data.'],
  cue: ['noun', 'A signal for someone to begin, or a hint about what to do.'],
  dose: ['noun', 'A measured amount of a medicine taken at one time.'],
  'CD-ROM': ['noun', 'A compact disc that stores data for a computer.'],
  drab: ['adjective', 'Dull in colour or lacking interest.'],
  extrovert: ['noun', 'A lively person who enjoys being with other people.'],
  phd: ['noun', 'A doctoral university degree, a Doctor of Philosophy.'],
  wean: ['verb', "To accustom a baby to food other than its mother's milk."],
};

const path = new URL('../public/data/exam-words.json', import.meta.url);
const data = JSON.parse(readFileSync(path, 'utf8'));
let n = 0;
for (const w of data.words) {
  const hit = fix[w.w];
  if (!hit) continue;
  const words = (w.def || '').replace(/[.]$/, '').trim().split(/\s+/).filter(Boolean);
  if (w.def && words.length >= 3) continue;
  w.pos = hit[0];
  w.def = hit[1];
  delete w.zh;
  n++;
}
writeFileSync(path, JSON.stringify(data));
console.log('patched', n, 'without def', data.words.filter((w) => !w.def).length);
