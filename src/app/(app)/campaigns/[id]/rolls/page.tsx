import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { DiceRoller } from "@/components/dice/dice-roller";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function RollsPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
  });

  if (!member) notFound();

  return (
    <div className="flex flex-col h-screen">
      <div className="px-8 py-5 border-b border-zinc-800 flex-shrink-0">
        <h1 className="text-xl font-bold text-zinc-100">🎲 Mesa de Rolagens</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          Todos os jogadores da campanha veem as rolagens em tempo real
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <DiceRoller campaignId={id} currentUserId={session.user.id} />
      </div>
    </div>
  );
}
