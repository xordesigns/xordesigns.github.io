const not = (predicate) => (card) => !predicate(card);
const and = (a, b) => (card) => a(card) && b(card);
const or = (a, b) => (card) => a(card) || b(card);

const nameFilter = (name) => (card) =>
  card.cleanNames.some((cleanName) => cleanName.includes(name.toLowerCase()));

const typeFilter = (type) => (card) =>
  card.type.toLowerCase().includes(type.toLowerCase());

const subtypeFilter = (subtype) => (card) =>
  card.subtype.toLowerCase().includes(subtype.toLowerCase());

const effectFilter = (text) => (card) =>
  Object.values(card.effects).some((effect) =>
    effect.text.toLowerCase().includes(text.toLowerCase()),
  );

const functionEffectFilter = (text) => (card) =>
  card.effects.function &&
  card.effects.function.text.toLowerCase().includes(text.toLowerCase());

const interruptEffectFilter = (text) => (card) =>
  card.effects.interrupt &&
  card.effects.interrupt.text.toLowerCase().includes(text.toLowerCase());

const slotFilter = (slot) => (card) =>
  slot.length === 1 &&
  Object.values(card.effects).some((effect) => effect.slots?.includes(+slot));

const isBasicFilter = (card) => !card.subtype;
const isAdvancedFilter = (card) => !!card.subtype;
const isSplitFilter = (card) => card.effects.primary || card.effects.secondary;
const isGlobalFilter = (card) =>
  Object.values(card.effects).some((effect) => effect.slots?.length === 3);
const isComplexFilter = (card) => card.rulings && card.rulings.length;