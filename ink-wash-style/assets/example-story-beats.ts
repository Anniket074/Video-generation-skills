// Story beats for the Sekiro ink-wash explainer.

export type IllKey =
  | "ashina"
  | "wolf"
  | "kuro"
  | "genichiro"
  | "arm"
  | "sculptor"
  | "resurrect"
  | "blade"
  | "dragon"
  | "isshin";

export type Beat = {
  key: IllKey;
  kanji: string;
  kicker: string;
  title: string;
  caption: string;
  seal: string;
};

export const BEATS: Beat[] = [
  {
    key: "ashina",
    kanji: "葦名",
    kicker: "ASHINA · SENGOKU ERA",
    title: "A dying clan",
    caption: "Isshin's land is surrounded, and out of time.",
    seal: "葦",
  },
  {
    key: "wolf",
    kanji: "狼",
    kicker: "THE SHINOBI",
    title: "Wolf",
    caption: "Raised by the Owl. Sworn to one master.",
    seal: "忍",
  },
  {
    key: "kuro",
    kanji: "神子",
    kicker: "THE DIVINE HEIR",
    title: "Kuro",
    caption: "The Dragon's Heritage: immortality in his blood.",
    seal: "竜",
  },
  {
    key: "genichiro",
    kanji: "弦一郎",
    kicker: "THE USURPER",
    title: "Genichiro",
    caption: "He takes Kuro, to make Ashina immortal.",
    seal: "雷",
  },
  {
    key: "arm",
    kanji: "隻腕",
    kicker: "THE FALL",
    title: "One arm",
    caption: "Wolf falls defending his lord, and is cut down.",
    seal: "死",
  },
  {
    key: "sculptor",
    kanji: "仏師",
    kicker: "THE SCULPTOR",
    title: "A second arm",
    caption: "A wooden prosthetic, carved by the Sculptor.",
    seal: "匠",
  },
  {
    key: "resurrect",
    kanji: "甦",
    kicker: "THE GIFT",
    title: "Shadows die twice",
    caption: "Bound to Kuro, Wolf rises from death.",
    seal: "影",
  },
  {
    key: "blade",
    kanji: "不死斬",
    kicker: "THE HUNT",
    title: "The Mortal Blade",
    caption: "The only edge that can kill a god.",
    seal: "斬",
  },
  {
    key: "dragon",
    kanji: "源の宮",
    kicker: "THE SOURCE",
    title: "The Divine Dragon",
    caption: "At Fountainhead, he faces the root of immortality.",
    seal: "桜",
  },
  {
    key: "isshin",
    kanji: "剣聖",
    kicker: "THE FINAL DUEL",
    title: "Isshin, Sword Saint",
    caption: "Genichiro's last act summons a legend.",
    seal: "剣",
  },
];

export const TITLE_FRAMES = 120;
export const BEAT_FRAMES = 126;
export const FINALE_FRAMES = 165;
export const TOTAL_FRAMES = TITLE_FRAMES + BEATS.length * BEAT_FRAMES + FINALE_FRAMES;
