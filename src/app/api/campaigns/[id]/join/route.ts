import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await prisma.campaignMember.findUnique({
    where: { userId_campaignId: { userId: session.user.id, campaignId: id } },
  });

  if (existing) {
    return NextResponse.json({ error: "Você já faz parte desta campanha." }, { status: 409 });
  }

  const member = await prisma.campaignMember.create({
    data: { userId: session.user.id, campaignId: id, role: "PLAYER" },
  });

  return NextResponse.json(member, { status: 201 });
}
