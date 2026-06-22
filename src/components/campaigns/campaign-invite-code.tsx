"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  inviteCode: string;
  campaignId: string;
}

export function CampaignInviteCode({ inviteCode }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-4 text-center min-w-[180px]">
      <p className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">Código de Convite</p>
      <p className="text-2xl font-mono font-bold tracking-widest text-amber-400 mb-3">{inviteCode}</p>
      <Button variant="secondary" size="sm" onClick={handleCopy} className="w-full">
        {copied ? "✓ Copiado!" : "Copiar"}
      </Button>
    </div>
  );
}
