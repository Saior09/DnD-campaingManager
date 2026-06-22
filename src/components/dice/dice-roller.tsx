"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { isCrit, isFumble } from "@/lib/dice";
import { cn } from "@/lib/utils";

interface DiceRollEntry {
  id: string;
  userId: string;
  userName: string;
  label: string | null;
  notation: string;
  numDice: number;
  sides: number;
  allRolls: number[];
  keptRolls: number[];
  droppedRolls: number[];
  modifier: number;
  total: number;
  createdAt: string;
}

interface Props {
  campaignId: string;
  currentUserId: string;
}

const COMMANDS = [
  { cmd: "1d20", desc: "Rola 1d20" },
  { cmd: "2d6+3", desc: "Rola 2d6 e soma 3" },
  { cmd: "4d6kh3", desc: "Rola 4d6, mantém os 3 maiores (geração de atributo)" },
  { cmd: "/adv", desc: "Vantagem (2d20, pega o maior)" },
  { cmd: "/dis", desc: "Desvantagem (2d20, pega o menor)" },
  { cmd: "/r 2d8+5 Ataque", desc: "Rola com rótulo" },
];

export function DiceRoller({ campaignId, currentUserId }: Props) {
  const [rolls, setRolls] = useState<DiceRollEntry[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const latestTimestamp = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const fetchRolls = useCallback(async (since?: string) => {
    const url = since
      ? `/api/rolls/${campaignId}?since=${encodeURIComponent(since)}`
      : `/api/rolls/${campaignId}`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data: DiceRollEntry[] = await res.json();
    if (data.length === 0) return;
    setRolls((prev) => {
      const ids = new Set(prev.map((r) => r.id));
      const newOnes = data.filter((r) => !ids.has(r.id));
      return newOnes.length ? [...prev, ...newOnes] : prev;
    });
    const last = data[data.length - 1];
    latestTimestamp.current = last.createdAt;
  }, [campaignId]);

  // Initial load
  useEffect(() => {
    fetchRolls();
  }, [fetchRolls]);

  // Poll every 3s
  useEffect(() => {
    const id = setInterval(() => {
      fetchRolls(latestTimestamp.current ?? undefined);
    }, 3000);
    return () => clearInterval(id);
  }, [fetchRolls]);

  // Auto-scroll on new rolls
  useEffect(() => {
    scrollToBottom();
  }, [rolls, scrollToBottom]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    setError("");

    const res = await fetch(`/api/rolls/${campaignId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input: input.trim() }),
    });
    const data = await res.json();
    setSending(false);

    if (!res.ok) {
      setError(data.error || "Erro ao rolar.");
    } else {
      setInput("");
      setRolls((prev) => {
        if (prev.find((r) => r.id === data.id)) return prev;
        return [...prev, data];
      });
      latestTimestamp.current = data.createdAt;
    }
    inputRef.current?.focus();
  }

  function handleQuickRoll(cmd: string) {
    setInput(cmd);
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col h-full">
      {/* Quick roll buttons */}
      <div className="flex flex-wrap gap-2 p-4 border-b border-zinc-800">
        {[
          { label: "d4", cmd: "1d4" },
          { label: "d6", cmd: "1d6" },
          { label: "d8", cmd: "1d8" },
          { label: "d10", cmd: "1d10" },
          { label: "d12", cmd: "1d12" },
          { label: "d20", cmd: "1d20" },
          { label: "d100", cmd: "1d100" },
          { label: "⚔️ Vantagem", cmd: "/adv" },
          { label: "💀 Desvantagem", cmd: "/dis" },
        ].map(({ label, cmd }) => (
          <button
            key={cmd}
            onClick={() => { setInput(cmd); setTimeout(() => inputRef.current?.focus(), 0); }}
            className="px-3 py-1 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-amber-600/50 text-zinc-300 hover:text-amber-400 rounded-md transition-colors"
          >
            {label}
          </button>
        ))}
      </div>

      {/* Roll history */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {rolls.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-600 gap-3">
            <span className="text-5xl">🎲</span>
            <p className="text-sm">Nenhuma rolagem ainda.</p>
            <p className="text-xs">Use o campo abaixo ou os botões para rolar os dados!</p>
          </div>
        )}
        {rolls.map((roll) => (
          <RollEntry key={roll.id} roll={roll} isMe={roll.userId === currentUserId} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-zinc-800">
        {error && (
          <p className="text-xs text-red-400 mb-2 bg-red-500/10 border border-red-500/20 rounded px-2 py-1">
            {error}
          </p>
        )}
        <form onSubmit={handleSend} className="flex gap-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); setError(""); }}
              placeholder="1d20  •  2d6+3  •  /adv  •  /r 1d8+4 Ataque"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent font-mono"
              autoComplete="off"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="px-3 py-2 text-zinc-500 hover:text-zinc-300 transition-colors text-sm"
            title="Ajuda"
          >
            ?
          </button>
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
          >
            {sending ? "..." : "🎲 Rolar"}
          </button>
        </form>

        {showHelp && (
          <div className="mt-3 bg-zinc-800/80 border border-zinc-700 rounded-lg p-3 space-y-1.5">
            <p className="text-xs font-semibold text-zinc-400 mb-2 uppercase tracking-wider">Comandos</p>
            {COMMANDS.map(({ cmd, desc }) => (
              <button
                key={cmd}
                onClick={() => { handleQuickRoll(cmd); setShowHelp(false); }}
                className="flex items-center gap-3 w-full text-left hover:bg-zinc-700/50 rounded px-2 py-1 group"
              >
                <code className="text-xs text-amber-400 font-mono bg-zinc-900 px-1.5 py-0.5 rounded group-hover:bg-zinc-800">
                  {cmd}
                </code>
                <span className="text-xs text-zinc-500">{desc}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RollEntry({ roll, isMe }: { roll: DiceRollEntry; isMe: boolean }) {
  const rollResult = { ...roll, label: roll.label ?? undefined };
  const crit = isCrit(rollResult);
  const fumble = isFumble(rollResult);
  const dropped = new Set(roll.droppedRolls);

  const timeStr = new Date(roll.createdAt).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "rounded-xl border p-3 transition-all",
        crit
          ? "border-amber-500/50 bg-amber-500/10 shadow-sm shadow-amber-500/10"
          : fumble
          ? "border-red-500/50 bg-red-500/10"
          : isMe
          ? "border-zinc-700 bg-zinc-800/60"
          : "border-zinc-800 bg-zinc-900"
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-full bg-amber-600/30 flex items-center justify-center text-xs font-bold text-amber-400 flex-shrink-0">
          {roll.userName.charAt(0).toUpperCase()}
        </div>
        <span className="text-sm font-semibold text-zinc-200">{roll.userName}</span>
        {crit && <span className="text-xs font-bold text-amber-400 animate-pulse">✨ CRÍTICO!</span>}
        {fumble && <span className="text-xs font-bold text-red-400">💀 FALHA CRÍTICA</span>}
        <span className="ml-auto text-xs text-zinc-600">{timeStr}</span>
      </div>

      {/* Label */}
      {roll.label && (
        <p className="text-xs text-zinc-400 italic mb-1.5">{roll.label}</p>
      )}

      {/* Notation */}
      <p className="text-xs text-zinc-600 font-mono mb-2">
        {roll.numDice}d{roll.sides}
        {roll.droppedRolls.length > 0 && (
          <span className="text-zinc-700">
            {roll.keptRolls.length < roll.numDice ? `kh${roll.keptRolls.length}` : `kl${roll.keptRolls.length}`}
          </span>
        )}
        {roll.modifier > 0 && <span className="text-zinc-500">+{roll.modifier}</span>}
        {roll.modifier < 0 && <span className="text-zinc-500">{roll.modifier}</span>}
      </p>

      {/* Dice results */}
      <div className="flex items-center flex-wrap gap-1.5 mb-2">
        {roll.allRolls.map((v, i) => {
          const isDropped = dropped.has(v) && !roll.keptRolls.includes(v);
          const isMax = v === roll.sides;
          const isMin = v === 1;
          return (
            <span
              key={i}
              className={cn(
                "inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold border transition-all",
                isDropped
                  ? "opacity-30 border-zinc-700 bg-zinc-800 text-zinc-500 line-through"
                  : isMax && roll.sides !== 2
                  ? "border-amber-500 bg-amber-500/20 text-amber-300"
                  : isMin
                  ? "border-red-500/60 bg-red-500/15 text-red-400"
                  : "border-zinc-600 bg-zinc-800 text-zinc-200"
              )}
            >
              {v}
            </span>
          );
        })}

        {roll.modifier !== 0 && (
          <>
            <span className="text-zinc-600 text-sm">
              {roll.modifier > 0 ? "+" : ""}
              {roll.modifier}
            </span>
          </>
        )}

        <span className="text-zinc-600 text-sm mx-1">=</span>

        <span
          className={cn(
            "text-2xl font-bold tabular-nums",
            crit
              ? "text-amber-400"
              : fumble
              ? "text-red-400"
              : "text-zinc-100"
          )}
        >
          {roll.total}
        </span>
      </div>
    </div>
  );
}
