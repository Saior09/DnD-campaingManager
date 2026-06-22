import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const notes = await prisma.playerNote.findMany({
    where: { memberId: member.id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(notes);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { title, content } = await req.json();
  if (!title?.trim()) {
    return NextResponse.json({ error: "Título é obrigatório." }, { status: 400 });
  }

  const note = await prisma.playerNote.create({
    data: { memberId: member.id, title, content: content || "" },
  });

  return NextResponse.json(note, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id, title, content } = await req.json();
  const note = await prisma.playerNote.update({
    where: { id, memberId: member.id },
    data: { title, content },
  });

  return NextResponse.json(note);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { id } = await req.json();
  await prisma.playerNote.delete({ where: { id, memberId: member.id } });

  return NextResponse.json({ ok: true });
}
