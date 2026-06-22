import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const { searchParams } = new URL(req.url);
  const memberId = searchParams.get("memberId");

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (memberId && member.role !== "GM") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const targetMemberId = memberId || member.id;
  const character = await prisma.character.findUnique({ where: { memberId: targetMemberId } });

  return NextResponse.json(character);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const { data, system } = await req.json();

  const member = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId } },
  });
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const character = await prisma.character.upsert({
    where: { memberId: member.id },
    update: { data, system },
    create: { memberId: member.id, data, system: system || "dnd5e" },
  });

  return NextResponse.json(character);
}
