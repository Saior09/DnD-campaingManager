import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import { MembersAccordion } from "@/components/campaigns/members-accordion";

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-100">Fichas dos Players</h1>
        <p className="text-sm text-zinc-500 mt-1">
          {members.length} jogador{members.length !== 1 ? "es" : ""} · clique para expandir a ficha
        </p>
      </div>

      <MembersAccordion campaignId={id} members={members} />
    </div>
  );
}
