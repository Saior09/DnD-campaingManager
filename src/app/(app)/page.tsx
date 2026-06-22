import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const memberships = await prisma.campaignMember.findMany({
    where: { userId: session.user.id },
    include: {
      campaign: {
        include: {
          members: { include: { user: { select: { name: true } } } },
        },
      },
    },
    orderBy: { campaign: { createdAt: "desc" } },
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Suas Campanhas</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Olá, <span className="text-amber-400">{session.user.name}</span>! Pronto para aventura?
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/campaigns/join">
            <Button variant="secondary">Entrar com Código</Button>
          </Link>
          <Link href="/campaigns/new">
            <Button>+ Nova Campanha</Button>
          </Link>
        </div>
      </div>

      {memberships.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-6xl mb-4">🐉</span>
          <h2 className="text-xl font-semibold text-zinc-300 mb-2">Nenhuma campanha ainda</h2>
          <p className="text-zinc-500 mb-6">Crie uma campanha ou entre com um código de convite</p>
          <div className="flex gap-3">
            <Link href="/campaigns/join">
              <Button variant="secondary">Entrar com Código</Button>
            </Link>
            <Link href="/campaigns/new">
              <Button>Criar Campanha</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {memberships.map(({ campaign, role }) => (
            <Link key={campaign.id} href={`/campaigns/${campaign.id}`}>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-amber-600/50 hover:bg-zinc-800/80 transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-zinc-100 group-hover:text-amber-400 transition-colors">
                    {campaign.name}
                  </h3>
                  <Badge variant={role === "GM" ? "gm" : "player"}>
                    {role === "GM" ? "GM" : "Player"}
                  </Badge>
                </div>

                {campaign.description && (
                  <p className="text-sm text-zinc-500 mb-4 line-clamp-2">{campaign.description}</p>
                )}

                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <span>👥</span>
                  <span>
                    {campaign.members.length} jogador{campaign.members.length !== 1 ? "es" : ""}
                  </span>
                  <span className="mx-1">·</span>
                  <span>🗺️ {campaign.members.filter((m) => m.role === "GM").map((m) => m.user.name).join(", ")}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
