import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { CharacterSheetForm } from "@/components/character/character-sheet-form";
import { Dnd5eCharacterData, defaultDnd5eCharacter } from "@/types/dnd";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function MembersPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const myMember = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
  });

  if (!myMember) notFound();
  if (myMember.role !== "GM") redirect(`/campaigns/${id}`);

  const members = await prisma.campaignMember.findMany({
    where: { campaignId: id, role: "PLAYER" },
    include: {
      user: { select: { name: true, email: true } },
      character: true,
    },
    orderBy: { joinedAt: "asc" },
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-100">Fichas dos Players</h1>
        <p className="text-sm text-zinc-500 mt-1">{members.length} jogador{members.length !== 1 ? "es" : ""} na campanha</p>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-16 text-zinc-500">
          <span className="text-4xl block mb-4">👥</span>
          <p>Nenhum player entrou ainda. Compartilhe o código de convite!</p>
        </div>
      ) : (
        <div className="space-y-8">
          {members.map((m) => (
            <div key={m.id} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="flex items-center gap-4 px-6 py-4 border-b border-zinc-800 bg-zinc-800/40">
                <div className="w-10 h-10 rounded-full bg-amber-600/30 flex items-center justify-center text-lg font-bold text-amber-400">
                  {m.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-zinc-100">{m.user.name}</p>
                  <p className="text-xs text-zinc-500">{m.user.email}</p>
                </div>
                {m.character && (
                  <div className="ml-auto flex items-center gap-2">
                    <Badge variant="player">
                      {(m.character.data as unknown as Dnd5eCharacterData)?.characterName || "Player"}
                    </Badge>
                    <Badge variant="success">
                      {(m.character.data as unknown as Dnd5eCharacterData)?.class} Nv. {(m.character.data as unknown as Dnd5eCharacterData)?.level}
                    </Badge>
                  </div>
                )}
              </div>
              <div className="p-6">
                {m.character ? (
                  <CharacterSheetForm
                    campaignId={id}
                    initialData={m.character.data as unknown as Dnd5eCharacterData}
                    readOnly
                    playerName={m.user.name}
                  />
                ) : (
                  <div className="py-8 text-center text-zinc-500">
                    <span className="text-3xl block mb-2">📜</span>
                    <p className="text-sm">{m.user.name} ainda não preencheu a ficha.</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
