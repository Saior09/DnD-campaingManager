import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!code) return NextResponse.json({ error: "Código não informado." }, { status: 400 });

  const campaign = await prisma.campaign.findUnique({
    where: { inviteCode: code },
    select: { id: true, name: true, description: true },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campanha não encontrada com este código." }, { status: 404 });
  }

  return NextResponse.json(campaign);
}
