export interface DiceRollResult {
  notation: string;
  label?: string;
  numDice: number;
  sides: number;
  allRolls: number[];
  keptRolls: number[];
  droppedRolls: number[];
  modifier: number;
  total: number;
}

export function parseAndRoll(input: string): DiceRollResult {
  let raw = input.trim();
  let label: string | undefined;

  // Shortcuts
  if (/^\/adv(antage)?$/i.test(raw)) {
    raw = "2d20kh1";
    label = "Vantagem";
  } else if (/^\/dis(advantage)?$/i.test(raw)) {
    raw = "2d20kl1";
    label = "Desvantagem";
  } else {
    raw = raw.replace(/^\/r(?:oll)?\s+/i, "");
    const m = raw.match(/^([^\s]+)\s+(.+)$/);
    if (m) {
      raw = m[1];
      label = m[2];
    }
  }

  const match = raw.toLowerCase().match(/^(\d+)d(\d+)(?:(kh|kl)(\d+))?([+-]\d+)?$/);
  if (!match) {
    throw new Error(`Notação inválida. Exemplos: 1d20  2d6+3  4d6kh3  /adv  /dis`);
  }

  const numDice = Math.min(parseInt(match[1]), 50);
  const sides = Math.min(parseInt(match[2]), 1000);
  if (sides < 2) throw new Error("O dado precisa ter ao menos 2 lados.");

  const keepType = match[3] as "kh" | "kl" | undefined;
  const keepCount = match[4] ? Math.min(parseInt(match[4]), numDice) : undefined;
  const modifier = match[5] ? parseInt(match[5]) : 0;

  const allRolls = Array.from({ length: numDice }, () =>
    Math.floor(Math.random() * sides) + 1
  );

  let keptRolls: number[];
  let droppedRolls: number[];

  if (keepType && keepCount !== undefined) {
    const indexed = allRolls.map((v, i) => ({ v, i }));
    const sorted =
      keepType === "kh"
        ? indexed.sort((a, b) => b.v - a.v)
        : indexed.sort((a, b) => a.v - b.v);
    const keptIdx = new Set(sorted.slice(0, keepCount).map((x) => x.i));
    keptRolls = allRolls.filter((_, i) => keptIdx.has(i));
    droppedRolls = allRolls.filter((_, i) => !keptIdx.has(i));
  } else {
    keptRolls = [...allRolls];
    droppedRolls = [];
  }

  const total = keptRolls.reduce((a, b) => a + b, 0) + modifier;

  return { notation: raw, label, numDice, sides, allRolls, keptRolls, droppedRolls, modifier, total };
}

export function isCrit(result: DiceRollResult): boolean {
  return result.sides === 20 && result.numDice === 1 && result.allRolls[0] === 20;
}

export function isFumble(result: DiceRollResult): boolean {
  return result.sides === 20 && result.numDice === 1 && result.allRolls[0] === 1;
}

export function formatNotation(result: DiceRollResult): string {
  let n = `${result.numDice}d${result.sides}`;
  if (result.droppedRolls.length > 0) {
    const keepN = result.keptRolls.length;
    const type = result.allRolls.indexOf(Math.max(...result.keptRolls)) !== -1 ? "kh" : "kl";
    n += `${type}${keepN}`;
  }
  if (result.modifier > 0) n += `+${result.modifier}`;
  if (result.modifier < 0) n += `${result.modifier}`;
  return n;
}
