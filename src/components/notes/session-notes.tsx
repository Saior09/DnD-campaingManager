"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface SessionNote {
  id: string;
  title: string;
  content: string;
  sessionNum: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface Props {
  campaignId: string;
  initialNotes: SessionNote[];
  isGm: boolean;
}

export function SessionNotes({ campaignId, initialNotes, isGm }: Props) {
  const [notes, setNotes] = useState<SessionNote[]>(initialNotes);
  const [selected, setSelected] = useState<SessionNote | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({ title: "", content: "", sessionNum: (notes.length + 1).toString() });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/notes/session/${campaignId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, sessionNum: +form.sessionNum }),
    });
    const note = await res.json();
    setLoading(false);
    if (res.ok) {
      setNotes([note, ...notes]);
      setCreating(false);
      setForm({ title: "", content: "", sessionNum: (notes.length + 2).toString() });
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    const res = await fetch(`/api/notes/session/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, title: form.title, content: form.content }),
    });
    const updated = await res.json();
    setLoading(false);
    if (res.ok) {
      setNotes(notes.map((n) => n.id === updated.id ? updated : n));
      setSelected(updated);
      setEditing(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir esta nota de sessão?")) return;
    const res = await fetch(`/api/notes/session/${campaignId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setNotes(notes.filter((n) => n.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  }

  if (selected) {
    return (
      <div>
        <button onClick={() => { setSelected(null); setEditing(false); }} className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-4">
          ← Voltar
        </button>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          {editing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <Input label="Título" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} required />
              <Textarea label="Conteúdo" value={form.content} onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))} className="min-h-[300px]" required />
              <div className="flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button type="submit" loading={loading}>Salvar</Button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-amber-500 mb-1">Sessão {selected.sessionNum}</p>
                  <h3 className="text-lg font-semibold text-zinc-100">{selected.title}</h3>
                </div>
                {isGm && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => { setForm({ title: selected.title, content: selected.content, sessionNum: selected.sessionNum.toString() }); setEditing(true); }}>Editar</Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(selected.id)}>Excluir</Button>
                  </div>
                )}
              </div>
              <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">{selected.content}</div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (creating && isGm) {
    return (
      <div>
        <button onClick={() => setCreating(false)} className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-4">
          ← Voltar
        </button>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-100 mb-4">Nova Nota de Sessão</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Número da Sessão" type="number" value={form.sessionNum} onChange={(e) => setForm(f => ({ ...f, sessionNum: e.target.value }))} required />
            <Input label="Título" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: O Ataque à Taverna" required />
            <Textarea label="O que aconteceu nesta sessão?" value={form.content} onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))} className="min-h-[300px]" required />
            <div className="flex gap-3">
              <Button type="button" variant="secondary" onClick={() => setCreating(false)}>Cancelar</Button>
              <Button type="submit" loading={loading}>Salvar</Button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      {isGm && (
        <Button onClick={() => setCreating(true)} className="mb-4 w-full">+ Nova Nota de Sessão</Button>
      )}
      {notes.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-8 text-center text-zinc-600">
          <p className="text-sm">{isGm ? "Nenhuma sessão registrada ainda." : "O GM ainda não registrou nenhuma sessão."}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => (
            <button
              key={note.id}
              onClick={() => setSelected(note)}
              className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-amber-600/40 hover:bg-zinc-800/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-amber-500 font-medium">Sessão {note.sessionNum}</span>
                <span className="text-xs text-zinc-600">{new Date(note.createdAt).toLocaleDateString("pt-BR")}</span>
              </div>
              <p className="text-sm font-medium text-zinc-100">{note.title}</p>
              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{note.content}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
