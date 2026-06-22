"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Dnd5eCharacterData,
  Dnd5eSkills,
  SKILL_ABILITY_MAP,
  SKILL_LABELS,
  ABILITY_LABELS,
  ABILITY_SHORT,
  defaultDnd5eCharacter,
  SkillProficiency,
} from "@/types/dnd";
import { getAbilityModifier, formatModifier } from "@/lib/utils";

interface Props {
  campaignId: string;
  initialData?: Dnd5eCharacterData;
  readOnly?: boolean;
  playerName?: string;
}

type AbilityKey = keyof Dnd5eCharacterData["abilities"];

export function CharacterSheetForm({ campaignId, initialData, readOnly = false, playerName }: Props) {
  const [data, setData] = useState<Dnd5eCharacterData>(initialData ?? defaultDnd5eCharacter);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback(
    async (d: Dnd5eCharacterData) => {
      setSaveStatus("saving");
      try {
        const res = await fetch(`/api/characters/${campaignId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: d, system: "dnd5e" }),
        });
        setSaveStatus(res.ok ? "saved" : "error");
        setTimeout(() => setSaveStatus("idle"), 2000);
      } catch {
        setSaveStatus("error");
      }
    },
    [campaignId]
  );

  function update(changes: Partial<Dnd5eCharacterData>) {
    if (readOnly) return;
    setData((prev) => {
      const next = { ...prev, ...changes };
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => save(next), 1500);
      return next;
    });
  }

  function updateAbility(key: AbilityKey, value: number) {
    update({ abilities: { ...data.abilities, [key]: value } });
  }

  function updateSkill(key: keyof Dnd5eSkills, value: SkillProficiency) {
    update({ skills: { ...data.skills, [key]: value } });
  }

  function toggleSavingThrow(key: AbilityKey) {
    update({ savingThrowProfs: { ...data.savingThrowProfs, [key]: !data.savingThrowProfs[key] } });
  }

  const profBonus = data.proficiencyBonus || 2;

  function getSkillBonus(skillKey: keyof Dnd5eSkills): number {
    const abilityKey = SKILL_ABILITY_MAP[skillKey];
    const abilityMod = getAbilityModifier(data.abilities[abilityKey]);
    const prof = data.skills[skillKey];
    if (prof === "expert") return abilityMod + profBonus * 2;
    if (prof === "proficient") return abilityMod + profBonus;
    return abilityMod;
  }

  function getSavingThrowBonus(key: AbilityKey): number {
    const mod = getAbilityModifier(data.abilities[key]);
    return data.savingThrowProfs[key] ? mod + profBonus : mod;
  }

  const abilities = Object.keys(data.abilities) as AbilityKey[];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">
            {readOnly ? `Ficha de ${playerName}` : "Minha Ficha"}
          </h1>
          {data.characterName && (
            <p className="text-amber-400 font-medium">{data.characterName}</p>
          )}
        </div>
        {!readOnly && (
          <span className={`text-xs px-2 py-1 rounded-md ${
            saveStatus === "saved" ? "bg-green-500/20 text-green-400" :
            saveStatus === "saving" ? "bg-zinc-700 text-zinc-400" :
            saveStatus === "error" ? "bg-red-500/20 text-red-400" :
            "text-zinc-600"
          }`}>
            {saveStatus === "saved" ? "✓ Salvo" :
             saveStatus === "saving" ? "Salvando..." :
             saveStatus === "error" ? "Erro ao salvar" : ""}
          </span>
        )}
      </div>

      {/* Basic Info */}
      <Section title="Informações Básicas">
        <div className="flex gap-5 mb-5">
          {/* Portrait */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="relative w-28 h-36 rounded-xl overflow-hidden border-2 border-amber-600/40 bg-zinc-800 shadow-lg shadow-black/40 group">
              {data.appearance?.portrait ? (
                <img
                  src={data.appearance.portrait}
                  alt="Retrato do personagem"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mb-1 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-xs opacity-40">Sem retrato</span>
                </div>
              )}
              <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-amber-600/20 pointer-events-none" />
            </div>
            {!readOnly && (
              <input
                className="w-28 text-xs bg-zinc-900 border border-zinc-700 rounded-md px-2 py-1.5 text-zinc-400 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                placeholder="URL da imagem"
                value={data.appearance?.portrait ?? ""}
                onChange={(e) => update({ appearance: { ...data.appearance, portrait: e.target.value } })}
              />
            )}
          </div>
          {/* Fields grid */}
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-3">
          <Field label="Nome do Personagem">
            <input className={inputCls} value={data.characterName} onChange={(e) => update({ characterName: e.target.value })} disabled={readOnly} placeholder="Ex: Theron Ashwood" />
          </Field>
          <Field label="Classe">
            <input className={inputCls} value={data.class} onChange={(e) => update({ class: e.target.value })} disabled={readOnly} placeholder="Ex: Paladino" />
          </Field>
          <Field label="Subclasse">
            <input className={inputCls} value={data.subclass} onChange={(e) => update({ subclass: e.target.value })} disabled={readOnly} placeholder="Ex: Vingança" />
          </Field>
          <Field label="Nível">
            <input className={inputCls} type="number" min={1} max={20} value={data.level} onChange={(e) => update({ level: +e.target.value })} disabled={readOnly} />
          </Field>
          <Field label="Raça">
            <input className={inputCls} value={data.race} onChange={(e) => update({ race: e.target.value })} disabled={readOnly} placeholder="Ex: Elfo" />
          </Field>
          <Field label="Antecedente">
            <input className={inputCls} value={data.background} onChange={(e) => update({ background: e.target.value })} disabled={readOnly} placeholder="Ex: Nobre" />
          </Field>
          <Field label="Alinhamento">
            <select className={inputCls} value={data.alignment} onChange={(e) => update({ alignment: e.target.value })} disabled={readOnly}>
              <option value="">—</option>
              {["Legal Bom","Neutro Bom","Caótico Bom","Legal Neutro","Neutro","Caótico Neutro","Legal Mau","Neutro Mau","Caótico Mau"].map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Pontos de Experiência">
            <input className={inputCls} type="number" min={0} value={data.experiencePoints} onChange={(e) => update({ experiencePoints: +e.target.value })} disabled={readOnly} />
          </Field>
          <Field label="Bônus de Proficiência">
            <input className={inputCls} type="number" value={data.proficiencyBonus} onChange={(e) => update({ proficiencyBonus: +e.target.value })} disabled={readOnly} />
          </Field>
          </div>
        </div>
      </Section>

      {/* Abilities + Saving Throws + Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Ability Scores */}
        <Section title="Atributos">
          <div className="grid grid-cols-2 gap-3">
            {abilities.map((key) => {
              const mod = getAbilityModifier(data.abilities[key]);
              return (
                <div key={key} className="stat-box">
                  <span className="stat-label">{ABILITY_SHORT[key]}</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={data.abilities[key]}
                    onChange={(e) => updateAbility(key, +e.target.value)}
                    disabled={readOnly}
                    className="w-16 text-center text-2xl font-bold bg-transparent text-zinc-100 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded"
                  />
                  <span className="modifier-badge">{formatModifier(mod)}</span>
                  <span className="text-xs text-zinc-600 truncate">{ABILITY_LABELS[key]}</span>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Saving Throws */}
        <Section title="Saves">
          <div className="space-y-2">
            {abilities.map((key) => {
              const bonus = getSavingThrowBonus(key);
              const isProficient = data.savingThrowProfs[key];
              return (
                <div key={key} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => !readOnly && toggleSavingThrow(key)}
                    className={`w-4 h-4 rounded-full border flex-shrink-0 transition-colors ${
                      isProficient ? "bg-amber-500 border-amber-400" : "border-zinc-600 bg-zinc-800"
                    } ${!readOnly ? "cursor-pointer" : "cursor-default"}`}
                  />
                  <span className="text-xs font-mono text-amber-400 w-7">{formatModifier(bonus)}</span>
                  <span className="text-sm text-zinc-300">{ABILITY_LABELS[key]}</span>
                </div>
              );
            })}
          </div>
        </Section>

        {/* Skills */}
        <Section title="Perícias">
          <div className="space-y-1.5">
            {(Object.keys(SKILL_LABELS) as Array<keyof Dnd5eSkills>).map((skillKey) => {
              const bonus = getSkillBonus(skillKey);
              const prof = data.skills[skillKey];
              const abilityShort = ABILITY_SHORT[SKILL_ABILITY_MAP[skillKey]];
              return (
                <div key={skillKey} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (readOnly) return;
                      const next: SkillProficiency = prof === "none" ? "proficient" : prof === "proficient" ? "expert" : "none";
                      updateSkill(skillKey, next);
                    }}
                    className={`w-4 h-4 rounded flex-shrink-0 border transition-colors ${
                      prof === "expert" ? "bg-amber-500 border-amber-400" :
                      prof === "proficient" ? "bg-amber-500/50 border-amber-500" :
                      "border-zinc-600 bg-zinc-800"
                    } ${!readOnly ? "cursor-pointer" : "cursor-default"}`}
                    title={prof === "none" ? "Clique para adicionar proficiência" : prof === "proficient" ? "Proficiente — Clique para expertise" : "Expertise — Clique para remover"}
                  />
                  <span className="text-xs font-mono text-amber-400 w-7">{formatModifier(bonus)}</span>
                  <span className="text-sm text-zinc-300 flex-1 truncate">{SKILL_LABELS[skillKey]}</span>
                  <span className="text-xs text-zinc-600">{abilityShort}</span>
                </div>
              );
            })}
            <p className="text-xs text-zinc-600 mt-2">● Proficiente &nbsp; ◆ Expertise</p>
          </div>
        </Section>
      </div>

      {/* Combat */}
      <Section title="Combate">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
          {[
            { label: "CA", key: "armorClass" as const },
            { label: "Iniciativa", key: "initiative" as const },
            { label: "Deslocamento", key: "speed" as const },
          ].map(({ label, key }) => (
            <div key={key} className="stat-box">
              <span className="stat-label">{label}</span>
              <input
                type="number"
                value={data[key]}
                onChange={(e) => update({ [key]: +e.target.value })}
                disabled={readOnly}
                className="w-full text-center text-2xl font-bold bg-transparent text-zinc-100 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded"
              />
            </div>
          ))}
          <div className="stat-box col-span-3">
            <span className="stat-label">Pontos de Vida</span>
            <div className="flex items-center gap-2 w-full">
              <div className="flex flex-col items-center flex-1">
                <span className="text-xs text-zinc-600">Máx</span>
                <input type="number" value={data.maxHp} onChange={(e) => update({ maxHp: +e.target.value })} disabled={readOnly} className="w-16 text-center text-xl font-bold bg-transparent text-zinc-100 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded" />
              </div>
              <span className="text-zinc-600">/</span>
              <div className="flex flex-col items-center flex-1">
                <span className="text-xs text-zinc-600">Atual</span>
                <input type="number" value={data.currentHp} onChange={(e) => update({ currentHp: +e.target.value })} disabled={readOnly} className="w-16 text-center text-xl font-bold bg-transparent text-green-400 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded" />
              </div>
              <div className="flex flex-col items-center flex-1">
                <span className="text-xs text-zinc-600">Temp</span>
                <input type="number" value={data.temporaryHp} onChange={(e) => update({ temporaryHp: +e.target.value })} disabled={readOnly} className="w-16 text-center text-xl font-bold bg-transparent text-blue-400 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Field label="Dados de Vida (Total)">
            <input className={inputCls} value={data.hitDiceTotal} onChange={(e) => update({ hitDiceTotal: e.target.value })} disabled={readOnly} placeholder="Ex: 8d8" />
          </Field>
          <Field label="Dados de Vida (Restantes)">
            <input className={inputCls} value={data.hitDiceCurrent} onChange={(e) => update({ hitDiceCurrent: e.target.value })} disabled={readOnly} placeholder="Ex: 5d8" />
          </Field>
          <Field label="Saves de Morte (Sucesso)">
            <div className="flex gap-2">
              {[1,2,3].map((i) => (
                <button key={i} type="button" onClick={() => !readOnly && update({ deathSaves: { ...data.deathSaves, successes: data.deathSaves.successes === i ? i - 1 : i } })}
                  className={`w-8 h-8 rounded-full border transition-colors ${i <= data.deathSaves.successes ? "bg-green-500 border-green-400" : "border-zinc-600 bg-zinc-800"}`} />
              ))}
            </div>
          </Field>
          <Field label="Saves de Morte (Falha)">
            <div className="flex gap-2">
              {[1,2,3].map((i) => (
                <button key={i} type="button" onClick={() => !readOnly && update({ deathSaves: { ...data.deathSaves, failures: data.deathSaves.failures === i ? i - 1 : i } })}
                  className={`w-8 h-8 rounded-full border transition-colors ${i <= data.deathSaves.failures ? "bg-red-500 border-red-400" : "border-zinc-600 bg-zinc-800"}`} />
              ))}
            </div>
          </Field>
        </div>
      </Section>

      {/* Attacks */}
      <Section title="Ataques">
        <div className="space-y-2 mb-3">
          {data.attacks.length === 0 && (
            <p className="text-sm text-zinc-600 italic">Nenhum ataque cadastrado.</p>
          )}
          {data.attacks.map((atk, i) => (
            <div key={i} className="grid grid-cols-4 gap-2 items-center bg-zinc-800/50 rounded-lg p-2">
              <input className={inputCls} value={atk.name} onChange={(e) => { const a = [...data.attacks]; a[i] = { ...a[i], name: e.target.value }; update({ attacks: a }); }} disabled={readOnly} placeholder="Nome" />
              <input className={inputCls} value={atk.attackBonus} onChange={(e) => { const a = [...data.attacks]; a[i] = { ...a[i], attackBonus: e.target.value }; update({ attacks: a }); }} disabled={readOnly} placeholder="+5" />
              <input className={inputCls} value={atk.damage} onChange={(e) => { const a = [...data.attacks]; a[i] = { ...a[i], damage: e.target.value }; update({ attacks: a }); }} disabled={readOnly} placeholder="1d8+3" />
              <div className="flex gap-1">
                <input className={inputCls} value={atk.damageType} onChange={(e) => { const a = [...data.attacks]; a[i] = { ...a[i], damageType: e.target.value }; update({ attacks: a }); }} disabled={readOnly} placeholder="Cortante" />
                {!readOnly && (
                  <button type="button" onClick={() => { const a = data.attacks.filter((_, idx) => idx !== i); update({ attacks: a }); }} className="text-red-500 hover:text-red-400 px-2">✕</button>
                )}
              </div>
            </div>
          ))}
        </div>
        {!readOnly && (
          <button type="button" onClick={() => update({ attacks: [...data.attacks, { name: "", attackBonus: "", damage: "", damageType: "" }] })} className="text-sm text-amber-400 hover:text-amber-300">
            + Adicionar Ataque
          </button>
        )}
      </Section>

      {/* Equipment & Currency */}
      <Section title="Equipamento & Moedas">
        <div className="grid grid-cols-5 gap-2 mb-4">
          {(["cp","sp","ep","gp","pp"] as const).map((coin) => (
            <Field key={coin} label={coin.toUpperCase()}>
              <input className={inputCls} type="number" min={0} value={data.currency[coin]} onChange={(e) => update({ currency: { ...data.currency, [coin]: +e.target.value } })} disabled={readOnly} />
            </Field>
          ))}
        </div>
        <Field label="Equipamentos">
          <textarea className={`${inputCls} min-h-[120px] resize-y`} value={data.equipment} onChange={(e) => update({ equipment: e.target.value })} disabled={readOnly} placeholder="Liste seus equipamentos aqui..." />
        </Field>
      </Section>

      {/* Personality */}
      <Section title="Personalidade & Antecedente">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Traços de Personalidade">
            <textarea className={`${inputCls} min-h-[80px] resize-y`} value={data.personalityTraits} onChange={(e) => update({ personalityTraits: e.target.value })} disabled={readOnly} />
          </Field>
          <Field label="Ideais">
            <textarea className={`${inputCls} min-h-[80px] resize-y`} value={data.ideals} onChange={(e) => update({ ideals: e.target.value })} disabled={readOnly} />
          </Field>
          <Field label="Vínculos">
            <textarea className={`${inputCls} min-h-[80px] resize-y`} value={data.bonds} onChange={(e) => update({ bonds: e.target.value })} disabled={readOnly} />
          </Field>
          <Field label="Fraquezas">
            <textarea className={`${inputCls} min-h-[80px] resize-y`} value={data.flaws} onChange={(e) => update({ flaws: e.target.value })} disabled={readOnly} />
          </Field>
        </div>
        <div className="mt-4">
          <Field label="Traços & Habilidades de Classe/Raça">
            <textarea className={`${inputCls} min-h-[120px] resize-y`} value={data.features} onChange={(e) => update({ features: e.target.value })} disabled={readOnly} placeholder="Descreva suas habilidades especiais, traços de raça e classe..." />
          </Field>
        </div>
      </Section>

      {/* Spellcasting */}
      <Section title="Magia">
        <div className="grid grid-cols-3 gap-3 mb-4">
          <Field label="Classe de Magia">
            <input className={inputCls} value={data.spellcastingClass} onChange={(e) => update({ spellcastingClass: e.target.value })} disabled={readOnly} placeholder="Ex: Mago" />
          </Field>
          <Field label="Atributo de Magia">
            <select className={inputCls} value={data.spellcastingAbility} onChange={(e) => update({ spellcastingAbility: e.target.value })} disabled={readOnly}>
              <option value="">—</option>
              {Object.entries(ABILITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="CD de Magia">
            <input className={inputCls} type="number" value={data.spellSaveDC} onChange={(e) => update({ spellSaveDC: +e.target.value })} disabled={readOnly} />
          </Field>
        </div>

        <div className="space-y-3">
          {(["cantrips","level1","level2","level3","level4","level5","level6","level7","level8","level9"] as const).map((lvl) => {
            const label = lvl === "cantrips" ? "Truques" : `Nível ${lvl.replace("level","")}`;
            const isCantrip = lvl === "cantrips";
            const entry = isCantrip ? null : data.spells[lvl];
            const spellList = isCantrip ? data.spells.cantrips : data.spells[lvl].spells;

            return (
              <div key={lvl} className="bg-zinc-800/50 rounded-lg p-3">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-medium text-zinc-300">{label}</span>
                  {!isCantrip && entry && (
                    <div className="flex items-center gap-2 ml-auto text-xs text-zinc-500">
                      <span>Espaços:</span>
                      <input type="number" min={0} value={entry.slots} onChange={(e) => { const s = { ...data.spells }; (s[lvl] as { slots: number; used: number; spells: string[] }).slots = +e.target.value; update({ spells: s }); }} disabled={readOnly} className="w-10 text-center bg-zinc-900 border border-zinc-700 rounded px-1 py-0.5 text-zinc-100" />
                      <span>Usados:</span>
                      <input type="number" min={0} value={entry.used} onChange={(e) => { const s = { ...data.spells }; (s[lvl] as { slots: number; used: number; spells: string[] }).used = +e.target.value; update({ spells: s }); }} disabled={readOnly} className="w-10 text-center bg-zinc-900 border border-zinc-700 rounded px-1 py-0.5 text-zinc-100" />
                    </div>
                  )}
                </div>
                <textarea
                  className={`${inputCls} min-h-[60px] resize-y text-xs`}
                  value={spellList.join("\n")}
                  onChange={(e) => {
                    const s = { ...data.spells };
                    const lines = e.target.value.split("\n");
                    if (isCantrip) {
                      s.cantrips = lines;
                    } else {
                      (s[lvl] as { spells: string[] }).spells = lines;
                    }
                    update({ spells: s });
                  }}
                  disabled={readOnly}
                  placeholder="Uma magia por linha..."
                />
              </div>
            );
          })}
        </div>
      </Section>

      {/* Appearance & Backstory */}
      <Section title="Aparência & História">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
          {(["age","height","weight","eyes","skin","hair"] as const).map((key) => (
            <Field key={key} label={{ age: "Idade", height: "Altura", weight: "Peso", eyes: "Olhos", skin: "Pele", hair: "Cabelo" }[key]}>
              <input className={inputCls} value={data.appearance[key]} onChange={(e) => update({ appearance: { ...data.appearance, [key]: e.target.value } })} disabled={readOnly} />
            </Field>
          ))}
        </div>
        <Field label="História & Motivações">
          <textarea className={`${inputCls} min-h-[150px] resize-y`} value={data.backstory} onChange={(e) => update({ backstory: e.target.value })} disabled={readOnly} placeholder="A história do seu personagem, seus objetivos e motivações..." />
        </Field>
      </Section>

      {/* Extra */}
      <Section title="Proficiências & Anotações">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Proficiências & Idiomas">
            <textarea className={`${inputCls} min-h-[100px] resize-y`} value={data.otherProficiencies} onChange={(e) => update({ otherProficiencies: e.target.value })} disabled={readOnly} placeholder="Armaduras, armas, ferramentas, idiomas..." />
          </Field>
          <Field label="Anotações Livres">
            <textarea className={`${inputCls} min-h-[100px] resize-y`} value={data.notes} onChange={(e) => update({ notes: e.target.value })} disabled={readOnly} placeholder="Qualquer coisa que queira anotar..." />
          </Field>
        </div>
      </Section>
    </div>
  );
}

const inputCls = "w-full bg-zinc-900 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent disabled:opacity-70 disabled:cursor-default";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h2 className="section-header">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}
