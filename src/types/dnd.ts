export interface Dnd5eAbilities {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export type SkillProficiency = "none" | "proficient" | "expert";

export interface Dnd5eSkills {
  acrobatics: SkillProficiency;
  animalHandling: SkillProficiency;
  arcana: SkillProficiency;
  athletics: SkillProficiency;
  deception: SkillProficiency;
  history: SkillProficiency;
  insight: SkillProficiency;
  intimidation: SkillProficiency;
  investigation: SkillProficiency;
  medicine: SkillProficiency;
  nature: SkillProficiency;
  perception: SkillProficiency;
  performance: SkillProficiency;
  persuasion: SkillProficiency;
  religion: SkillProficiency;
  sleightOfHand: SkillProficiency;
  stealth: SkillProficiency;
  survival: SkillProficiency;
}

export interface Dnd5eAttack {
  name: string;
  attackBonus: string;
  damage: string;
  damageType: string;
}

export interface Dnd5eSpellSlots {
  slots: number;
  used: number;
  spells: string[];
}

export interface Dnd5eCharacterData {
  characterName: string;
  class: string;
  subclass: string;
  level: number;
  race: string;
  background: string;
  alignment: string;
  experiencePoints: number;

  abilities: Dnd5eAbilities;

  inspiration: boolean;
  proficiencyBonus: number;

  savingThrowProfs: {
    strength: boolean;
    dexterity: boolean;
    constitution: boolean;
    intelligence: boolean;
    wisdom: boolean;
    charisma: boolean;
  };

  skills: Dnd5eSkills;

  armorClass: number;
  initiative: number;
  speed: number;
  maxHp: number;
  currentHp: number;
  temporaryHp: number;
  hitDiceTotal: string;
  hitDiceCurrent: string;

  deathSaves: {
    successes: number;
    failures: number;
  };

  attacks: Dnd5eAttack[];

  equipment: string;
  currency: {
    cp: number;
    sp: number;
    ep: number;
    gp: number;
    pp: number;
  };

  features: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;

  spellcastingClass: string;
  spellcastingAbility: string;
  spellSaveDC: number;
  spellAttackBonus: number;
  spells: {
    cantrips: string[];
    level1: Dnd5eSpellSlots;
    level2: Dnd5eSpellSlots;
    level3: Dnd5eSpellSlots;
    level4: Dnd5eSpellSlots;
    level5: Dnd5eSpellSlots;
    level6: Dnd5eSpellSlots;
    level7: Dnd5eSpellSlots;
    level8: Dnd5eSpellSlots;
    level9: Dnd5eSpellSlots;
  };

  backstory: string;
  appearance: {
    age: string;
    height: string;
    weight: string;
    eyes: string;
    skin: string;
    hair: string;
    portrait: string;
  };

  otherProficiencies: string;
  notes: string;
}

export const defaultDnd5eCharacter: Dnd5eCharacterData = {
  characterName: "",
  class: "",
  subclass: "",
  level: 1,
  race: "",
  background: "",
  alignment: "",
  experiencePoints: 0,

  abilities: {
    strength: 10,
    dexterity: 10,
    constitution: 10,
    intelligence: 10,
    wisdom: 10,
    charisma: 10,
  },

  inspiration: false,
  proficiencyBonus: 2,

  savingThrowProfs: {
    strength: false,
    dexterity: false,
    constitution: false,
    intelligence: false,
    wisdom: false,
    charisma: false,
  },

  skills: {
    acrobatics: "none",
    animalHandling: "none",
    arcana: "none",
    athletics: "none",
    deception: "none",
    history: "none",
    insight: "none",
    intimidation: "none",
    investigation: "none",
    medicine: "none",
    nature: "none",
    perception: "none",
    performance: "none",
    persuasion: "none",
    religion: "none",
    sleightOfHand: "none",
    stealth: "none",
    survival: "none",
  },

  armorClass: 10,
  initiative: 0,
  speed: 30,
  maxHp: 0,
  currentHp: 0,
  temporaryHp: 0,
  hitDiceTotal: "1d8",
  hitDiceCurrent: "1d8",

  deathSaves: {
    successes: 0,
    failures: 0,
  },

  attacks: [],

  equipment: "",
  currency: {
    cp: 0,
    sp: 0,
    ep: 0,
    gp: 0,
    pp: 0,
  },

  features: "",
  personalityTraits: "",
  ideals: "",
  bonds: "",
  flaws: "",

  spellcastingClass: "",
  spellcastingAbility: "",
  spellSaveDC: 0,
  spellAttackBonus: 0,
  spells: {
    cantrips: [],
    level1: { slots: 0, used: 0, spells: [] },
    level2: { slots: 0, used: 0, spells: [] },
    level3: { slots: 0, used: 0, spells: [] },
    level4: { slots: 0, used: 0, spells: [] },
    level5: { slots: 0, used: 0, spells: [] },
    level6: { slots: 0, used: 0, spells: [] },
    level7: { slots: 0, used: 0, spells: [] },
    level8: { slots: 0, used: 0, spells: [] },
    level9: { slots: 0, used: 0, spells: [] },
  },

  backstory: "",
  appearance: {
    age: "",
    height: "",
    weight: "",
    eyes: "",
    skin: "",
    hair: "",
    portrait: "",
  },

  otherProficiencies: "",
  notes: "",
};

export const SKILL_ABILITY_MAP: Record<keyof Dnd5eSkills, keyof Dnd5eAbilities> = {
  acrobatics: "dexterity",
  animalHandling: "wisdom",
  arcana: "intelligence",
  athletics: "strength",
  deception: "charisma",
  history: "intelligence",
  insight: "wisdom",
  intimidation: "charisma",
  investigation: "intelligence",
  medicine: "wisdom",
  nature: "intelligence",
  perception: "wisdom",
  performance: "charisma",
  persuasion: "charisma",
  religion: "intelligence",
  sleightOfHand: "dexterity",
  stealth: "dexterity",
  survival: "wisdom",
};

export const SKILL_LABELS: Record<keyof Dnd5eSkills, string> = {
  acrobatics: "Acrobacia",
  animalHandling: "Adestrar Animais",
  arcana: "Arcanismo",
  athletics: "Atletismo",
  deception: "Enganação",
  history: "História",
  insight: "Intuição",
  intimidation: "Intimidação",
  investigation: "Investigação",
  medicine: "Medicina",
  nature: "Natureza",
  perception: "Percepção",
  performance: "Atuação",
  persuasion: "Persuasão",
  religion: "Religião",
  sleightOfHand: "Prestidigitação",
  stealth: "Furtividade",
  survival: "Sobrevivência",
};

export const ABILITY_LABELS: Record<keyof Dnd5eAbilities, string> = {
  strength: "Força",
  dexterity: "Destreza",
  constitution: "Constituição",
  intelligence: "Inteligência",
  wisdom: "Sabedoria",
  charisma: "Carisma",
};

export const ABILITY_SHORT: Record<keyof Dnd5eAbilities, string> = {
  strength: "FOR",
  dexterity: "DES",
  constitution: "CON",
  intelligence: "INT",
  wisdom: "SAB",
  charisma: "CAR",
};
