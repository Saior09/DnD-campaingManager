import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseAndRoll } from "@/lib/dice";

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

  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since");

  const rolls = await prisma.diceRoll.findMany({
    where: {
      campaignId,
      ...(since ? { createdAt: { gt: new Date(since) } } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: since ? 100 : 60,
  });

  return NextResponse.json(rolls);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ campaignId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { campaignId } = await params;
  const member = await getMember(session.user.id, campaignId);
  if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { input } = await req.json();
  if (!input?.trim()) return NextResponse.json({ error: "Entrada vazia." }, { status: 400 });

  let result;
  try {
    result = parseAndRoll(input);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 422 });
  }

  const roll = await prisma.diceRoll.create({
    data: {
      campaignId,
      userId: session.user.id,
      userName: session.user.name ?? "Aventureiro",
      label: result.label ?? null,
      notation: result.notation,
      numDice: result.numDice,
      sides: result.sides,
      allRolls: result.allRolls,
      keptRolls: result.keptRolls,
      droppedRolls: result.droppedRolls,
      modifier: result.modifier,
      total: result.total,
    },
  });

  return NextResponse.json(roll, { status: 201 });
}
