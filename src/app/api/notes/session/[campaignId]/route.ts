import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getMember(userId: string, campaignId: string) {
  return prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId, campaignId } },
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await getMember(session.user.id, campaignId);
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const notes = await prisma.sessionNote.findMany({
    where: { campaignId },
    orderBy: { sessionNum: "desc" },
  });

  return NextResponse.json(notes);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await getMember(session.user.id, campaignId);
  if (!member || member.role !== "GM") {
    return NextResponse.json({ error: "Apenas o GM pode criar notas de sessão." }, { status: 403 });
  }

  const { title, content, sessionNum } = await req.json();
  if (!title?.trim() || !content?.trim() || !sessionNum) {
    return NextResponse.json({ error: "Campos obrigatórios faltando." }, { status: 400 });
  }

  const note = await prisma.sessionNote.create({
    data: { campaignId, title, content, sessionNum },
  });

  return NextResponse.json(note, { status: 201 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await getMember(session.user.id, campaignId);
  if (!member || member.role !== "GM") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, title, content } = await req.json();
  const note = await prisma.sessionNote.update({
    where: { id, campaignId },
    data: { title, content },
  });

  return NextResponse.json(note);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await getMember(session.user.id, campaignId);
  if (!member || member.role !== "GM") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await req.json();
  await prisma.sessionNote.delete({ where: { id, campaignId } });

  return NextResponse.json({ ok: true });
}
