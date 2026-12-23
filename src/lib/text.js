const CARD_NAMES = { chance: 'Second Chance', x2: '×2' };
export const cardName = (c) => CARD_NAMES[c] ?? String(c);

/** „Mia ist“, aber „Du bist“ */
export const says = (name, other, you) => `${name} ${name.trim().toLowerCase() === 'du' ? you : other}`;
