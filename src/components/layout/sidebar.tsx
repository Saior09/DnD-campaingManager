"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CampaignInfo {
  name: string;
  role: "GM" | "PLAYER";
}

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const campaignMatch = pathname.match(/^\/campaigns\/([^/]+)/);
  const campaignId = campaignMatch?.[1];

  const [campaignInfo, setCampaignInfo] = useState<CampaignInfo | null>(null);

  useEffect(() => {
    if (!campaignId) {
      setCampaignInfo(null);
      return;
    }
    fetch(`/api/campaigns/${campaignId}/info`)
      .then((r) => r.json())
      .then((d) => setCampaignInfo(d))
      .catch(() => setCampaignInfo(null));
  }, [campaignId]);

  const campaignLinks =
    campaignId && campaignInfo
      ? [
          { href: `/campaigns/${campaignId}`, label: "Visão Geral", icon: "📋" },
          { href: `/campaigns/${campaignId}/sheet`, label: "Minha Ficha", icon: "📜" },
          { href: `/campaigns/${campaignId}/rolls`, label: "Rolagens", icon: "🎲" },
          { href: `/campaigns/${campaignId}/notes`, label: "Anotações", icon: "📝" },
          ...(campaignInfo.role === "GM"
            ? [{ href: `/campaigns/${campaignId}/members`, label: "Fichas dos Players", icon: "👥" }]
            : []),
        ]
      : [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-zinc-900 border-r border-zinc-800 flex flex-col z-10">
      <div className="p-4 border-b border-zinc-800">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">⚔️</span>
          <span className="font-bold text-zinc-100 group-hover:text-amber-400 transition-colors text-sm leading-tight">
            D&D Campaign<br />Manager
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <SidebarLink
          href="/"
          label="Campanhas"
          icon="🗺️"
          active={pathname === "/"}
        />

        {campaignLinks.length > 0 && (
          <>
            <div className="pt-4 pb-2">
              <p className="text-xs uppercase tracking-widest text-zinc-600 px-2 mb-1">Campanha atual</p>
              <p className="text-xs font-semibold text-amber-400 px-2 truncate">{campaignInfo?.name}</p>
            </div>
            {campaignLinks.map((link) => (
              <SidebarLink
                key={link.href}
                href={link.href}
                label={link.label}
                icon={link.icon}
                active={pathname === link.href}
              />
            ))}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-zinc-800">
        <div className="flex items-center gap-3 px-2 py-2 mb-2">
          <div className="w-7 h-7 rounded-full bg-amber-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
            {session?.user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-zinc-200 truncate">{session?.user?.name}</p>
            <p className="text-xs text-zinc-600 truncate">{session?.user?.email}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-zinc-500"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <span>🚪</span>
          Sair
        </Button>
      </div>
    </aside>
  );
}

function SidebarLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
        active
          ? "bg-amber-600/20 text-amber-400 font-medium"
          : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
      )}
    >
      <span className="text-base">{icon}</span>
      {label}
    </Link>
  );
}
