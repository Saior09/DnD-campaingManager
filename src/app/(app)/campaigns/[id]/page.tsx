import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { CampaignInviteCode } from "@/components/campaigns/campaign-invite-code";
import { CampaignActions } from "@/components/campaigns/campaign-actions";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function CampaignPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  if (!session) return null;

  const { id } = await params;

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
  });

  if (!member) notFound();

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      members: {
        include: { user: { select: { id: true, name: true, email: true } }, character: true },
        orderBy: { role: "asc" },
      },
    },
  });

  if (!campaign) notFound();

  const isGm = member.role === "GM";

  return (
    <div className="p-8">
      <div className="flex items-start justify-between gap-6 mb-8">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-zinc-100">{campaign.name}</h1>
            <Badge variant={isGm ? "gm" : "player"}>{isGm ? "GM" : "Player"}</Badge>
          </div>
          {campaign.description && (
            <p className="text-zinc-400 mt-2 max-w-lg">{campaign.description}</p>
          )}
          {isGm && (
            <div className="mt-4">
              <CampaignActions
                campaignId={id}
                initialName={campaign.name}
                initialDescription={campaign.description ?? null}
              />
            </div>
          )}
        </div>
        {isGm && <CampaignInviteCode inviteCode={campaign.inviteCode} campaignId={id} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500 mb-4">
            Membros da Campanha
          </h2>
          <div className="space-y-3">
            {campaign.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-sm font-bold text-zinc-300">
                    {m.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-100">{m.user.name}</p>
                    <p className="text-xs text-zinc-600">{m.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={m.role === "GM" ? "gm" : "player"}>
                    {m.role === "GM" ? "GM" : "Player"}
                  </Badge>
                  {m.character && (
                    <Badge variant="success">
                      {(m.character.data as { characterName?: string })?.characterName || "Com ficha"}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500 mb-4">
            Início Rápido
          </h2>
          <div className="space-y-3">
            <QuickLink href={`/campaigns/${id}/sheet`} icon="📜" title="Minha Ficha" description="Edite seu personagem" />
            <QuickLink href={`/campaigns/${id}/notes`} icon="📝" title="Anotações" description="Notas de sessão e pessoais" />
            {isGm && (
              <QuickLink href={`/campaigns/${id}/members`} icon="👥" title="Fichas dos Players" description="Veja todos os personagens" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ href, icon, title, description }: { href: string; icon: string; title: string; description: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-800 transition-colors group"
    >
      <span className="text-2xl">{icon}</span>
      <div>
        <p className="text-sm font-medium text-zinc-100 group-hover:text-amber-400 transition-colors">{title}</p>
        <p className="text-xs text-zinc-500">{description}</p>
      </div>
      <span className="ml-auto text-zinc-600 group-hover:text-zinc-400">→</span>
    </a>
  );
}
