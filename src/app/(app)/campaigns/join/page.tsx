"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function JoinCampaignPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const lookupRes = await fetch(`/api/campaigns/lookup?code=${code.trim().toUpperCase()}`);
    const lookupData = await lookupRes.json();

    if (!lookupRes.ok) {
      setLoading(false);
      setError(lookupData.error || "Código inválido ou campanha não encontrada.");
      return;
    }

    const joinRes = await fetch(`/api/campaigns/${lookupData.id}/join`, {
      method: "POST",
    });
    const joinData = await joinRes.json();
    setLoading(false);

    if (!joinRes.ok) {
      setError(joinData.error || "Erro ao entrar na campanha.");
    } else {
      router.push(`/campaigns/${lookupData.id}`);
    }
  }

  return (
    <div className="p-8 max-w-xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-100">Entrar em uma Campanha</h1>
        <p className="text-sm text-zinc-500 mt-1">Use o código de convite compartilhado pelo GM</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input
            label="Código de Convite"
            placeholder="XXXXXX"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            required
            className="text-center text-lg tracking-widest font-mono"
            maxLength={6}
          />

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              Entrar na Campanha
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
