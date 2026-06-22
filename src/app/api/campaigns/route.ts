import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const memberships = await prisma.campaignMember.findMany({
    where: { userId: session.user.id },
    include: {
      campaign: {
        include: { members: { include: { user: { select: { name: true } } } } },
      },
    },
    orderBy: { campaign: { createdAt: "desc" } },
  });

  return NextResponse.json(memberships);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, description } = await req.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "Nome é obrigatório." }, { status: 400 });
  }

  const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

  const campaign = await prisma.campaign.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      inviteCode,
      members: {
        create: { userId: session.user.id, role: "GM" },
      },
    },
    include: { members: true },
  });

  return NextResponse.json(campaign, { status: 201 });
}
