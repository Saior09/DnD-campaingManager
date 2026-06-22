"use client";

import { useState } from "react";
import { CharacterSheetForm } from "@/components/character/character-sheet-form";
import { Badge } from "@/components/ui/badge";
import { Dnd5eCharacterData } from "@/types/dnd";
import { cn } from "@/lib/utils";

interface Member {
  id: string;
  user: { name: string; email: string };
  character: {
    data: unknown;
    system: string;
  } | null;
}

interface Props {
  campaignId: string;
  members: Member[];
}

export function MembersAccordion({ campaignId, members }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (members.length === 0) {
    return (
      <div className="text-center py-16 text-zinc-500">
        <span className="text-4xl block mb-4">👥</span>
        <p>Nenhum player entrou ainda. Compartilhe o código de convite!</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {members.map((m) => {
        const charData = m.character?.data as unknown as Dnd5eCharacterData | null;
        const isOpen = openId === m.id;

        const summary = charData?.characterName
          ? [
              charData.characterName,
              charData.class && charData.level ? `${charData.class} Nv. ${charData.level}` : null,
              charData.race || null,
            ]
              .filter(Boolean)
              .join("  ·  ")
          : null;

        return (
          <div
            key={m.id}
            className={cn(
              "border rounded-xl overflow-hidden transition-colors",
              isOpen ? "border-amber-600/40 bg-zinc-900" : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"
            )}
          >
            {/* Header — clicável */}
            <button
              onClick={() => setOpenId(isOpen ? null : m.id)}
              className="w-full flex items-center gap-4 px-5 py-4 text-left"
            >
              <div className="w-9 h-9 rounded-full bg-amber-600/20 flex items-center justify-center text-base font-bold text-amber-400 flex-shrink-0">
                {m.user.name.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-zinc-100 leading-tight">{m.user.name}</p>
                {summary ? (
                  <p className="text-xs text-zinc-500 mt-0.5 truncate">{summary}</p>
                ) : (
                  <p className="text-xs text-zinc-600 mt-0.5 italic">Ficha não preenchida</p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {charData?.characterName && (
                  <Badge variant="player">{charData.characterName}</Badge>
                )}
                {charData?.class && charData?.level && (
                  <Badge variant="success">
                    {charData.class} Nv. {charData.level}
                  </Badge>
                )}
                {!m.character && (
                  <Badge variant="warning">Sem ficha</Badge>
                )}
                <span
                  className={cn(
                    "text-zinc-500 text-sm transition-transform duration-200 ml-1",
                    isOpen && "rotate-180"
                  )}
                >
                  ▾
                </span>
              </div>
            </button>

            {/* Conteúdo expansível */}
            {isOpen && (
              <div className="border-t border-zinc-800 px-6 py-6">
                {m.character ? (
                  <CharacterSheetForm
                    campaignId={campaignId}
                    initialData={charData!}
                    readOnly
                    playerName={m.user.name}
                  />
                ) : (
                  <div className="py-10 text-center text-zinc-600">
                    <span className="text-3xl block mb-2">📜</span>
                    <p className="text-sm">{m.user.name} ainda não preencheu a ficha.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
