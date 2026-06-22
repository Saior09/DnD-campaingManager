import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { SessionNotes } from "@/components/notes/session-notes";
import { PersonalNotes } from "@/components/notes/personal-notes";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function NotesPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
  });

  if (!member) notFound();

  const isGm = member.role === "GM";

  const sessionNotes = await prisma.sessionNote.findMany({
    where: { campaignId: id },
    orderBy: { sessionNum: "desc" },
  });

  const playerNotes = await prisma.playerNote.findMany({
    where: { memberId: member.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-zinc-100 mb-8">Anotações</h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500 mb-4">
            Notas de Sessão
            {isGm && <span className="ml-2 text-amber-500/70 normal-case text-xs">(você é o GM)</span>}
          </h2>
          <SessionNotes
            campaignId={id}
            initialNotes={sessionNotes}
            isGm={isGm}
          />
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500 mb-4">
            Minhas Anotações Pessoais
            <span className="ml-2 text-zinc-600 normal-case text-xs font-normal">(privadas — só você vê)</span>
          </h2>
          <PersonalNotes
            campaignId={id}
            initialNotes={playerNotes}
          />
        </div>
      </div>
    </div>
  );
}
