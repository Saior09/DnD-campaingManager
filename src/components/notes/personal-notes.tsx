"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface PlayerNote {
  id: string;
  title: string;
  content: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface Props {
  campaignId: string;
  initialNotes: PlayerNote[];
}

export function PersonalNotes({ campaignId, initialNotes }: Props) {
  const [notes, setNotes] = useState<PlayerNote[]>(initialNotes);
  const [selected, setSelected] = useState<PlayerNote | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: "", content: "" });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/notes/personal/${campaignId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const note = await res.json();
    setLoading(false);
    if (res.ok) {
      setNotes([note, ...notes]);
      setCreating(false);
      setForm({ title: "", content: "" });
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    const res = await fetch(`/api/notes/personal/${campaignId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selected.id, ...form }),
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
    if (!confirm("Excluir esta anotação?")) return;
    const res = await fetch(`/api/notes/personal/${campaignId}`, {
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
              <Textarea label="Conteúdo" value={form.content} onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))} className="min-h-[300px]" />
              <div className="flex gap-3">
                <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button>
                <Button type="submit" loading={loading}>Salvar</Button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-zinc-100">{selected.title}</h3>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => { setForm({ title: selected.title, content: selected.content }); setEditing(true); }}>Editar</Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(selected.id)}>Excluir</Button>
                </div>
              </div>
              <p className="text-xs text-zinc-600 mb-4">{new Date(selected.updatedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}</p>
              {selected.content ? (
                <div className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">{selected.content}</div>
              ) : (
                <p className="text-sm text-zinc-600 italic">Nota sem conteúdo.</p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  if (creating) {
    return (
      <div>
        <button onClick={() => setCreating(false)} className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-4">
          ← Voltar
        </button>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-100 mb-4">Nova Anotação</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <Input label="Título" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ex: Mapa da Caverna do Dragão" required />
            <Textarea label="Conteúdo" value={form.content} onChange={(e) => setForm(f => ({ ...f, content: e.target.value }))} className="min-h-[300px]" placeholder="Escreva o que quiser aqui..." />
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
      <Button onClick={() => setCreating(true)} className="mb-4 w-full">+ Nova Anotação</Button>
      {notes.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-8 text-center text-zinc-600">
          <p className="text-sm">Nenhuma anotação ainda. Registre seus segredos!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map((note) => (
            <button
              key={note.id}
              onClick={() => setSelected(note)}
              className="w-full text-left bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-600 hover:bg-zinc-800/80 transition-all"
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-zinc-100">{note.title}</p>
                <span className="text-xs text-zinc-600">{new Date(note.createdAt).toLocaleDateString("pt-BR")}</span>
              </div>
              {note.content && (
                <p className="text-xs text-zinc-500 line-clamp-2">{note.content}</p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
