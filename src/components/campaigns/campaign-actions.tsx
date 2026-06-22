"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props {
  campaignId: string;
  initialName: string;
  initialDescription: string | null;
}

export function CampaignActions({ campaignId, initialName, initialDescription }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "editing" | "deleting">("idle");
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [loading, setLoading] = useState(false);

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/campaigns/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    setLoading(false);
    if (res.ok) {
      setMode("idle");
      router.refresh();
    }
  }

  async function handleDelete() {
    setLoading(true);
    const res = await fetch(`/api/campaigns/${campaignId}`, { method: "DELETE" });
    setLoading(false);
    if (res.ok) window.location.href = "/";
  }

  if (mode === "editing") {
    return (
      <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5 w-full max-w-md">
        <h3 className="text-sm font-semibold text-zinc-100 mb-4">Editar Campanha</h3>
        <form onSubmit={handleEdit} className="flex flex-col gap-4">
          <Input
            label="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Textarea
            label="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[80px]"
          />
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="secondary" size="sm" onClick={() => setMode("idle")}>
              Cancelar
            </Button>
            <Button type="submit" size="sm" loading={loading}>
              Salvar
            </Button>
          </div>
        </form>
      </div>
    );
  }

  if (mode === "deleting") {
    return (
      <div className="bg-zinc-900 border border-red-900/50 rounded-xl p-5 w-full max-w-sm text-center">
        <p className="text-sm font-semibold text-zinc-100 mb-1">Excluir campanha?</p>
        <p className="text-xs text-zinc-500 mb-4">
          Todos os membros, fichas e anotações serão apagados. Essa ação não pode ser desfeita.
        </p>
        <div className="flex gap-2 justify-center">
          <Button variant="secondary" size="sm" onClick={() => setMode("idle")}>
            Cancelar
          </Button>
          <Button variant="danger" size="sm" loading={loading} onClick={handleDelete}>
            Excluir de vez
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <Button variant="secondary" size="sm" onClick={() => setMode("editing")}>
        ✏️ Editar
      </Button>
      <Button variant="danger" size="sm" onClick={() => setMode("deleting")}>
        🗑️ Excluir
      </Button>
    </div>
  );
}
