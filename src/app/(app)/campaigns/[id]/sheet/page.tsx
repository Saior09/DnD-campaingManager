import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { CharacterSheetForm } from "@/components/character/character-sheet-form";
import { Dnd5eCharacterData, defaultDnd5eCharacter } from "@/types/dnd";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SheetPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
    include: { character: true },
  });

  if (!member) notFound();

  const characterData = member.character
    ? (member.character.data as unknown as Dnd5eCharacterData)
    : defaultDnd5eCharacter;

  return (
    <div className="p-8">
      <CharacterSheetForm
        campaignId={id}
        initialData={characterData}
      />
    </div>
  );
}
